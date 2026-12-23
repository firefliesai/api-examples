/**
 * Upload an audio file for transcription.
 *
 * API key: https://app.fireflies.ai/integrations/custom/fireflies
 * Docs:    https://docs.fireflies.ai/graphql-api/mutation/upload-audio
 */

const axios = require("axios");

const API_URL = "https://api.fireflies.ai/graphql";
const API_KEY = "your_api_key_here";

const input = {
  webhook: "https://your_webhook_url",
  url: "https://your_audio_url",
  title: "file_title",
  attendees: [
    {
      displayName: "attendee_name",
      email: "attendee_email",
      phoneNumber: "attendee_phone",
    },
  ],
};

const query = /* GraphQL */ `
  mutation ($input: AudioUploadInput) {
    uploadAudio(input: $input) {
      success
      title
      message
    }
  }
`;

axios
  .post(
    API_URL,
    { query, variables: { input } },
    { headers: { Authorization: `Bearer ${API_KEY}` } },
  )
  .then(({ data }) => console.log("Response:", JSON.stringify(data)))
  .catch((error) => {
    console.error("Error:", error?.response?.data?.errors || "Unknown error");
  });
