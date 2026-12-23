/**
 * Find questions asked by participants outside your company.
 *
 * Set COMPANY_DOMAIN to your email domain: for john@microsoft.com, use
 * "@microsoft.com". Anyone with a different domain is treated as external.
 *
 * API key: https://app.fireflies.ai/integrations/custom/fireflies
 * Docs:    https://docs.fireflies.ai/
 */

const axios = require("axios");

const API_URL = "https://api.fireflies.ai/graphql";
const API_KEY = "your_api_key";
const COMPANY_DOMAIN = "@yourcompany.com";

const query = /* GraphQL */ `
  query Transcripts {
    transcripts {
      participants
      sentences {
        ai_filters {
          question
        }
        speaker_name
      }
    }
  }
`;

// The part before "@" of every email outside COMPANY_DOMAIN
function getExternalParticipants(transcripts) {
  const names = transcripts.flatMap((transcript) =>
    transcript.participants
      .filter((email) => !email.endsWith(COMPANY_DOMAIN))
      .map((email) => email.split("@")[0]),
  );

  return [...new Set(names)];
}

// Matches speakers to participants by comparing first name to email name
function getExternalQuestions(transcripts, externalParticipants) {
  return transcripts
    .flatMap((transcript) =>
      transcript.sentences
        .filter((sentence) => {
          const firstName = sentence.speaker_name.split(" ")[0];
          const pattern = new RegExp(`^${firstName}`, "i");

          return (
            externalParticipants.some((name) => pattern.test(name)) &&
            sentence.ai_filters.question &&
            sentence.speaker_name
          );
        })
        .map(
          (sentence) =>
            `${sentence.speaker_name}: ${sentence.ai_filters.question}`,
        ),
    )
    .filter(Boolean);
}

axios
  .post(API_URL, { query }, { headers: { Authorization: `Bearer ${API_KEY}` } })
  .then(({ data }) => {
    const transcripts = data?.data?.transcripts;
    const participants = getExternalParticipants(transcripts);
    const questions = getExternalQuestions(transcripts, participants);

    console.log(
      `Found ${transcripts.length} meetings to check for external participants`,
    );
    console.log(
      `Found ${participants.length} external participants: ${participants}`,
    );
    console.log("Questions:", questions);
  })
  .catch((error) => {
    console.error("Error:", error?.response?.data?.errors || "Unknown error");
  });
