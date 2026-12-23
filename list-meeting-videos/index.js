/**
 * List the video URL of each meeting.
 *
 * API key: https://app.fireflies.ai/integrations/custom/fireflies
 * Docs:    https://docs.fireflies.ai/
 *
 * To record video for your meetings, see:
 * https://guide.fireflies.ai/hc/en-us/articles/7778175385873-How-to-capture-video-for-your-Fireflies-meetings
 */

const axios = require("axios");

const API_URL = "https://api.fireflies.ai/graphql";
const API_KEY = "your_api_key";

const query = /* GraphQL */ `
  query Transcripts {
    transcripts {
      id
      title
      video_url
    }
  }
`;

axios
  .post(API_URL, { query }, { headers: { Authorization: `Bearer ${API_KEY}` } })
  .then(({ data }) => {
    const transcripts = data?.data?.transcripts;
    let videoCount = 0;

    transcripts.forEach(({ id, title, video_url }) => {
      const status = video_url
        ? `has video \n\t- ${video_url}`
        : "doesnt have a video";

      console.log(`${title} (${id}) meeting ${status}\n\n`);
      if (video_url) videoCount += 1;
    });

    console.log(
      `Found ${transcripts.length} meetings to check for video. ${videoCount} have a video`,
    );
  })
  .catch((error) => {
    console.error("Error:", error?.response?.data?.errors || "Unknown error");
  });
