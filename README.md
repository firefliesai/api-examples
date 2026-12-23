# Fireflies API examples

Small, self-contained Node.js examples for the [Fireflies GraphQL API](https://docs.fireflies.ai/).

| Example | What it does |
| --- | --- |
| [`create-soundbite`](create-soundbite) | Create a soundbite from a meeting |
| [`get-meeting-summary`](get-meeting-summary) | Get the summary of a meeting |
| [`get-audio-video-urls`](get-audio-video-urls) | Get downloadable audio and video URLs |
| [`list-meeting-videos`](list-meeting-videos) | List the video URL of each meeting |
| [`fetch-meetings-for-multiple-users`](fetch-meetings-for-multiple-users) | Fetch meetings across several users without duplicates |
| [`find-external-participant-questions`](find-external-participant-questions) | Find questions asked by people outside your company |
| [`match-speakers-with-emails`](match-speakers-with-emails) | Match meeting speakers to attendee emails |
| [`match-attendance-with-attendees`](match-attendance-with-attendees) | Match attendance records to attendee emails |
| [`upload-audio`](upload-audio) | Upload an audio file for transcription |
| [`set-user-role`](set-user-role) | Set a user's role |
| [`verify-webhooks`](verify-webhooks) | Receive webhooks and verify their signature |

## Running an example

1. Open the example folder and install its dependencies:

   ```sh
   cd get-meeting-summary
   npm install
   ```

2. Replace the placeholder values (API key, transcript ID and so on) at the top of `index.js`.
3. Run it:

   ```sh
   npm start
   ```

Get your API key from [Fireflies settings](https://app.fireflies.ai/settings). Don't commit real keys.
