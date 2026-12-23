/**
 * Fetch meetings across several users, fetching each shared meeting only once.
 *
 * API key: https://app.fireflies.ai/settings
 * Schema:  https://docs.fireflies.ai/schema/transcript
 */

const assert = require("assert");
const fs = require("fs");
const axios = require("axios");

// --- Configuration ----------------------------------------------------------

const API_URL = "https://api.fireflies.ai/graphql";
const API_KEYS = []; // One API key per user
const OUTPUT_TYPE = "console"; // "console" or "json"

// Fields to fetch for each meeting
const TRANSCRIPT_FIELDS = `
  id
  title
  duration
`;

// Do not change these values
const PAGE_SIZE = 50;
const CONCURRENCY_LIMIT = 5;
const DELAY_MS = 5000;

assert(API_KEYS.length > 0, "Please add API keys to the API_KEYS array");

// --- Helpers ----------------------------------------------------------------

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const keySuffix = (apiKey) => apiKey.slice(-4);

async function runQuery(query, apiKey) {
  const response = await axios.post(
    API_URL,
    { query },
    { headers: { Authorization: `Bearer ${apiKey}` } },
  );

  return response.data;
}

// --- Fetching ---------------------------------------------------------------

async function getMeetingIds(apiKey) {
  const ids = [];
  let skip = 0;
  let hasMore = true;

  while (hasMore) {
    const query = `
      query {
        transcripts(limit: ${PAGE_SIZE}, skip: ${skip}) {
          id
        }
      }
    `;

    try {
      const data = await runQuery(query, apiKey);
      const page = data?.data?.transcripts;

      ids.push(...(page ?? []).map((item) => item.id));

      if (page?.length < PAGE_SIZE) {
        hasMore = false;
      } else {
        skip += PAGE_SIZE;
      }
    } catch (error) {
      console.error("An error occurred while fetching items:", error);
      throw error;
    }
  }

  console.log(
    `Found ${ids.length} meetings for apiKey: ...${keySuffix(apiKey)}`,
  );

  return ids;
}

// Assigns each meeting to the first API key that can access it
async function getDeduplicatedMeetingIds(apiKeys) {
  const idsByKey = {};

  for (const apiKey of apiKeys) {
    idsByKey[apiKey] = await getMeetingIds(apiKey);
  }

  const uniqueIds = [...new Set(Object.values(idsByKey).flat())];
  console.log(`Found unique meetings: ${uniqueIds.length}`);

  const assignedIds = new Set();
  const result = {};

  for (const apiKey of apiKeys) {
    result[apiKey] = uniqueIds.filter((id) => {
      if (!idsByKey[apiKey].includes(id) || assignedIds.has(id)) return false;

      assignedIds.add(id);
      return true;
    });
  }

  return result;
}

async function fetchInBatches(tasks, apiKey) {
  const meetings = [];
  const errors = [];

  for (let index = 0; index < tasks.length; index += CONCURRENCY_LIMIT) {
    const end = Math.min(index + CONCURRENCY_LIMIT, tasks.length);
    console.log(
      `Processing ${index} to ${end} of ${tasks.length} for apiKey: ${keySuffix(apiKey)}`,
    );

    const batch = tasks.slice(index, end).map((task) =>
      task().catch((error) => {
        console.error(`Error processing task at index ${index}: ${error}`);
        return { errors: [{ code: error.message }] };
      }),
    );

    for (const result of await Promise.all(batch)) {
      if (result && result.errors) {
        errors.push(result.errors[0]?.code);
      } else {
        meetings.push(result?.data?.transcript);
      }
    }

    if (end < tasks.length) await delay(DELAY_MS);
  }

  return { meetings, errors };
}

async function fetchAllMeetings(idsByKey) {
  for (const [apiKey, ids] of Object.entries(idsByKey)) {
    const tasks = ids.map((id) => () => {
      const query = `
        query {
          transcript(id: "${id}") {
            ${TRANSCRIPT_FIELDS}
          }
        }
      `;

      return runQuery(query, apiKey);
    });

    try {
      const { meetings, errors } = await fetchInBatches(tasks, apiKey);
      writeOutput(meetings, errors, apiKey);
    } catch (error) {
      console.error(
        `An error occurred while fetching meetings for apiKey: ...${keySuffix(apiKey)}`,
        error,
      );
    }
  }
}

// --- Output -----------------------------------------------------------------

function writeOutput(meetings, errors, apiKey) {
  if (OUTPUT_TYPE !== "json") {
    console.log("Meetings: ", meetings);
    console.log("Errors: ", errors);
    return;
  }

  try {
    fs.writeFileSync(
      `RESULTS_${keySuffix(apiKey)}.json`,
      JSON.stringify(meetings, null, 2),
    );
    if (errors.length > 0) {
      fs.writeFileSync(
        `ERRORS_${keySuffix(apiKey)}.json`,
        JSON.stringify(errors),
      );
    }
  } catch (error) {
    console.log("Error writing to file", error);
  }
}

// --- Main -------------------------------------------------------------------

async function main() {
  console.log(`Fetching meetings for ${API_KEYS.length} users`);

  const idsByKey = await getDeduplicatedMeetingIds(API_KEYS);
  await fetchAllMeetings(idsByKey);
  process.exit(0);
}

main();
