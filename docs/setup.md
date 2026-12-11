# Development deployment: manual steps

These are instructions for the user; no sign-in, push or trigger has been performed. Use a dedicated development bot, an existing development Apps Script project, and a separate spreadsheet. Keep production resources separate. Do not share tokens or IDs in chat; restrict project-editor and spreadsheet access. Portfolio names are not required for connectivity tests and are not seeded.

## 1. Enable access and sign in

**Browser:** Sign in to the intended Google account, visit [Apps Script settings](https://script.google.com/home/usersettings), and turn on Google Apps Script API access. This allows authorized applications to manage your script projects; see [Google's access instructions](https://developers.google.com/apps-script/api/how-tos/enable). An administrator may need to allow this for a managed account.

**Terminal:** From the repository directory, run:

```sh
npm ci
npm test
./node_modules/.bin/clasp --version
./node_modules/.bin/clasp login
```

Complete the browser authorization for the intended account. Clasp credentials are normally stored outside the repository; protect them. This login authorizes access but does not itself push this code.

## 2. Connect and push after review

**Apps Script interface:** Open the existing *development* script project. In Project Settings copy its Script ID. Review and back up its existing source: `clasp push` replaces the remote project's source files.

**Terminal:** Create `.clasp.json` in the project directory using a text editor, substituting the development Script ID locally:

```json
{"scriptId":"YOUR_DEVELOPMENT_SCRIPT_ID","rootDir":"src"}
```

The file is Git-ignored. Verify its Script ID against the Apps Script interface and verify that this is the intended development project. When you explicitly choose to update its source, run:

```sh
./node_modules/.bin/clasp push
```

This is an external modification. Do not use `clasp pull` in this repository without understanding that it can overwrite local source. A web app deployment is not needed.

## 3. Configure and identify your user

**Apps Script interface:** In Project Settings > Script Properties, add `TELEGRAM_BOT_TOKEN` and `SPREADSHEET_ID` for the dedicated development bot and spreadsheet. The spreadsheet ID is the portion between `/d/` and `/edit` in its URL. Do not log or paste the token into chat. Script editors can read Script Properties.

**Telegram:** Send your dedicated bot a private message. Stop any other polling or webhook consumer of this bot. A webhook prevents getUpdates; remove one only after checking the bot is dedicated and understanding the impact.

**Apps Script interface:** Select `inspectTelegramUserIds` in the function selector and click Run. Grant the requested permissions. Open the execution log and find the candidate private-chat numeric ID. Independently verify it belongs to your account; other people can contact a bot, so never assume the first candidate is yours. This utility does not authorize anyone or advance the offset. If no ID appears, send a fresh private message and retry; it inspects at most 20 pending updates. In Script Properties set `AUTHORIZED_TELEGRAM_USER_ID` to your verified decimal ID. It is the only allowed sender and private chat.

## 4. Initialize and check

**Apps Script interface:** Run `initializeDatabase`; grant permissions if prompted. Run it again. Check the nine sheet headers and verify existing records are untouched. It creates empty portfolio and workstream tables; names are not required. Run `healthCheck` and check for a successful execution. It checks configuration and headers, not Telegram connectivity. The script timezone is Asia/Singapore; timestamps are stored as UTC ISO strings.

## 5. Manually test polling

**Telegram:** In the authorized private chat send `/start`, `/help`, and `/ping`.

**Apps Script interface:** Run `pollTelegram` manually. Verify the bot replies to each command. Run it again without new messages and confirm no repeated replies. Send a new `/ping`, run it again, and verify `Pong.` Check execution logs for only sanitized event names. A send can succeed while its acknowledgement or ledger write fails, so duplicate replies remain possible on retry.

**Telegram and Apps Script:** With a second account, send a private `/ping`; run `pollTelegram` and verify no reply. If safe with the dedicated test bot, send `/ping` in a test group and verify no group reply. Do not add the production bot to groups for testing. Callback authorization requires a separate test fixture or future UI because M1 has no callback buttons.

## 6. Trigger after verification

Only when you choose to activate scheduled polling: in Apps Script select **Triggers** (clock icon), **Add Trigger**, choose `pollTelegram`, event source **Time-driven**, then choose a suitable interval and save. Review Apps Script quotas; execution times are approximate. Verify executions and disable the trigger if failures recur. No trigger is created by this repository. Telegram retains updates for at most 24 hours; avoid sharing one bot across projects or resetting its offset.
