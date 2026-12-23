/**
 * This code sets up an Express server that listens for webhook events
 * on a specific endpoint.
 *
 * The server includes a middleware function to verify the authenticity
 * of incoming webhook requests using HMAC-based
 * signature verification.
 *
 * This ensures that only legitimate requests are processed.
 *
 * Visit the Developer Settings section at app.fireflies.ai/settings
 * to set up your webhook and secret
 *
 * For more details,
 * please visit: http://docs.fireflies.ai/graphql-api/webhooks
 *
 */

const express = require("express");
const bodyParser = require("body-parser");
const crypto = require("crypto");

const app = express();
const port = 3450;
const secret = "mySuperSecretWebhook"; // The secret key used for HMAC signature generation and verification. You will get this from the Developer Settings section in app.fireflies.ai/settings.

app.use(bodyParser.json());

/**
 * Middleware function to verify the signature of incoming webhook
 * requests.
 */
function verifySignature(req, res, next) {
  const signature = req.headers["x-hub-signature"];
  const payload = JSON.stringify(req.body);
  const hmac = crypto.createHmac("sha256", secret);
  const digest = "sha256=" + hmac.update(payload).digest("hex");

  // Comparing the computed signature with the received signature.
  if (signature === digest) {
    next(); // Proceed to the next middleware or route handler if the signature is valid.
  } else {
    // Send a 401 Unauthorized response if the signature is invalid.
    res.status(401).send("Invalid signature");
  }
}

// Route to handle incoming POST requests at the '/webhook' endpoint.
// The verifySignature middleware is used to authenticate the request.
app.post("/webhook", verifySignature, (req, res) => {
  const event = req.body;

  console.log("Received webhook event:", event);

  res.status(200).send("Event received");
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
