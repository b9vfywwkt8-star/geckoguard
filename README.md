# GeckoGuard — Solana Token Risk & CoinGecko Companion (Chrome Manifest V3)

Built for **Superteam Earn × CoinGecko Long Tail Hackathon (Consumer Apps Track)** and **Chrome Web Store**.

GeckoGuard is a lightweight, zero-backend Manifest V3 browser extension that gives everyday Solana users instant token safety and live market telemetry on any web page (DexScreener, Birdeye, Pump.fun, Raydium, Jupiter, Solscan, X/Twitter).

> **Read-Only Consumer Safety Tool:** Never accesses private keys, never connects to signing wallets, and never executes trades.

## Features
- **Auto-Detect SPL Mint from Active Tab**: Automatically extracts any Solana SPL token address from the current browser tab URL.
- **Live CoinGecko / GeckoTerminal Market Telemetry**: Displays real-time SOL macro price, trending Solana pools, token price, 24h volume, liquidity/TVL, and FDV.
- **Live Solana Mainnet JSON-RPC Security Audit**: Verifies Mint Authority (revoked vs active), Freeze Authority (revoked vs active), and Top-5 Holder concentration to compute a transparent **0–100 Safety Score** (`SAFE` / `CAUTION` / `HIGH RISK`).
- **Zero Backend Cost**: Runs 100% client-side in Chrome Manifest V3.

## Install Locally (Chrome / Edge / Brave)
1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked** and select this folder (`geckoguard-chrome-extension/`)
4. Click the **GeckoGuard** toolbar icon on any Solana token page!
