# Demonstration and submission guide

The assessment requests a short screen recording showing a phone-width happy path, an error/recovery path and persisted booking state. A 3–4 minute narrated recording is recommended; the assignment does not prescribe a particular recording tool or exact duration.

## 1. Prepare the final application

Use the personal repository, `dbajajmnk/fixora-repair-booking`, with the final reviewed source and documentation. Check `git status` and `git log -1 --oneline`; follow [README setup](../README.md). Confirm that at least two future appointments are free for the recording. Do not use real contact information or expose private credentials.

If existing seeded appointments have expired, use a separate disposable database. For example, in a separate fresh clone, set `POSTGRES_PORT=5434` and `DATABASE_URL=postgresql://fixora:local_dev_only@127.0.0.1:5434/fixora` in its own `.env` (choose a free port). Generate a new private key for this disposable database, not for an existing database with saved bookings. Start its distinct Compose project:

```sh
docker compose -p fixora-demo up -d --wait
npm run db:migrate
npm run db:seed
npm run dev
```

Ensure the project name/volume is not already in use and stop any other app using port 3000. These steps create a separate database without deleting the original data. After recording, stop the temporary application and use `docker compose -p fixora-demo stop` if desired; do not remove any existing volume. The main application uses the `.env` in the current working directory. Keep its key stable during persistence demonstrations.

## 2. Prepare the recording workspace

- Chrome: open DevTools (`F12`), enable device toolbar (`Ctrl+Shift+M`), choose a phone viewport near 390 × 844px.
- Open a second, isolated Incognito window (`Ctrl+Shift+N`) for conflict recovery. Use the same local application and database. Prepare a separate available slot for the conflict sequence after the initial successful booking; both competing customers should reach the details step before either submits.
- Use Windows Snipping Tool video recording or another trusted local recorder. Capture only the application area where practical. Close unrelated tabs and silence notifications.
- Use fictional names and addresses: `Demo Customer` / `demo@example.test`, and `Alex Demo` / `alex@example.test`.
- Hide the private booking URL fragment, clipboard contents, `.env`, authorization headers, request keys and secrets. Do not display private links in DevTools or terminal output.

## 3. Suggested storyboard

| Time | Show | Suggested narration |
| --- | --- | --- |
| 0:00–0:20 | Phone-width landing page, both services | “Fixora makes repair booking clear. Customers see the diagnostic fee and duration before committing.” |
| 0:20–1:10 | Select phone, see future IST slots, show validation, enter fictional details, confirm | “Availability comes before personal information. The fee is for diagnosis, not the final repair quote. Confirmation clearly explains the visit and next step.” |
| 1:10–1:35 | Reload or reopen the saved private booking with the credential hidden | “The saved appointment is retrieved from PostgreSQL using a private link. Anyone possessing the link has access, so it must be kept private.” |
| 1:35–2:20 | Two prepared browser contexts compete for another free slot; one succeeds, the other gets a conflict and retains contact fields | “Both services share one technician. Only one booking can occupy the slot. The other customer can select a different appointment without retyping their details.” |
| 2:20–2:50 | Cancel an eligible confirmed booking; show updated status and released availability | “Cancellation is free for future visits. The slot becomes available again while the booking history is preserved.” |
| 2:50–3:30 | Brief technical summary and AI disclosure | “Next.js and PostgreSQL keep the application small. Transactions and database constraints protect availability; idempotency protects retries. Automated tests cover concurrency, recovery and restart persistence. I used substantial AI assistance, as documented in the README.” |

The timing is approximate; clarity is more important than rushing. A sequential manual competition demonstration does not prove truly simultaneous requests. Cite the executed concurrent HTTP test separately in [verification](VERIFICATION.md).

## 4. Demonstrate persisted state honestly

The recording must show the actual saved booking after reload/reopen; a verbal claim alone is insufficient. To demonstrate application restart as well, keep the confirmation page open, stop and restart the application using the same database and key, then reload while the address bar is hidden. If that is impractical within the short video, show reload/reopen in the recording and reference the independently executed application-restart test. Do not claim a database-volume restart unless one was actually performed.

## 5. Final submission checks

- Watch the exported recording from start to finish and confirm it shows the required three scenarios, readable mobile UI and clear feedback.
- Confirm no real customer data, private URLs, credentials or unrelated personal information are visible or audible.
- Save a descriptive MP4 filename, for example `Deepak_Kumar_Fixora_Assignment_Demo.mp4`.
- Upload to the recruiter-approved platform. If using Google Drive, grant appropriate viewer access and test the playback link in Incognito. Do not commit the video to the source repository.
- Provide the [personal GitHub repository](https://github.com/dbajajmnk/fixora-repair-booking), recording link and [verification note](VERIFICATION.md). The [successful personal CI](https://github.com/dbajajmnk/fixora-repair-booking/actions/runs/47535673361) is additional supporting evidence.
- Follow the recruiter’s original submission instructions. Verify all links and permissions before sending. No submission, recording completion or delivery confirmation is asserted by this guide.
