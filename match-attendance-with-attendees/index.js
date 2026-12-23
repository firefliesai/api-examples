// Match meeting attendance records to email addresses.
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
        meeting_attendance {
          name
          join_time
          leave_time
        }
        meeting_attendees {
          displayName
          name
          email
        }
      }
    }`,
    { transcriptId },
  );

  const attendees = transcript.meeting_attendees ?? [];

  const words = (value) => value?.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const sameWords = (a, b) => words(a).join("") === words(b).join("");

  // Matches by display name, then by email. Returns null if none or several match.
  function findEmail(name) {
    if (!words(name).length) return null;

    let found = attendees.filter((a) => sameWords(a.displayName ?? a.name, name));
    if (!found.length) {
      found = attendees.filter((a) => {
        const user = words(a.email?.split("@")[0]);
        return (
          user.length &&
          (user.join("") === words(name).join("") ||
            user.every((word) => words(name).includes(word)))
        );
      });
    }
    return found.length === 1 ? found[0].email : null;
  }

  console.table(
    (transcript.meeting_attendance ?? []).map((item) => ({
      ...item,
      email: findEmail(item.name),
    })),
  );
}

main().catch((error) => {
  console.error("Error:", error.message);
  process.exitCode = 1;
});
