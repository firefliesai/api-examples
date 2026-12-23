/**
 * Get downloadable audio and video URLs for your meetings.
 *
 * API key: https://app.fireflies.ai/settings
 * Docs:    https://docs.fireflies.ai/
 */

const axios = require("axios");

const API_URL = "https://api.fireflies.ai/graphql";
const API_KEY = "your_api_key_here";

const query = /* GraphQL */ `
  query Transcripts($limit: Int, $skip: Int) {
    transcripts(limit: $limit, skip: $skip) {
      id
      title
      audio_url
      video_url
    }
  }
`;

const variables = {
  limit: 50, // Number of transcripts to fetch. Max allowed: 50
  skip: 0,
};

axios
  .post(
    API_URL,
    { query, variables },
    { headers: { Authorization: `Bearer ${API_KEY}` } },
  )
  .then(({ data }) => console.log(JSON.stringify(data)))
  .catch((error) => console.log(error.response.data.errors[0].message));
