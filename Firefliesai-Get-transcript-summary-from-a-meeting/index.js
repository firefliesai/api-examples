const axios = require("axios");

// Please visit app.fireflies.ai/settings to get your api_key
// The following snippet allows you to get transcript summary against a meeting/transcript id
// Docs: https://docs.fireflies.ai/graphql-api/query/transcript

const url = "https://api.fireflies.ai/graphql";
const headers = {
  "Content-Type": "application/json",
  Authorization: "Bearer api_key_here", // Enter your api_key here
};

const data = {
   query: `query Transcript($transcriptId: String!) {             transcript(id: $transcriptId) { summary {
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
        }`,
    variables: { transcriptId: 'your_transcript_id' }
}

axios
  .post(url, data, { headers: headers })
  .then((response) => {
    console.log(JSON.stringify(response.data));
  })
  .catch((error) => {
    console.error(error);
  });
