# Product and interaction design

## 1. Design objective

Make a repair appointment feel understandable and trustworthy. The experience prioritizes service clarity, availability before personal information and an explicit next step after confirmation. Fixora is a fictional product, not a reproduction of the original confusing form.

## 2. Customer journey

```mermaid
flowchart LR
    S[Understand service] --> A[Choose available appointment]
    A --> D[Enter name and email]
    D --> C[Confirmed booking]
    C --> P[Reopen private link]
    P --> X[Cancel eligible visit]
    D -->|Slot conflict| A
    D -->|Uncertain response| R[Retry same request]
    R --> C
```

| Stage | Product decision | Customer benefit |
| --- | --- | --- |
| Service | Plain-language descriptions, ₹299/₹499 fee and 30-minute duration | Understand the offer before committing |
| Availability | Future slots in shop time, before collecting contact details | Avoid wasted entry and timezone ambiguity |
| Details | Two labelled fields, inline validation and visible summary | Reduce effort and mistakes |
| Confirmation | Explicit status, appointment details, fee and private-link guidance | Know the booking succeeded and how to return |
| Management | Self-service retrieval and deliberate cancellation confirmation | Manage changes without contacting staff |

## 3. Visual system

The visual direction is warm, calm and practical: forest green, neutral surfaces, restrained shadows, system typography and a consistent icon vocabulary. These are the implemented core CSS tokens in `src/app/globals.css`, not a separate design-system library.

| Token | Value | Purpose |
| --- | --- | --- |
| Ink | `#183C34` | Headings, body emphasis and primary actions |
| Accent | `#28664E` | Selection, success and positive emphasis |
| Paper | `#F3F5EF` | Page background |
| Surface | `#FFFFFF` | Cards and controls |
| Soft | `#E8F1E9` | Selection and supportive panels |
| Focus | `#176AB0` | Keyboard focus emphasis |
| Error | `#9B3028` | Validation and destructive actions |
| Muted | `#52655D` | Secondary copy |
| Field border | `#74887B` | Input/secondary control boundary |

Typography uses the platform system font stack without external font requests. The primary heading scales from 34 to 62px in the booking introduction; the step heading is 26px, normal body text is 16px and secondary explanations are generally 13–15px. Shared controls use a 12px radius and a 48px minimum height; lightweight navigation and dialog close controls use 44px minimum targets. Main panels use a larger radius and generous padding. These values reflect the implementation, not a claim that all possible viewport and accessibility settings have been manually verified.

## 4. Responsive composition

The main shell is limited to 1120px. Desktop uses a two-column journey and summary/action composition. Service cards stack at tablet widths through 850px; the booking layout becomes a single column at 700px and below. The mobile action dock keeps the current fee, time and primary action accessible, with reserved scroll space. Very narrow slot grids become a single column. Management pages use detail and action panels on desktop, stacked at 850px and below. Loading/error views stay compact, and cancellation dialogs use native modal containment.

The automated suite checks service geometry at 320, 375, 390, 768, 1024 and 1440px; management checks cover 320, 390, 768, 1024 and 1440px. A short simulated viewport checks whether fields can be revealed above the fixed dock. Real-device keyboards and browser zoom still need separate manual confirmation.

## 5. Interaction consistency

| State | Treatment |
| --- | --- |
| Default | Neutral perimeter, or transparent reserved border for lightweight navigation |
| Hover | Accent or semantic action variation |
| Selected | Green perimeter, soft fill and a meaningful check marker |
| Keyboard focus | Single contiguous blue perimeter/emphasis; no separate external ring |
| Invalid | Red perimeter and associated inline error |
| Invalid and focused | Contiguous red emphasis and light error fill |
| Disabled | Muted appearance and unavailable native action |

Service cards, slots, fields, action buttons, navigation and dialog controls reserve a 2px perimeter. Filled primary actions use a light focus surface to distinguish the blue boundary. Focus does not remove the semantic selection marker; blur restores the selected style. Forced-colors mode retains system focus emphasis. Static headings receive programmatic focus without decorative focus rings; interactive controls retain visible focus.

## 6. Feedback and recovery

| Situation | Designed response |
| --- | --- |
| Loading | Explain what is being fetched; restrained spinner and disabled unavailable actions |
| No availability | Explain that visits are taken and offer refresh |
| Server error | Clear retry action without erasing unrelated choices |
| Invalid contact details | Field-specific feedback and focus on the first invalid field |
| Slot conflict | Return to availability and keep name/email for the next attempt |
| Uncertain submission | Explicit same-request retry, including recovery after reload |
| Successful booking | Confirmed status, receipt and private-link guidance |
| Copy link | Short-lived button feedback; persistent guidance if copying fails |
| Cancellation | Native confirmation dialog, safe initial focus, retry on error, explicit updated status and return home |

Delight comes from reduced uncertainty: the live summary, progress indicator, transient copy confirmation and preserved contact entry. Decorative animation is intentionally limited; reduced-motion preferences are respected by CSS.

## 7. Accessibility approach

Native radio inputs and labels, meaningful buttons, heading structure, skip navigation, error associations, focus management, keyboard operability and reduced-motion styling support the core journey. The CI browser suite includes axe scans and specific focus/geometry assertions. Automated results are not full WCAG certification. Independent real-device, zoom, screen-reader and complete contrast review remain unconfirmed.

## 8. Process improvement and measurement

| Original effort source | Implemented response | Proposed measurement |
| --- | --- | --- |
| Unexplained service names and fees | Descriptive service cards and fee summary | Selection-to-booking completion rate |
| Contact details lost after slot contention | Keep both fields during recovery | Number of contact fields re-entered per conflict |
| Staff answering status and cancellation requests | Private booking retrieval and cancellation | Staff interventions per booking or cancellation |

**Observed:** in the automated conflict scenario, both contact fields were retained and zero fields needed re-entry. Re-entering two fields without this improvement is a counterfactual baseline, not an independently measured comparison. No time-saving, conversion or staff-hour improvement is claimed.

**Proposed lightweight automation (not implemented):** a chronological preparation list generated from upcoming confirmed bookings, grouped by appointment date, excluding cancelled visits. A simple internal query/export is sufficient; no additional dashboard or notification system is required. A future pilot can measure preparation interventions per visit before and after using the list.

## 9. Visual evidence

The [personal repository browser verification artifact](https://github.com/dbajajmnk/fixora-repair-booking/actions/runs/47535673361/artifacts/15939188024) contains actual Chromium captures from the passing workflow. The [CI run](https://github.com/dbajajmnk/fixora-repair-booking/actions/runs/47535673361) provides the test results. These captures are test evidence, not generated mockups. The full latest artifact has not been independently inspected for subjective visual quality; the candidate's local feedback and automated checks are recorded separately in [verification](VERIFICATION.md).
