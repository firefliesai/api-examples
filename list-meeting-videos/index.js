// Show which meetings have a video.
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
      transcripts {
        id
        title
        video_url
      }
    }`,
  );

  for (const { id, title, video_url } of transcripts) {
    console.log(`${title} (${id}): ${video_url ?? "no video"}`);
  }

  const count = transcripts.filter((t) => t.video_url).length;
  console.log(`${count} of ${transcripts.length} meetings have a video`);
}

main().catch((error) => {
  console.error("Error:", error.message);
  process.exitCode = 1;
});
