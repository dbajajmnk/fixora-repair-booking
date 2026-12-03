# Cross-screen UI review
Scope: booking journey (service, appointments, details, interrupted recovery), management (loading/error/invalid/confirmed/cancelled), native cancellation dialogs, header/progress, global CSS and browser verification. Reviewed actual branch source.

| Finding | Resolution / boundary |
|---|---|
| Selection border + focus + inset shadow | Shared border and keyboard-only card outline; removed redundant shadow |
| Invalid input with outer focus outline | Single perimeter; focus uses same-color inset emphasis; error text and ARIA preserved |
| Decorative forward arrows | Removed from three journey primary actions |
| Duplicate primary/secondary geometry | Shared control geometry, semantic variants; layout-only contextual classes |
| Destructive hover specificity | Explicit primary destructive variant and red hover test |
| Native slot radio plus check icon | Same single custom marker as service cards, native input retained |
| Conflicting summary/dock positions | Removed obsolete sticky/static rules; fixed mobile dock with reserved space |
| Duplicate field border and colours | Shared field/error/focus tokens |
| Programmatic heading focus decoration | Focus-visible styling rather than unconditional outline |
| Large page orchestration | Keep tested state transitions intact; extract only when behavior duplication warrants it |
| Mobile virtual keyboard / zoom / real screen reader | Manual acceptance remains required |
| Browser coverage | Added pointer/keyboard, field states, primary arrow-free, destructive hover and button height assertions; rerun CI |

DRY, SOLID/SRP, KISS, YAGNI are design constraints, not a numeric compliance certification. No new dependency or speculative framework. No claimed full WCAG conformance. Final release blocked on fresh verification.
