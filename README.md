# ☀️ Daily Feedback Digest

Every morning, AI sorts new customer messages and sends a digest to the team.

> Demo project for the Skooldio AI Automation Transformation workshop.

## How it works

```mermaid
flowchart LR
    A["⏰ Every day 08:00"] --> B["📥 Collect new messages"]
    B --> C["🤖 AI sorts + flags urgent"]
    C --> D["💬 Send digest to team"]
    D --> E["🙋 Human handles urgent"]
```

## Automation steps

| Step | Tool | File |
|---|---|---|
| ⏰ Start every day at 08:00 | Vercel Cron | `vercel.json` |
| 📥 Collect new messages | Sample data file | `data/messages.json` |
| 🤖 AI sorts + flags urgent | Claude AI (Anthropic) | `prompts/sort-messages.md` |
| 💬 Send digest to team | Slack or Google Chat webhook | `api/daily-digest.js` |
| 🙋 Human handles urgent | Your support team | – |

## Project files

| File | What it does |
|---|---|
| `api/daily-digest.js` | The automation itself: collect, sort with AI, build the digest, send it. |
| `prompts/sort-messages.md` | The instructions the AI follows. Plain English, no code. |
| `data/messages.json` | Sample customer messages. In real life this would be a Google Sheet, a LINE OA, or an inbox. |
| `vercel.json` | Tells Vercel when to run (every morning) and which files to include. |
| `index.html` + `style.css` | A simple status page with a "Run now" button. |
| `.env.example` | The two settings you can add (AI key and team chat link). |
| `package.json` | Tells Vercel this is a modern JavaScript project. No extra packages needed. |

## Schedule

Runs every day at 08:00 Bangkok time.
Vercel Cron uses UTC time, so the schedule is `0 1 * * *` (01:00 UTC = 08:00 Bangkok, which is UTC+7).

## Try it yourself

1. Fork this repo, then import it on [Vercel](https://vercel.com/new) and click **Deploy**.
2. Optional: in Vercel → Settings → Environment Variables, add
   - `AI_API_KEY` – your Anthropic API key, so real AI sorts the messages
   - `TEAM_WEBHOOK_URL` – an incoming webhook from Slack or Google Chat, so the digest is sent to your team

   Without them, it runs in **demo mode**: sample AI answers, and the digest is shown but not sent.
3. Open your Vercel site and click **Run now ▶**.

## Change what the AI does

Open `prompts/sort-messages.md` and edit the instructions in plain words. No code needed.
Every change is saved as a new version, so you can always see what changed and go back.
