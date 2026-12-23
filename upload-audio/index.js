// Upload an audio file, by public URL, for transcription.
//
// Usage: FIREFLIES_API_KEY=your_key node index.js <audioUrl> <title>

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

const [audioUrl, title] = process.argv.slice(2);
if (!API_KEY || !audioUrl || !title) {
  console.error("Usage: FIREFLIES_API_KEY=your_key node index.js <audioUrl> <title>");
  process.exit(1);
}

async function main() {
  const { uploadAudio } = await fireflies(
    `mutation ($input: AudioUploadInput) {
      uploadAudio(input: $input) {
        success
        title
        message
      }
    }`,
    { input: { url: audioUrl, title } },
  );

  console.log(uploadAudio);
}

main().catch((error) => {
  console.error("Error:", error.message);
  process.exitCode = 1;
});
