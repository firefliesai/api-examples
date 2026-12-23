/**
 * Match meeting speakers to attendee emails.
 * This lets you attribute sentences to email addresses using speaker_id.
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
  query Transcripts {
    transcript(id: "${TRANSCRIPT_ID}") {
      meeting_attendees {
        displayName
        email
      }
      speakers {
        id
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
    console.error(error);
  }
}

function findSpeaker(attendee, speakers) {
  // Attempt 1: match by display name
  const byName = speakers.find(({ name }) => name === attendee.displayName);
  if (byName) return byName;

  // Attempt 2: match by email username
  const emailName = attendee.email?.split("@")[0];
  return speakers.find(({ name }) =>
    lowerCase(name)
      .split(" ")
      .some((part) => part.includes(lowerCase(emailName))),
  );
}

function mergeSpeakers(speakers, attendees) {
  return attendees?.map((attendee) => {
    const speaker = findSpeaker(attendee, speakers);

    return {
      ...attendee,
      id: speaker ? speaker.id : null,
      name: speaker ? speaker.name : null,
      matched: !!speaker,
    };
  });
}

async function main() {
  const response = await fetchTranscript();
  if (!response) throw new Error("No response from the server");

  const { speakers, meeting_attendees } = response?.data?.transcript;
  const merged = mergeSpeakers(speakers, meeting_attendees) ?? [];
  const matched = merged
    .filter((item) => item.matched)
    .sort((a, b) => a.id - b.id);

  console.log("Matched Speakers: ", matched);
}

main();
