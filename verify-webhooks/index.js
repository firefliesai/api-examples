// Receive webhook events on POST /webhook and verify their signature.
// Set up the webhook and secret in your Fireflies developer settings.
//
// Usage: FIREFLIES_WEBHOOK_SECRET=your_secret node index.js
// Docs:  https://docs.fireflies.ai/graphql-api/webhooks-v2

const crypto = require("crypto");
const http = require("http");

const PORT = process.env.PORT ?? 3450;
const SECRET = process.env.FIREFLIES_WEBHOOK_SECRET;

if (!SECRET) {
  console.error("Usage: FIREFLIES_WEBHOOK_SECRET=your_secret node index.js");
  process.exit(1);
}

// The signature covers the raw body, so verify before parsing it
function isValid(body, signature = "") {
  const hmac = crypto.createHmac("sha256", SECRET).update(body).digest("hex");
  const expected = Buffer.from(`sha256=${hmac}`);
  const received = Buffer.from(signature);

  return (
    received.length === expected.length && crypto.timingSafeEqual(received, expected)
  );
}

const server = http.createServer((req, res) => {
  const reply = (status, text) => res.writeHead(status).end(text);

  if (req.method !== "POST" || req.url !== "/webhook") return reply(404, "Not found");

  const chunks = [];
  let size = 0;

  req.on("data", (chunk) => {
    size += chunk.length;
    if (size > 1_000_000) return req.destroy();
    chunks.push(chunk);
  });

  req.on("end", () => {
    const body = Buffer.concat(chunks);

    if (!isValid(body, req.headers["x-hub-signature"])) {
      return reply(401, "Invalid signature");
    }

    try {
      console.log("Received webhook event:", JSON.parse(body));
      reply(200, "Event received");
    } catch {
      reply(400, "Invalid JSON");
    }
  });
});

server.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
