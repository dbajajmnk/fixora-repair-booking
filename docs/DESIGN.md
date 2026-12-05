# Design system and product rationale
Fixora uses a forest-green, warm neutral visual identity, system typography (no external font requests), shared spacing, radius, focus and colour tokens. The same header, icon language, panels, button and feedback styles apply to booking and management.

## Three product decisions
1. Explain both diagnostic services and fixed fees before collecting contact details. Show the difference between diagnosis and final repair quotation.
2. Show live availability first. A persistent desktop booking summary and a mobile summary immediately after the current step keep fee, duration and time visible before confirmation.
3. Make confirmation unambiguous, then provide a copyable private link and self-service cancellation. Slot conflict returns to available appointments without erasing contact fields.

## Delight with purpose
The live summary and progress indicator remove uncertainty about selections and remaining steps. Large native radio labels, visible focus, inline errors, clear loading feedback, reduced-motion support and explicit cancellation affordances support ease of use. No decorative animation beyond loading feedback. No ratings, fictional claims or extra product features.

## Process improvement
Original effort sources: unexplained service names, repeated contact input after unavailable appointments, staff handling confirmation/cancellation queries. Implemented improvements: descriptive service cards and availability-first flow, retained details after conflict, private self-service status/cancellation. Proposed lightweight automation (not implemented): generate a simple chronological staff preparation list from upcoming confirmed appointments, excluding cancelled bookings. This is a proposed query/report only, not a new dashboard or delivery integration. Measure staff preparation interventions per visit before and after a future pilot. Measure input re-entry counts, completed bookings per started flow, and staff interventions per cancellation. Time savings are hypotheses until observed.

## Verification
Check 320, 375, 390, 768, 1024 and 1440px, keyboard order, zoom, contrast, loading/empty/error/conflict/confirmed/cancelled states. Expanded state and responsive regression passed in the release workflows; final manual checks remain pending; no claimed Lighthouse or accessibility scores.

## Booking management refinement
Desktop confirmation and cancelled views use two panels within the same 1120px shell as the main journey: appointment/customer details on the left, fee, private-link guidance and actions on the right. At 850px and below the panels stack in semantic reading order. Error/loading views remain compact. Cancellation dialogs retain native modal behavior. Browser acceptance covers layout at 320/390/768/1024/1440px and desktop action visibility; passed in CI 47124394632.

## Interaction consistency
Service and appointment cards, text fields, primary/secondary/destructive actions, navigation and modal controls share a reserved 2px perimeter. Keyboard focus uses contiguous blue emphasis rather than an additional external ring; selected state returns on blur. Invalid focused inputs keep red emphasis and a light red fill. Filled primary actions use a light focus surface for contrast. Forced-colors mode preserves a system focus indicator. Native radio semantics and meaningful selection markers remain. Candidate confirmed the correction locally; browser regression passed in CI 47135437688 and 47135418513. No full accessibility certification is claimed.
