# Project instructions — ShahPoran portfolio
Read README.md and docs/01-PORTFOLIO-PLAN.md through 04-ACCEPTANCE-CHECKLIST.md before editing. Inspect images/ui and images/3d. Treat all screenshots as visual inspiration, not verified content. Build a distinct professional near-black metallic portfolio with subtle ice-cyan accent and one signature 3D computational core.

## Guardrails
- Do not overwrite this handoff kit; scaffold website in portfolio-app/.
- Use verified facts only, no made-up publication, credentials, email, metrics or project features. User research is ongoing. Mark candidate content pending confirmation.
- Use real semantic HTML with keyboard support, mobile-first layout; 3D is progressive enhancement and must have fallback and reduced-motion controls.
- Prefer Next.js/TypeScript/Tailwind, R3F/Drei/Three, Motion. Confirm compatible stable versions and use lockfile.
- Keep WebGL isolated from server components; dynamic client import; lazy load after HTML; measure performance. Avoid setState in useFrame; delta damping and no scroll hijack.
- Inspect the included GLB actual node and animation names; use scroll scrub or grouped per-node interpolation but never both.
- Keep secrets server-only; verify contact provider before submission; don't fabricate delivery. Never automatically push, deploy, or install untrusted MCP tools.
- Use actual project screenshots when supplied; use clearly labeled placeholder until then.
- Before final response run lint, typecheck, production build and desktop/mobile browser tests. Report limitations honestly and ask before deployment.

## Build order
Content data → design tokens and accessible routes → 3D and fallback → GitHub and form → QA → owner review.
