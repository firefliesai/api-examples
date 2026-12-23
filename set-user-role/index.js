// Set a user's role. <role> is admin or user.
//
// Usage: FIREFLIES_API_KEY=your_key node index.js <userId> <role>

const API_KEY = process.env.FIREFLIES_API_KEY;

async function fireflies(query, variables) {
  const response = await fetch("https://api.fireflies.ai/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
  });
  const { data, errors } = await response.json().catch(() => ({}));

  if (!response.ok || errors || !data) {
    throw new Error(errors?.[0]?.message ?? `HTTP ${response.status}`);
  }
  return data;
}

const [userId, role] = process.argv.slice(2);
if (!API_KEY || !userId || !role) {
  console.error("Usage: FIREFLIES_API_KEY=your_key node index.js <userId> <role>");
  process.exit(1);
}

async function main() {
  const { setUserRole } = await fireflies(
    `mutation ($userId: String!, $role: Role!) {
      setUserRole(user_id: $userId, role: $role) {
        name
        is_admin
      }
    }`,
    { userId, role },
  );

  console.log(setUserRole);
}

main().catch((error) => {
  console.error("Error:", error.message);
  process.exitCode = 1;
});
