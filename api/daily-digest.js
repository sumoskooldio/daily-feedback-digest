// Daily Feedback Digest
// Collects new customer messages, asks AI to sort them,
// and sends one digest message to the team chat.

import { readFile } from "node:fs/promises";
import path from "node:path";

const AI_MODEL = "claude-haiku-5-5";

const GROUPS = [
  { category: "complaint", title: "😠 Complaints" },
  { category: "question", title: "❓ Questions" },
  { category: "praise", title: "💚 Praise" },
];

export async function GET() {
  const demo = !process.env.AI_API_KEY;

  // 1. Collect new messages
  const messages = JSON.parse(await readProjectFile("data/messages.json"));

  // 2. Ask AI to sort each message
  const prompt = await readProjectFile("prompts/sort-messages.md");
  // Demo mode: sample AI answers, used when AI_API_KEY is not set.
  const demoResults = JSON.parse(await readProjectFile("data/demo-results.json"));
  const results = [];
  for (const message of messages) {
    const answer = demo ? demoResults[message.id] : await askAI(prompt, message.text);
    results.push({ ...message, ...answer });
  }

  // 3. Build the digest
  const today = new Date().toLocaleDateString("en-GB", { timeZone: "Asia/Bangkok", dateStyle: "medium" });
  const urgent = results.filter((item) => item.urgent);
  const lines = [`☀️ Daily Feedback Digest – ${today}`, `${results.length} new messages · ${urgent.length} urgent`, ""];
  addSection(lines, "🔴 Needs a human now", urgent);
  for (const group of GROUPS) {
    const items = results.filter((item) => item.category === group.category && !item.urgent);
    addSection(lines, group.title, items);
  }
  const digest = lines.join("\n").trim();

  // 4. Send to the team chat
  let sent = false;
  if (process.env.TEAM_WEBHOOK_URL) {
    const reply = await fetch(process.env.TEAM_WEBHOOK_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: digest }),
    });
    sent = reply.ok;
  }

  return Response.json({ demo, sent, ran_at: new Date().toISOString(), digest, results });
}

// Adds one group of messages to the digest.
function addSection(lines, title, items) {
  if (items.length === 0) return;
  lines.push(`${title} (${items.length})`);
  for (const item of items) {
    const icon = item.urgent ? "🔴" : "•";
    lines.push(`${icon} ${item.customer} (${item.channel}): ${item.summary}`);
    if (item.urgent) lines.push(`   → Next step: ${item.next_step}`);
  }
  lines.push("");
}

// Reads a file that lives in this project (data or prompts).
function readProjectFile(file) {
  return readFile(path.join(process.cwd(), file), "utf8");
}

// Sends one message to the AI (Anthropic Messages API) and reads back its JSON answer.
async function askAI(prompt, text) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": process.env.AI_API_KEY,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: AI_MODEL,
      max_tokens: 2000,
      output_config: { effort: "low" },
      system: prompt,
      messages: [{ role: "user", content: text }],
    }),
  });
  if (!response.ok) throw new Error(`AI request failed: ${response.status} ${await response.text()}`);

  const data = await response.json();
  const reply = data.content.find((block) => block.type === "text")?.text ?? "";
  return JSON.parse(reply.slice(reply.indexOf("{"), reply.lastIndexOf("}") + 1));
}
