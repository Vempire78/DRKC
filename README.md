# DRKC Fam — Discord Activity Studio

Private Activity Studio bot for creating, organizing, rotating and (in future) publishing Discord Rich Presence activities.

- Node.js 22+
- Discord.js v14
- JSON file storage with atomic writes and rolling backups
- Slash commands and `+` prefix commands

## Setup

1. `npm install`
2. Copy `.env.example` to `.env` and fill in `DISCORD_TOKEN`, `CLIENT_ID`, `OWNER_ID`.
3. `npm start`

## Commands

- `/rpc` `+rpc` — Dashboard
- `/link` `+link` — Link account (non-sensitive identifier only)
- `/unlink` `+unlink` — Unlink account
- `/help` `+help` — Help
- `/ar` `+ar` — Authorization management (owner only)

## Important

DRKC Fam never requests or stores your Discord password or personal user token. Personal Rich Presence publishing requires an officially supported Discord integration and is not available in this deployment. The Publishing Status section reports this honestly.