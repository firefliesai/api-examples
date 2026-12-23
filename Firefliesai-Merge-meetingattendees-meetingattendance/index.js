// Please visit app.fireflies.ai/settings to get your api_key
// The following snippet allows you to merge speakers with attendees to get a list of matched and unmatched speakers
// This allows you to attribute individual sentences to email addresses by using the speaker_id

const axios = require("axios");
const { lowerCase } = require("lodash");

// Replace with your Fireflies API key
const API_KEY = "api_key_here";
const TRANSCRIPT_ID = "transcript_id_here";

// Fireflies GraphQL endpoint
const FF_API = "https://api.fireflies.ai/graphql";

// Query to fetch meeting_attendance and meeting_attendees
const QUERY = `
query getTranscriptById {
  transcript(id: "${TRANSCRIPT_ID}") {
    meeting_attendance {
      join_time
      leave_time
      name
    }
    meeting_attendees {
      displayName
      email
      name
    }
  }
}
`;

async function exec() {
  try {
    const res = await axios.post(
      FF_API,
      { query: QUERY },
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
        },
      },
    );
    return res.data;
  } catch (error) {
    console.error("Error fetching data:", error.message);
    console.error("Response data:", error.response?.data);
    console.error("Response status:", error.response?.status);
  }
}

async function getData() {
  const response = await exec();
  if (!response) throw new Error("No response from server");
  const { meeting_attendance, meeting_attendees } =
    response?.data?.transcript ?? [];
  const { matched, unmatched } = getMatch(
    meeting_attendance,
    meeting_attendees,
  );

  console.log("Matched Participants:");
  console.table(matched);

  console.log("\nUnmatched Participants:");
  console.table(unmatched);
}

const getMatch = (attendance, attendees) => {
  const merged = mergeAttendance(attendance, attendees) ?? [];
  const { matched, unmatched } = merged.reduce(
    (acc, item) => {
      acc[item.matched ? "matched" : "unmatched"].push(item);
      return acc;
    },
    { matched: [], unmatched: [] },
  );
  return { matched, unmatched };
};

const mergeAttendance = (attendanceMeta, attendees) => {
  return attendanceMeta?.map((attendee) => {
    let matchedEntry = null;

    // Attempt 1: match by full name
    matchedEntry = attendees.find(
      ({ displayName, name }) =>
        lowerCase(displayName || name || "") === lowerCase(attendee.name || ""),
    );

    // Attempt 2: match by email username part
    if (!matchedEntry) {
      matchedEntry = attendees.find(({ email }) => {
        const emailName = email?.split("@")[0];
        return (
          emailName &&
          lowerCase(attendee.name || "")
            .split(" ")
            .some((part) => part.includes(lowerCase(emailName)))
        );
      });
    }

    return {
      ...attendee,
      email: matchedEntry ? matchedEntry.email : null,
      matched: !!matchedEntry,
    };
  });
};

(async () => {
  await getData();
})();
