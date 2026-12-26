# Deployment on Pterodactyl (Android-only management)

## Requirements
- Pterodactyl server with a **Node.js 22** egg
- At least 500 MB memory allocation
- Your Discord bot token, application ID, and your Discord user ID

## Steps

1. **Upload files.** In Pterodactyl → Files, upload the project (or upload the ZIP and extract it).
2. **Set startup.** In Startup tab:
   - Startup Command: `node src/index.js`
   - Detection string: `DRKC_FAM_READY`
3. **Environment variables.** In Startup tab add:
   - `DISCORD_TOKEN` = your bot token
   - `CLIENT_ID` = your Discord application ID
   - `OWNER_ID` = your Discord user ID
   - `GUILD_ID` = (optional) guild ID for faster slash command registration
   - `PREFIX` = `+`
4. **Install dependencies.** Open Console and run `npm install`.
5. **Start.** Press Start. Console should show `DRKC_FAM_READY` when logged in.
6. **Backups.** Periodically use Files → download `data/` for manual safekeeping.

## Slash command registration
Slash commands register automatically on startup. If `GUILD_ID` is set, they register to that guild (fast). Otherwise they register globally (may take up to 1 hour to appear).

## Restarting
Use the panel Restart button. Rotation configuration persists across restarts and duplicate timers are prevented.