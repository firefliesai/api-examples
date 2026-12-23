const axios = require("axios");
const { lowerCase } = require("lodash");

// Please visit app.fireflies.ai/settings to get your api_key
// The following snippet allows you to merge speakers with attendees to get a list of matched and unmatched speakers
// This allows you to attribute individual sentences to email addresses by using the speaker_id

const FF_API = "https://api.fireflies.ai/graphql";

const API_KEY = "api_key_here";
const TRANSCRIPT_ID = "transcript_id_here";

const QUERY = `query Transcripts {  transcript(id: "${TRANSCRIPT_ID}") { meeting_attendees { displayName, email } speakers { id, name} } }`;

async function exec() {
  try {
    const res = await axios.post(
      FF_API,
      {
        query: QUERY,
      },
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
        },
      },
    );

    return res.data;
  } catch (error) {
    console.error(error);
  }
}

async function getData() {
  const response = await exec();
  if (!response) throw new Error("No response from the server");
  const transcript = response?.data?.transcript;
  const { speakers, meeting_attendees } = transcript;
  const { matched, unmatched } = getMatch(speakers, meeting_attendees);
  console.log(
    "Matched Speakers: ",
    matched.sort((a, b) => a.id - b.id),
  );
}

const getMatch = (speakers, attendees) => {
  const mergedSpeakers = mergeSpeaker(speakers, attendees) ?? [];
  const { matched, unmatched } = mergedSpeakers.reduce(
    (acc, item) => {
      acc[item.matched ? "matched" : "unmatched"].push(item);
      return acc;
    },
    { matched: [], unmatched: [] },
  );
  const sortedMatched = matched.sort((a, b) => a.id - b.id);
  return { matched: sortedMatched, unmatched };
};

const mergeSpeaker = (speakerMeta, attendees) => {
  return attendees?.map((item) => {
    // Find by displayName first
    let matchedEntry = speakerMeta.find(
      ({ name }) => name === item.displayName,
    );

    // If no match by displayName, attempt matching by email
    if (!matchedEntry) {
      const emailName = item.email?.split("@")[0]; // Extract first part of the email
      matchedEntry = speakerMeta.find(({ name }) =>
        lowerCase(name)
          .split(" ")
          .some((namePart) => namePart.includes(lowerCase(emailName))),
      );
    }

    return {
      ...item,
      id: matchedEntry ? matchedEntry.id : null,
      name: matchedEntry ? matchedEntry.name : null,
      matched: !!matchedEntry, // returns true if matchedEntry exists, false otherwise
    };
  });
};

(async () => {
  await getData();
})();
