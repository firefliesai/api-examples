/**
 * Set a user's role.
 *
 * API key: https://app.fireflies.ai/integrations/custom/fireflies
 * Docs:    https://docs.fireflies.ai/graphql-api/mutation/set-user-role
 */

const axios = require("axios");

const API_URL = "https://api.fireflies.ai/graphql";
const API_KEY = "your_api_key_here";
const USER_ID = "your_user_id";
const ROLE = "admin";

const query = /* GraphQL */ `
  mutation Mutation($userId: String!, $role: Role!) {
    setUserRole(user_id: $userId, role: $role) {
      name
      is_admin
    }
  }
`;

const variables = { userId: USER_ID, role: ROLE };

axios
  .post(
    API_URL,
    { query, variables },
    { headers: { Authorization: `Bearer ${API_KEY}` } },
  )
  .then(({ data }) => console.log("Response:", JSON.stringify(data)))
  .catch((error) => {
    console.error("Error:", error?.response?.data?.errors || "Unknown error");
  });
