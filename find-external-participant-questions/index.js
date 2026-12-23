// Find questions asked by people outside your company (e.g. yourcompany.com).
// Speakers are matched to emails by first name, so treat results as a best guess.
//
// Usage: FIREFLIES_API_KEY=your_key node index.js <companyDomain>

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

const [companyDomain] = process.argv.slice(2);
if (!API_KEY || !companyDomain) {
  console.error("Usage: FIREFLIES_API_KEY=your_key node index.js <companyDomain>");
  process.exit(1);
}

async function main() {
  const { transcripts } = await fireflies(
    `query {
      transcripts {
        participants
        sentences {
          speaker_name
          ai_filters {
            question
          }
        }
      }
    }`,
  );

  const firstWord = (value) => value?.toLowerCase().match(/[\p{L}\p{N}]+/u)?.[0];
  const suffix = "@" + companyDomain.replace(/^@/, "").toLowerCase();
  const questions = [];

  for (const { participants, sentences } of transcripts) {
    const external = new Set();
    const internal = new Set();

    for (const email of participants ?? []) {
      const group = email.toLowerCase().endsWith(suffix) ? internal : external;
      group.add(firstWord(email.split("@")[0]));
    }

    for (const { speaker_name, ai_filters } of sentences ?? []) {
      const name = firstWord(speaker_name);
      // Skip names shared with a colleague: the speaker cannot be told apart
      if (ai_filters?.question && external.has(name) && !internal.has(name)) {
        questions.push(`${speaker_name}: ${ai_filters.question}`);
      }
    }
  }

  console.log(questions);
}

main().catch((error) => {
  console.error("Error:", error.message);
  process.exitCode = 1;
});
