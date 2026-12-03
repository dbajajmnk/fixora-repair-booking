# Development instructions

- Build a small fictional device-diagnosis booking experience, not a production platform. No employer or company branding, proprietary materials, real customer data, or secrets.
- Use Next.js App Router, TypeScript, React, PostgreSQL and Drizzle. Keep the architecture proportionate.
- Prioritize accessible, polished, mobile-first UI and recovery states. Show availability before personal information.
- Fixed services: phone diagnosis INR 299; laptop diagnosis INR 499; both 30 minutes. Server owns price, duration and availability. One shared technician; six non-overlapping initial appointments over the next three days, Asia/Kolkata.
- Enforce one confirmed booking per slot in the database, transactional cancellation, safe idempotent retries, unguessable private access, and persistence.
- No payments, messaging delivery, admin panel, live chat, reviews, maps, multiple technicians, recurring calendars or full accounts.
- Use feature branches targeting dev; main is the verified submission branch. Do not merge unverified work into main.
- Run relevant typecheck, build, migrations and tests. Record actual results and distinguish manual, automated, and unexecuted checks. Do not claim tests passed without evidence.
- Keep setup reproducible; commit lockfiles, an example environment without secrets, and documented commands. Disclose material AI assistance and distinguish actual candidate contributions.
