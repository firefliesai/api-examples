/**
 * Create a soundbite from a meeting.
 *
 * API key: https://app.fireflies.ai/settings
 * Docs:    https://docs.fireflies.ai/graphql-api/mutation/create-bite
 */

const axios = require("axios");

const API_URL = "https://api.fireflies.ai/graphql";
const API_KEY = "YOUR_API_KEY";
const TRANSCRIPT_ID = "your_transcript_id";
const START_TIME = 0;
const END_TIME = 10;

const query = /* GraphQL */ `
  mutation ($transcriptId: ID!, $startTime: Float!, $endTime: Float!) {
    createBite(
      transcript_Id: $transcriptId
      start_time: $startTime
      end_time: $endTime
    ) {
      id
      name
      summary
    }
  }
`;

const variables = {
  transcriptId: TRANSCRIPT_ID,
  startTime: START_TIME,
  endTime: END_TIME,
};

axios
  .post(
    API_URL,
    { query, variables },
    { headers: { Authorization: `Bearer ${API_KEY}` } },
  )
  .then(({ data }) => console.log(JSON.stringify(data)))
  .catch((error) => console.error(error));
