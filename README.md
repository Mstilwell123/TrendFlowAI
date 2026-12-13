# TrendFlow v3.1 — two-layer demo

Clickable prototype of TrendFlow with a **Simple** guided session and an **Advanced** studio dashboard. The whole app runs in the browser.

**Demo mode only.** There are no API keys, no environment variables, no accounts, and no network calls. Sharing a clip queues it locally and does not post anywhere.

## Run locally

```bash
git clone https://github.com/Mstilwell123/TrendFlowAI.git
cd TrendFlowAI
git checkout cursor/trendflow-two-layer-demo-802f
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

The app opens in **Simple**. Use the switcher in the header for **Advanced**. **Reset Demo** replays the guided session from the start.

## What to click

1. **Start Today's Session** — a practice recording with a timer and sound bars.
2. **Finish Recording** — a short wait you can skip, then three demo clips.
3. **One-Tap Approve** on any clip, then **Share Approved Clips to TikTok (Demo)**.
4. Switch to **Advanced** for retention curves, hooks, platform charts, and the pipeline. Approvals and the demo share show up there too.

Voice stays off until you turn it on. The coach still shows every step on screen. Voice uses the browser's built-in speech when the browser allows it.

## Checks

```bash
npm run build
```

## Product locks

The product direction is unchanged:

- **Pre-flight:** score drafts vs currently viral/high-performing videos (not flop-only)
- **Analyze modes:** Study | Test | **Trends** (Trend Intelligence is Phase 1 with TikTok)
- **Runtime A:** FastAPI + React (ported from Viral Trend), Supabase, Claude + Gemini (no Emergent lock-in)
- **Command export:** stub until `swarm-command` GitHub exists

This branch is a local clickable prototype of the two-layer client experience. It does not connect to that runtime.
