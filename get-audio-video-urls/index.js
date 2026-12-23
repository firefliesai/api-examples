// Get downloadable audio and video URLs for up to 50 meetings.
//
// Usage: FIREFLIES_API_KEY=your_key node index.js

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

if (!API_KEY) {
  console.error("Usage: FIREFLIES_API_KEY=your_key node index.js");
  process.exit(1);
}

async function main() {
  const { transcripts } = await fireflies(
    `query {
      transcripts(limit: 50) {
        id
        title
        audio_url
        video_url
      }
    }`,
  );

  console.log(transcripts);
}

main().catch((error) => {
  console.error("Error:", error.message);
  process.exitCode = 1;
});
