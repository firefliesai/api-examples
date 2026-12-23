// Fetch meetings for several users, fetching each shared meeting only once.
//
// Usage: FIREFLIES_API_KEYS=key1,key2 node index.js

const API_KEYS = process.env.FIREFLIES_API_KEYS?.split(",");
const PAGE_SIZE = 50;
const BATCH_SIZE = 5;
const DELAY_MS = 5000;

async function fireflies(apiKey, query, variables) {
  const response = await fetch("https://api.fireflies.ai/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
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

if (!API_KEYS) {
  console.error("Usage: FIREFLIES_API_KEYS=key1,key2 node index.js");
  process.exit(1);
}

async function main() {
  const owners = new Map(); // meeting id -> first API key that can see it

  for (const apiKey of API_KEYS) {
    for (let skip = 0; ; skip += PAGE_SIZE) {
      const { transcripts } = await fireflies(
        apiKey,
        `query ($skip: Int) {
          transcripts(limit: ${PAGE_SIZE}, skip: $skip) {
            id
          }
        }`,
        { skip },
      );
      for (const { id } of transcripts) {
        if (!owners.has(id)) owners.set(id, apiKey);
      }
      if (transcripts.length < PAGE_SIZE) break;
    }
  }

  const pending = [...owners];
  const meetings = [];

  // Small batches with a pause in between, to stay within rate limits
  for (let start = 0; start < pending.length; start += BATCH_SIZE) {
    if (start > 0) await new Promise((resolve) => setTimeout(resolve, DELAY_MS));

    const results = await Promise.allSettled(
      pending.slice(start, start + BATCH_SIZE).map(([id, apiKey]) =>
        fireflies(
          apiKey,
          `query ($id: String!) {
            transcript(id: $id) {
              id
              title
              duration
            }
          }`,
          { id },
        ),
      ),
    );

    for (const result of results) {
      if (result.status === "fulfilled") meetings.push(result.value.transcript);
      else console.error("Error:", result.reason.message);
    }
  }

  console.log(JSON.stringify(meetings, null, 2));
}

main().catch((error) => {
  console.error("Error:", error.message);
  process.exitCode = 1;
});
