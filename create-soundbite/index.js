// Create a soundbite from a meeting. Times are in seconds.
//
// Usage: FIREFLIES_API_KEY=your_key node index.js <transcriptId> <startTime> <endTime>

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

const [transcriptId, startTime, endTime] = process.argv.slice(2);
if (!API_KEY || !transcriptId || !startTime || !endTime) {
  console.error(
    "Usage: FIREFLIES_API_KEY=your_key node index.js <transcriptId> <startTime> <endTime>",
  );
  process.exit(1);
}

async function main() {
  const { createBite } = await fireflies(
    `mutation ($transcriptId: ID!, $startTime: Float!, $endTime: Float!) {
      createBite(transcript_Id: $transcriptId, start_time: $startTime, end_time: $endTime) {
        id
        name
        summary
      }
    }`,
    { transcriptId, startTime: Number(startTime), endTime: Number(endTime) },
  );

  console.log(createBite);
}

main().catch((error) => {
  console.error("Error:", error.message);
  process.exitCode = 1;
});
