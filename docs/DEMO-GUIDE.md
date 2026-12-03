# Candidate demonstration guide

Suggested duration: 3–4 minutes, record your own actual run. Keep the recording fictional and hide the address bar when showing private confirmation URLs. Do not show .env, keys, authorization headers, terminal secrets or full private links. Use a clean disposable demo database with future slots and a stable key.

| Segment | Show and explain |
|---|---|
| 0:00–0:35 | Mobile viewport, phone/laptop prices, 30-minute fixed diagnostic fee, no payment |
| 0:35–1:15 | Choose phone, choose future IST slot, show field validation, enter fictional name and email, confirm |
| 1:15–1:45 | Confirmed details, explain private link, reload/reopen without displaying token |
| 1:45–2:30 | Two browser contexts choose same open slot before either confirms; first wins, second receives conflict; choose another slot and show name/email retained |
| 2:30–3:00 | Open the confirmation modal, keep the appointment once, reopen and confirm cancellation; show the success modal, return home and show released availability |
| 3:00–3:30 | Explain verified restart and retry evidence, one-technician constraint and AI assistance |

For actual persistence demonstration: keep confirmation page open, stop and restart the local application server (do not remove volumes or rotate key), reload with address bar hidden. Show the saved booking after reload in the recording regardless; a verbal reference to CI alone is not a persisted-state demonstration. If showing an application restart is impractical, reload/reopen the saved booking and separately cite the automated restart result.

Before recording: run npm ci, migration, seed and dev; check the candidate release commit and browser flow. Use Demo Customer / demo@example.test. Record only successful observed behavior, do not stage or claim an unexecuted check. Add the recording link to the submission message after checking reviewer access.
