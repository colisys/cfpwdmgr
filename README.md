# CF PWDMGR

A password manager for Cloudflare Workers and Workers KV.

## Features

- Minimum viable product
- Encrypt and decrypt passwords using AES-256, in client-side JavaScript
- Import and export passwords in JSON format, encrypted with AES-256
- Access passwords from anywhere in the world
- Live and elegant UI

## Usage

1. Set up a Workers KV namespace

```bash
$ npx wrangler kv namespace create MASTERKEYS
$ npx wrangler kv namespace create TOKENS
$ npx wrangler kv namespace create PWDVAULT
```

2. Fill each namespace id in `wrangler.jsonc` under root directory

```json
...
  "kv_namespaces": [
    { "binding": "MASTERKEYS", "id": "<MASTERKEYS id here>" },
    { "binding": "TOKENS", "id": "<TOKENS id here>" },
    { "binding": "PWDVAULT", "id": "<PWDVAULT id here>" }
  ]
...
```

3. Setup an Encryption salt for AES-256

```bash
$ npx wrangler secret put SALT "<SALT HERE>"
```

4. Deploy the worker to Cloudflare

```bash
$ npx wrangler deploy
```

**That's it! You can now access the password manager at `https://<your-worker-name>.workers.dev/`.**
