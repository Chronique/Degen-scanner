# Base Degen Agent 🕵️‍♂️

An autonomous AI Agent running on Base L2 that monitors DEX pools 24/7 using GeckoTerminal API.

## 🤖 Features
- **Autonomous Scanning**: Monitors trending pools on Base every 2 minutes.
- **Smart Filtering**: Only posts gems with >500% APR and >$10k Volume.
- **Spam Protection**: Limits broadcasting to once every 4 hours.
- **Integration**: Auto-posts to Farcaster (Warpcast) via Neynar API.

## 🛠️ Tech Stack
- TypeScript
- Node.js
- Neynar SDK (Farcaster)
- GeckoTerminal API