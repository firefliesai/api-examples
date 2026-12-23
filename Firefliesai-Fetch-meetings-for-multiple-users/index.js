const assert = require("assert");
const { default: axios } = require("axios");
const fs = require("fs");

const FF_API = "https://api.fireflies.ai/graphql";

const API_KEYS = []; // Populate this field to fetch meetings for certain API keys

assert(API_KEYS.length > 0, "Please add API keys to the API_KEYS array");

const CONCURRENCY_LIMIT = 5; // Do not change this value
const DELAY_TIME = 5000; // Do not change this value

/* 
  Add your fields here from the transcript schema.
  https://docs.fireflies.ai/schema/transcript
*/

const BASE_QUERY = `
  id
  title
  duration
`;

const OUTPUT_TYPE = "console"; // or "json"

console.log(`Fetching meetings for ${API_KEYS.length} users`);

async function batchProcess(tasks, CONCURRENCY_LIMIT, DELAY_TIME, apiKey) {
  let index = 0;
  const results = [];
  const errors = [];

  async function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  while (index < tasks.length) {
    const end = Math.min(index + CONCURRENCY_LIMIT, tasks.length);
    console.log(
      `Processing ${index} to ${end} of ${tasks.length} for apiKey: ${
        apiKey.slice(-4)
      }`,
    );

    const currentBatch = tasks.slice(index, end).map((task) => {
      return task().catch((e) => {
        console.error(`Error processing task at index ${index}: ${e}`);
        return { errors: [{ code: e.message }] };
      });
    });

    const batchResults = await Promise.all(currentBatch);
    batchResults.forEach((result, i) => {
      if (result && result.errors) {
        errors.push(result.errors[0]?.code);
      } else {
        results.push(result?.data?.transcript);
      }
    });

    index += CONCURRENCY_LIMIT;

    if (index < tasks.length) {
      await delay(DELAY_TIME);
    }
  }

  return { meetings: results, errors };
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function exec(query, apiKey) {
  const res = await axios.post(
    FF_API,
    {
      query: query,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    },
  );

  return res.data;
}

async function getAllMeetingIds(apiKey, fields) {
  let skip = 0;
  const limit = 50;
  let hasMore = true;
  let allItems = [];

  while (hasMore) {
    const query = `
    query {
      transcripts(limit: ${limit}, skip: ${skip}) {
      ${fields}
      }
    }`;

    try {
      const data = await exec(query, apiKey);
      const items = data?.data?.transcripts;

      allItems = allItems.concat(items ?? []);

      if (items?.length < limit) {
        hasMore = false;
      } else {
        skip += limit;
      }
    } catch (error) {
      console.error("An error occurred while fetching items:", error);
      throw error;
    }
  }

  console.log(`Found ${allItems.length} meetings for apiKey: ...${apiKey.slice(-4)}`);

  return allItems;
}

async function getDedeuplicatedMeetingIds(apiKeys) {
  const allItems = {};
  const uniqueItems = new Set();

  for (const apiKey of apiKeys) {
    const items = await getAllMeetingIds(
      apiKey,
      `
      id
    `,
    );
    allItems[apiKey] = items.map((item) => item.id);
    items.forEach((item) => uniqueItems.add(item.id));
  }

  console.log(`Found unique meetings: ${uniqueItems.size}`);

  const deduplicatedItems = Array.from(uniqueItems);

  const result = {};
  let assignedItems = new Set();

  for (const apiKey of apiKeys) {
    result[apiKey] = deduplicatedItems.filter((item) => {
      const isInCurrentApiKey = allItems[apiKey].includes(item);
      const isAlreadyAssigned = assignedItems.has(item);
      if (isInCurrentApiKey && !isAlreadyAssigned) {
        assignedItems.add(item);
        return true;
      }

      return false;
    });
  }

  return result;
}

async function fetchAllMeetings(deduplicatedObj) {
  const allMeetings = {};

  for (const apiKey of Object.keys(deduplicatedObj)) {
    const tasks = deduplicatedObj[apiKey].map((item) => async () => {
      const query = `
        query {
          transcript(id: "${item}") {
            ${BASE_QUERY}
          }
        }`;

      return exec(query, apiKey);
    });

    try {
      const { meetings, errors } = await batchProcess(
        tasks,
        CONCURRENCY_LIMIT,
        DELAY_TIME,
        apiKey,
      );
      output(meetings, errors, apiKey);
      // allMeetings[apiKey] = meetings.reduce((acc, meeting) => {
      // 	if (meeting && meeting.data && meeting.data.transcript) {
      // 		acc.push(meeting.data.transcript);
      // 	}
      // 	return acc;
      // }, []);
    } catch (error) {
      console.error(
        `An error occurred while fetching meetings for apiKey: ...${apiKey.slice(-4)}`,
        error,
      );
      allMeetings[apiKey] = [];
    }
  }

  return allMeetings;
}

function output(meetings, errors, apiKey) {
  if (OUTPUT_TYPE === "json") {
    try {
      fs.writeFileSync(
        `RESULTS_${apiKey.slice(-4)}.json`,
        JSON.stringify(meetings, null, 2),
      );
      if (errors?.length > 0) {
        fs.writeFileSync(
          `ERRORS_${apiKey.slice(-4)}.json`,
          JSON.stringify(errors),
          null,
          2,
        );
      }
    } catch (e) {
      console.log("Error writing to file", e);
    }
  } else {
    console.log("Meetings: ", meetings);
    console.log("Errors: ", errors);
  }
}

(async () => {
  const dedup = await getDedeuplicatedMeetingIds(API_KEYS);
  await fetchAllMeetings(dedup);
  process.exit(0);
})();
