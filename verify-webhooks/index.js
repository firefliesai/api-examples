/**
 * Receive webhook events and verify their HMAC signature.
 *
 * Set up your webhook and secret under Developer Settings at
 * https://app.fireflies.ai/settings
 *
 * Docs: https://docs.fireflies.ai/graphql-api/webhooks
 */

const crypto = require("crypto");
const express = require("express");
const bodyParser = require("body-parser");

const PORT = 3450;
const WEBHOOK_SECRET = "mySuperSecretWebhook"; // From Developer Settings

// Rejects requests whose x-hub-signature header does not match the body
function verifySignature(req, res, next) {
  const signature = req.headers["x-hub-signature"];
  const payload = JSON.stringify(req.body);
  const hmac = crypto.createHmac("sha256", WEBHOOK_SECRET);
  const expected = "sha256=" + hmac.update(payload).digest("hex");

  if (signature !== expected) {
    return res.status(401).send("Invalid signature");
  }

  next();
}

const app = express();
app.use(bodyParser.json());

app.post("/webhook", verifySignature, (req, res) => {
  console.log("Received webhook event:", req.body);
  res.status(200).send("Event received");
});

app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
