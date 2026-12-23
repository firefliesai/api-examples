// Get the summary of a meeting.
//
// Usage: FIREFLIES_API_KEY=your_key node index.js <transcriptId>

const API_KEY = process.env.FIREFLIES_API_KEY;

async function fireflies(query, variables) {
  const response = await fetch("https://api.fireflies.ai/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
  });
  const { data, errors } = await response.json().catch(() => ({}));

  if (!response.ok || errors || !data) {
    throw new Error(errors?.[0]?.message ?? `HTTP ${response.status}`);
  }
  return data;
}

const [transcriptId] = process.argv.slice(2);
if (!API_KEY || !transcriptId) {
  console.error("Usage: FIREFLIES_API_KEY=your_key node index.js <transcriptId>");
  process.exit(1);
}

async function main() {
  const { transcript } = await fireflies(
    `query ($transcriptId: String!) {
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
    }`,
    { transcriptId },
  );

  console.log(transcript.summary);
}

main().catch((error) => {
  console.error("Error:", error.message);
  process.exitCode = 1;
});
