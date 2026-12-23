# Fireflies API examples

Independent Node.js examples for the [Fireflies GraphQL API](https://docs.fireflies.ai/).
Each folder runs on its own with Node.js 18 or later. There is nothing to install.

```sh
cd get-meeting-summary
FIREFLIES_API_KEY=your_key node index.js <transcriptId>
```

Get your API key from [Fireflies settings](https://app.fireflies.ai/settings). Don't commit real keys.

| Example | What it does | Arguments |
| --- | --- | --- |
| [`create-soundbite`](create-soundbite) | Create a soundbite from a meeting | `<transcriptId> <startTime> <endTime>` |
| [`get-meeting-summary`](get-meeting-summary) | Get the summary of a meeting | `<transcriptId>` |
| [`get-audio-video-urls`](get-audio-video-urls) | Get audio and video URLs (up to 50 meetings) |  |
| [`list-meeting-videos`](list-meeting-videos) | Show which meetings have video |  |
| [`set-user-role`](set-user-role) | Set a user's role | `<userId> <role>` |
| [`upload-audio`](upload-audio) | Upload an audio file for transcription | `<audioUrl> <title>` |
| [`find-external-participant-questions`](find-external-participant-questions) | Find questions asked by people outside your company | `<companyDomain>` |
| [`match-speakers-with-emails`](match-speakers-with-emails) | Match meeting speakers to email addresses | `<transcriptId>` |
| [`match-attendance-with-attendees`](match-attendance-with-attendees) | Match attendance records to email addresses | `<transcriptId>` |
| [`fetch-meetings-for-multiple-users`](fetch-meetings-for-multiple-users) | Fetch meetings across several users without duplicates |  |
| [`verify-webhooks`](verify-webhooks) | Receive webhooks and verify their signature |  |

`fetch-meetings-for-multiple-users` reads `FIREFLIES_API_KEYS` (comma-separated), and
`verify-webhooks` reads `FIREFLIES_WEBHOOK_SECRET`.
