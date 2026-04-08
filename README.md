# Cloudflare Email Worker (minimal scaffold)

This Worker receives inbound email and POSTs a JSON payload to a target endpoint URL stored in a secret binding.

## Files

- `wrangler.toml` - Worker config
- `src/index.ts` - `email(message, env, ctx)` handler

## Payload sent to your endpoint

The Worker sends:

- `targetAddress` (`message.to`)
- `email.to`
- `email.from`
- `email.rawSize`
- selected headers (`subject`, `date`, `message-id`, `content-type`)
- `email.rawBase64` (full raw message bytes encoded as base64)

## Setup

1. Authenticate Wrangler:

   ```bash
   npx wrangler login
   ```

2. Set the endpoint secret:

   ```bash
   npx wrangler secret put TARGET_ENDPOINT_URL
   ```

3. Deploy:

   ```bash
   npx wrangler deploy
   ```

4. In Cloudflare Email Routing, add a route for the address or domain you want to receive and target this Worker.

## Notes

- The worker sends the full raw email as `email.rawBase64`.
- That keeps the original message content intact for your HTTP endpoint, but it also increases payload size and memory usage because the message is buffered and base64-encoded before the POST.

If `TARGET_ENDPOINT_URL` is missing, or if the endpoint returns a non-2xx response, the email handler throws an error.
