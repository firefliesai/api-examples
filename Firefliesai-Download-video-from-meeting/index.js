// get your_api_key from https://app.fireflies.ai/integrations/custom/fireflies
// read more docs at https://docs.fireflies.ai/

const axios = require("axios");

const apiKey = "your_api_key"; // Change this to your api key

const url = "https://api.fireflies.ai/graphql";
const headers = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${apiKey}`,
};

// Want to record videos in the first place? Please check this guide
// https://guide.fireflies.ai/hc/en-us/articles/7778175385873-How-to-capture-video-for-your-Fireflies-meetings

const data = {
  query: `query Transcripts {
    transcripts {
      id
      title
      video_url      
    }
  }`,
};
axios
  .post(url, data, { headers: headers })
  .then(({ data }) => {
    const results = data?.data?.transcripts;

    let numHaveVideo = 0;

    // Log the video urls
    results.forEach((result) => {
      
      console.log(`${result.title} (${result.id}) meeting ${result.video_url ? `has video \n\t- ${result.video_url}` : `doesnt have a video`}\n\n`)
      if (result.video_url) numHaveVideo += 1;    
    })

    console.log(
      `Found ${results.length} meetings to check for video. ${numHaveVideo} have a video`,
    );
    
  })
  .catch((error) => {
    console.error("Error:", error?.response?.data?.errors || "Unknown error");
  });
