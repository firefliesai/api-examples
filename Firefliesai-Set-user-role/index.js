// get your_api_key from https://app.fireflies.ai/integrations/custom/fireflies
// read more docs at https://docs.fireflies.ai/

// Set User Role mutation allows you to set the role of a user for the Fireflies.ai platform
// Documentation: https://docs.fireflies.ai/graphql-api/mutation/set-user-role

const axios = require("axios");

const apiKey = "your_api_key_here"; // Change this to your api key

const url = "https://api.fireflies.ai/graphql";
const headers = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${apiKey}`,
};

const data = {
  query: `mutation Mutation($userId: String!, $role: Role!) {
    setUserRole(user_id: $userId, role: $role) {
      name
      is_admin
    }
    }`,
  variables: { userId: 'your_user_id', role: 'admin' }
};

axios
  .post(url, data, { headers: headers })
  .then(({ data }) => {
    console.log("Response:", JSON.stringify(data));
  })
  .catch((error) => {
    console.error("Error:", error?.response?.data?.errors || "Unknown error");
  });
