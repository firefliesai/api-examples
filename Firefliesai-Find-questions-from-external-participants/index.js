// get your_api_key from https://app.fireflies.ai/integrations/custom/fireflies
// read more docs at https://docs.fireflies.ai/

const axios = require("axios");

const apiKey = "your_api_key"; // Change this to your api key
const myCompanyEmail = "@yourcompany.com"; // Change this to your company email

/*
* Explanation: If your company email is john@microsoft.com, you will enter '@microsoft.com' in the myCompanyEmail variable. The script uses this to find participants who have an email other than @microsoft.com and identifies them as external participants / participants not in your organization.

It then filters through the raw transcript to find any questions asked by external participants.

*/

const url = "https://api.fireflies.ai/graphql";
const headers = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${apiKey}`,
};

const data = {
  query: `query Transcripts {
    transcripts {
      participants
      sentences {
      ai_filters {
        question
      }
      speaker_name
      }
    }
    }`,
};
axios
  .post(url, data, { headers: headers })
  .then(({ data }) => {
    const results = data?.data?.transcripts;

    // Find external participants by querying emails != myCompanyEmail
    let externalParticipants = [
      ...new Set(
        results
          .map((transcript) =>
            transcript.participants
              .filter((participant) => !participant.endsWith(myCompanyEmail))
              .map((email) => email.split("@")[0]),
          )
          .flat(),
      ),
    ];

    // Find questions from external participants by comparing speaker_name to email
    let questionsFromExternalParticipants = results
      .map((transcript) =>
        transcript.sentences
          .filter((sentence) => {
            let regexPattern = new RegExp(
              "^" + sentence.speaker_name.split(" ")[0],
              "i",
            );

            return (
              externalParticipants.some((participant) =>
                regexPattern.test(participant),
              ) &&
              sentence.ai_filters.question &&
              sentence.speaker_name
            );
          })
          .map(
            (sentence) =>
              `${sentence.speaker_name}: ${sentence.ai_filters.question}`,
          ),
      )
      .flat()
      .filter((e) => e);

    console.log(
      `Found ${results.length} meetings to check for external participants`,
    );
    console.log(
      `Found ${externalParticipants.length} external participants: ${externalParticipants}`,
    );

    console.log("Questions:", questionsFromExternalParticipants);
  })
  .catch((error) => {
    console.error("Error:", error?.response?.data?.errors || "Unknown error");
  });
