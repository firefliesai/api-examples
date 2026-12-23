/**
 * Match meeting attendance records to attendee emails.
 * This lets you attribute attendance to email addresses.
 *
 * API key: https://app.fireflies.ai/settings
 * Docs:    https://docs.fireflies.ai/graphql-api/query/transcript
 */

const axios = require("axios");
const { lowerCase } = require("lodash");

const API_URL = "https://api.fireflies.ai/graphql";
const API_KEY = "api_key_here";
const TRANSCRIPT_ID = "transcript_id_here";

const query = /* GraphQL */ `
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

async function fetchTranscript() {
  try {
    const response = await axios.post(
      API_URL,
      { query },
      { headers: { Authorization: `Bearer ${API_KEY}` } },
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching data:", error.message);
    console.error("Response data:", error.response?.data);
    console.error("Response status:", error.response?.status);
  }
}

function findAttendee(record, attendees) {
  const recordName = lowerCase(record.name || "");

  // Attempt 1: match by full name
  const byName = attendees.find(
    ({ displayName, name }) =>
      lowerCase(displayName || name || "") === recordName,
  );
  if (byName) return byName;

  // Attempt 2: match by email username
  return attendees.find(({ email }) => {
    const emailName = email?.split("@")[0];
    return (
      emailName &&
      recordName.split(" ").some((part) => part.includes(lowerCase(emailName)))
    );
  });
}

function mergeAttendance(attendance, attendees) {
  return attendance?.map((record) => {
    const attendee = findAttendee(record, attendees);

    return {
      ...record,
      email: attendee ? attendee.email : null,
      matched: !!attendee,
    };
  });
}

async function main() {
  const response = await fetchTranscript();
  if (!response) throw new Error("No response from server");

  const { meeting_attendance, meeting_attendees } =
    response?.data?.transcript ?? {};
  const merged = mergeAttendance(meeting_attendance, meeting_attendees) ?? [];

  console.log("Matched Participants:");
  console.table(merged.filter((item) => item.matched));

  console.log("\nUnmatched Participants:");
  console.table(merged.filter((item) => !item.matched));
}

main();
