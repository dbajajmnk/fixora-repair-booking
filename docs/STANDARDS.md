# Engineering standards
The original assessment takes precedence. Deliver a small, polished product, not a framework demonstration.
- Product: availability before PII; transparent diagnostic fees, next steps, recovery and self-service cancellation. No excluded features.
- UI: shared tokens, mobile-first layouts, meaningful loading/empty/error/conflict states, preserved input, native controls, visible focus, reduced motion, WCAG 2.2 AA target. Check 320, 375, 390, 768, 1024 and 1440px; prefer 44px touch targets.
- Code: strict TypeScript, meaningful names, small cohesive functions, minimal dependencies, no dead code or unnecessary abstractions; ESLint and formatting checks.
- Architecture: Next.js App Router, deliberate server/client boundaries, Node route handlers, validated DTOs, domain rules, PostgreSQL/Drizzle. Server owns price/duration/availability.
- Security: parameterized SQL, server validation, secure private credentials, no PII or secrets in logs/public responses, no caching private data, appropriate origin checks, safe errors and dependency review.
- Data: transactional booking/cancellation, partial unique confirmed-slot constraint, nonoverlapping slots, integer paise, timestamptz, migration history, idempotent seed, safe retry semantics.
- Testing: real PostgreSQL integration, simultaneous cross-service bookings, sequential/concurrent retries, changed payload, cancel/rebook, invalid access/input, past slots, restart persistence, mobile recovery, keyboard and responsive checks.
- Targets (not measured or employer requirements): zero build/type/lint errors, all critical tests passing, 90% critical logic coverage where measured; Lighthouse performance 95+, accessibility 100, LCP <=2.5s, CLS <=0.1, INP <=200ms where measurable. Do not imply lab scores prove accessibility or field performance.
- Git: feature PRs into dev; verified release into main; meaningful commits, lockfile, no secrets, concise README and verification evidence.
- Definition of done: source committed, applicable checks executed, results recorded, review completed, no critical defects, documentation aligned. Unexecuted checks are pending, not passes.
- Disclose material AI assistance and actual candidate contributions; never fabricate evidence.
