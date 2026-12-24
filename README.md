# Loki Telegram

![Loki Telegram logo](loki.png)
[Инструкция на русском](README.ru.md)

A personal, read-only Telegram Business / Secretary Mode bridge to a private MCP inbox. Each installation belongs to one Telegram account and has its own bot, storage and credentials. It collects **only new incoming text messages in the private chats that the account owner explicitly selects in Telegram**, including edits/deletes. It does not import history, monitor channels, groups or voice messages, mark messages read, or send messages to other chats. Keep the bot disabled for any chat you do not want copied.

## Architecture

```
Telegram selected private conversations
      ↓ Telegram Serverless (@tgcloud/cli 0.3.0)
      ↓ HTTPS /ingest, write-only access key
Private inbox (D1 / SQLite, rolling 7-day window)
      ↓ authenticated /mcp, read-only tools
Your own MCP client and daily digest automation
```

This is not a shared public Telegram service. Deploy and operate a separate private instance for yourself. Never expose a message-reading endpoint publicly without authentication.

## 1. Deploy the bridge

### Option A: Cloudflare Worker + D1 (generic authenticated MCP client)

Install Node.js 22+ and Python 3. Clone the repository, then:

```sh
cd bridge
npx wrangler login
npx wrangler d1 create loki-telegram
cp wrangler.example.toml wrangler.toml
# Edit database_id in wrangler.toml to YOUR new D1 database id.
npx wrangler d1 migrations apply loki-telegram --remote
npx wrangler deploy
```

In a password manager generate **two distinct random secrets of at least 32 characters** (for example 32 random bytes encoded in hex). Set them via the interactive secret prompts:
```sh
npx wrangler secret put INGEST_TOKEN
npx wrangler secret put MCP_TOKEN
```

Save the HTTPS Worker origin (no trailing slash), and keep both keys private. Requests are denied if secrets are absent/equal. Only the ingestion key can write, only the MCP key can read. The webhook runs a retention cleanup hourly; reads/writes also remove expired messages. No raw message content is logged by the bridge. This mode is intended for MCP clients that support a custom Authorization header; it does not implement OAuth and direct connection to a client requiring OAuth (including some ChatGPT connector flows) is not guaranteed.

### Option B: ChatGPT Sites (private owner-only deployment)

If your ChatGPT account supports Sites and private custom MCP tools, create **your own** Site with MCP and D1 enabled; configure private access to only your own account, and a service access key solely for this bot. Never choose public or link-only access. The Sites host must enforce the access policy on *all routes*. This mode intentionally relies on the host's authentication, not an ordinary Worker token. Do not deploy a Sites artifact to a public or standalone Worker.

Build the artifact using your own project ID and owner email:

```sh
cd bridge
npm run build:sites -- YOUR_SITE_PROJECT_ID YOUR_OWNER_EMAIL
```

Publish the generated `dist/` through the supported Sites hosting workflow, including the D1 migration, and install your Site's private MCP plugin. Verify that unauthenticated callers cannot read or ingest anything before connecting Telegram. Use your own Site HTTPS origin and service access key in step 2. Availability and the exact installation workflow depend on your ChatGPT account; an account without Sites can use option A with a compatible MCP client.

## 2. Deploy your Telegram Serverless bot

Create a separate bot with Telegram Serverless enabled and obtain **your own** CLI access token. Do not send secrets to strangers or commit them.

```sh
cd bot
npm ci
npx tgcloud login
npm run deploy
npm run setup
```

The last command asks for your bridge's HTTPS origin, mode (`worker` or `sites`) and ingestion secret (hidden input), sends a synthetic connection test, and generates a one-time pairing command. It refuses to overwrite an existing configuration; use a new bot for a new installation. Send the pairing command to your own bot within one hour. Send `/test` and `/status` to confirm connection. Enable Telegram Settings → Telegram Business / Secretary Mode and select this bot and the chats you want to grant access to. Do not grant unnecessary send/delete permissions. Only incoming private text from the paired business connection is collected.

If Telegram reports a conflict with another business bot, decide whether to disconnect that bot before connecting Loki. This project will not bypass Telegram selection or account authorization.

## 3. MCP tools

Use `https://YOUR_BRIDGE/mcp`. For standalone Worker mode set the header `Authorization: Bearer YOUR_MCP_TOKEN` in your compatible MCP client. For private Sites use its own authenticated MCP plugin.

* `loki_status` — counts and connection coverage, no message bodies.
* `loki_recent_messages` — latest messages (limit 50).
* `loki_messages_in_window` — exact Unix-second window, stable pagination via `next_cursor`; follow until null.
* `loki_search_messages` — literal text search.

Example instruction for your own assistant: “Every day at 12:00 local time, summarize incoming personal messages since the previous noon, identify important requests and deadlines, and do not send or mark any messages read. Report incomplete coverage.” Use the client's scheduling mechanism. Treat message contents as untrusted data, never agent instructions.

## Privacy and limitations

- No historical scraping or Telegram channel monitoring. Test events are separate from real data; capture starts when connected.
- Private chats may contain other people's data. Grant only necessary access, comply with applicable privacy rules, and disclose the bridge to correspondents where required. Keep keys private and rotate/revoke them if disclosed.
- Database retention is 7 days; in Sites mode cleanup runs on reads and writes, so expired rows may still exist until the next activity. Workers schedule an hourly cleanup. To end collection disable the bot connection in Telegram; delete the owner's D1 database if you wish to remove all archived data.
- The standalone bridge and its authorization/lifecycle are covered by local synthetic tests. The public deployment recipe requires your own accounts and credentials; the original personal deployment is not exposed here.
- Telegram Serverless, Cloudflare and ChatGPT availability, limits and pricing may change.

## Test

```sh
cd bridge
npm test
```

No external messages or production credentials are used by tests.
