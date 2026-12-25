# Project memory

## Product intent & audience

- Care Aid Trade Ecosystem: humanitarian Web3 platform combining (1) marketing/registration website, (2) interactive 2.5D city-builder game, (3) Telegram bot + Mini App, (4) institutional trading terminal (planned).
- Solidity-based CARE token underpins the ecosystem.
- Audience: Arabic-speaking primary users (bilingual AR/EN), roles include traders, investors, "عابر سبيل" (wayfarers), and founders.
- Game design: 114 levels across 10 chapters, 6 civil ranks (from "عابر سبيل واعٍ" to "الفاضل"), 9 professions, building-based missions, ethical rewards and educational penalties with mandatory retry ("قاعدة المقعد الآخر").
- Origin story: founder runs a self-funded charity operating 26 years; project aims for global benefit, not Egypt-only.
- New: email subscription flow and wallet linking (Tonkeeper via TonConnect, MetaMask for BNB chain); membership section with fully public treasury addresses (TON + BNB Smart Chain) and on-chain verification links (tonviewer / bscscan).
- Membership tiers: 7 levels from $5 up to "إنسان" at $2,000+, all displayed publicly; the game remains free for everyone.

## Brand personality & voice

- Humanitarian-ethical yet professional trading tone; bilingual Arabic (RTL) and English (LTR) with instant language switching.
- Arabic is the primary/first-class language; copy is mission-driven and educational.
- Radical transparency ("لا تضليل / لا يوجد إخفاء") is a core brand value: treasury addresses and membership benefits shown openly on the site.

## Visual design & UX direction

- Identity: glossy white / black / crimson palette with glassmorphism effects and subtle motion.
- Game: 2.5D isometric city with 6 buildings, animated citizens moving between buildings, floating CARE coins, small wandering mini-citizens.
- Player dashboard: level, XP, progress bar, daily streak counter, copyable invite link.
- Registration flow: name, email, searchable country dropdown with flags, role selection.
- Membership section: prominent banner highlighting 26-year charity history and transparency; public treasury addresses with copy buttons and blockchain explorer links.
- Wallet UX: TonConnect-based Tonkeeper connect button and browser MetaMask connect; show linked address after connection; never request seed phrases — connect for verification/voting only.
- Email subscription: elegant form storing email with language preference.

## Decisions, constraints & rationale

- Stack: Vite + React, Tailwind, lucide-react icons, `@/` path alias (see `.bolt/prompt` for global rules).
- Supabase used for persistence (game progress, players, subscribers) with row-level security policies.
- Telegram bot deployed as serverless function: verifies Telegram identity via official signature (initData validation), registers players, handles daily check-in, sends missions via inline callback buttons (checkin/mission/level handled in `handleCallback`), tracks level and streak, bilingual messages, links to Mini App inside Telegram. Bot shares the same database as the site.
- Security: wallet linking must never request seed phrases; email list must be protected from enumeration; bot token is a secret provided manually by the user — never commit or echo token values; treasury addresses on site are currently placeholders pending real ones.
- Rationale for public addresses: founder's explicit transparency requirement for the charity.

## Open questions & assumptions

- Awaiting user's BotFather token to complete webhook setup and live bot message reception.
- Real charity treasury addresses (TON and BNB chains) still pending from user; placeholders in place.
- Trading terminal component still to be built.
- Solidity token contract details (chain, deployment) not yet defined/confirmed.
- Assumed Supabase is the sole backend for web/game data; bot runs on the platform's serverless functions.
- TON treasury verification assumed via TonConnect + tonviewer; BNB via MetaMask + bscscan.