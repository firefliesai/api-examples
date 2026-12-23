const axios = require("axios");

// Please visit app.fireflies.ai/settings to get your api_key
// The following snippet allows you to get downloadable audio / video
// urls for your meetings on the Fireflies.ai platform

const url = "https://api.fireflies.ai/graphql";
const headers = {
  "Content-Type": "application/json",
  Authorization: "Bearer your_api_key_here", // Enter your api_key here
};

const data = {
  query:
    "query Transcripts($limit: Int, $skip: Int) { transcripts(limit: $limit, skip: $skip) { id title audio_url video_url } }",
  variables: {
    limit: 50, // Number of transcripts to fetch. Max allowed: 50
    skip: 0,
  },
};

axios
  .post(url, data, { headers: headers })
  .then((response) => {
    console.log(JSON.stringify(response.data));
  })
  .catch((error) => {
    console.log(error.response.data.errors[0].message);
  });
