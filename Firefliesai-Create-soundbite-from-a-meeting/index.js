const axios = require("axios");

// Please visit app.fireflies.ai/settings to get your api_key
// The following snippet allows you to create a soundbite using the API. 
// For more details please visit the docs page
// https://docs.fireflies.ai/graphql-api/mutation/create-bite

const api_key = "YOUR_API_KEY";

const url = "https://api.fireflies.ai/graphql";

const headers = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${api_key}`, // Enter your api_key here
};

const data = {
  query: `mutation ($transcriptId: ID!, $startTime: Float!, $endTime: Float!) {
 createBite(transcript_Id: $transcriptId, start_time: $startTime, end_time: $endTime) {
 id
 name
 summary
 }
}`,
  variables: { transcriptId: 'your_transcript_id', startTime: 0, endTime: 10 }
}

axios
  .post(url, data, { headers: headers })
  .then((response) => {
    console.log(JSON.stringify(response.data));
  })
  .catch((error) => {
    console.error(error);
  });
