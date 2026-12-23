// get your_api_key from https://app.fireflies.ai/integrations/custom/fireflies
// read more docs at https://docs.fireflies.ai/

// Upload audio mutation allows you to upload audio files to Fireflies.ai for transcription
// Documentation: https://docs.fireflies.ai/graphql-api/mutation/upload-audio

const axios = require("axios");

const apiKey = "your_api_key_here"; // Change this to your api key

const url = "https://api.fireflies.ai/graphql";
const headers = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${apiKey}`,
};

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
const data = {
  query: `       
  mutation($input: AudioUploadInput) {
        uploadAudio(input: $input) {
          success
          title
          message
        }
      }
    `,
  variables: { input },
};
axios
  .post(url, data, { headers: headers })
  .then(({ data }) => {
    console.log("Response:", JSON.stringify(data));
  })
  .catch((error) => {
    console.error("Error:", error?.response?.data?.errors || "Unknown error");
  });
