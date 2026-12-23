/**
 * Get the summary of a meeting.
 *
 * API key: https://app.fireflies.ai/settings
 * Docs:    https://docs.fireflies.ai/graphql-api/query/transcript
 */

const axios = require("axios");

const API_URL = "https://api.fireflies.ai/graphql";
const API_KEY = "api_key_here";
const TRANSCRIPT_ID = "your_transcript_id";

const query = /* GraphQL */ `
  query Transcript($transcriptId: String!) {
    transcript(id: $transcriptId) {
      summary {
        keywords
        action_items
        outline
        shorthand_bullet
        overview
        bullet_gist
        gist
        short_summary
      }
    }
  }
`;

const variables = { transcriptId: TRANSCRIPT_ID };

axios
  .post(
    API_URL,
    { query, variables },
    { headers: { Authorization: `Bearer ${API_KEY}` } },
  )
  .then(({ data }) => console.log(JSON.stringify(data)))
  .catch((error) => console.error(error));
