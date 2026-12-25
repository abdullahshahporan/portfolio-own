# Claude Code and development tools

## Essentials
- Claude Code: use its terminal coding agent inside the extracted project folder.
- Git and Node.js LTS compatible with your chosen Next.js major. Use npm or pnpm consistently, not both.
- Blender 4.3+ for asset editing and scripted export (included file generated with Blender 4.3.2).
- Next.js, TypeScript, Tailwind CSS, Motion, Three.js, @react-three/fiber, @react-three/drei.
- Playwright for desktop/mobile visual screenshots, Axe or Lighthouse for accessibility/performance.

## Start
Open terminal in extracted folder, start Claude Code with the official setup instructions. Paste:
"Read README.md, CLAUDE.md and all docs/. Inspect the numbered images, the Blender asset and GLB. Build the actual portfolio in a new app directory, preserving files. Start with verified content and responsive semantic HTML; then integrate 3D; run tests and show before/after screenshots."

Choose an empty subfolder for new app scaffolding (avoid overwriting these reference assets). Use compatible stable versions; check React/React Three Fiber peer dependencies. Example: `npx create-next-app@latest portfolio-app --ts --tailwind --eslint --app --src-dir` then `cd portfolio-app` and `npm install three @react-three/fiber @react-three/drei motion`. Confirm pinned lockfile and current package APIs. Copy the GLB into public/models and the assembled poster into public/images; adapt web-starter/ComputationalCore.tsx. Use actual portfolio-project content, not the image mockup text.

## Optional agent tooling
- Playwright MCP: optional browser visual testing, screenshots and interaction tests. CLI Playwright is enough if no MCP server installed.
- Blender automation: use Blender Python CLI directly; optional community Blender MCP for interactive modeling. Do not install unknown servers blindly; audit source, permissions, licensing, and restrict to trusted local project folder. No need for an MCP server to run included script.
- GitHub integration: use public API or authorized official GitHub tools; minimum scope read-only. No automatic commits, pushes or deploys without user approval.
- Figma or design tool: optional, not required; PNG boards are reference images rather than editable Figma designs.
- glTF Transform: optional GLB compression/validation, check model still animates and material extensions remain.
- Use a locally sourced licensed HDRI environment, or a procedural Drei environment, not uncontrolled remote downloads.

## Prompt sequence
1. Audit content and create implementation backlog. Identify unverified facts/links, request CV and real app screenshots only if needed; use marked placeholders.
2. Build tokens, reusable shell and all routes. No canvas yet; test browser navigation and mobile layout.
3. Inspect GLB node names and animation clips; wire stable R3F component and scroll-driven explosion. Measure actual performance, avoid React state updates in useFrame; add fallback.
4. Implement public GitHub integration with server cache and contact validation. Confirm configured provider before enabling send.
5. Test Playwright on narrow desktop/mobile, keyboard, reduced motion, WebGL unavailable, network throttled and route errors. Capture screenshots; compare visual direction and revise.
6. Run lint, typecheck, unit/E2E and production build. Provide deployment steps and known limitations; don't publish without owner's approval.

## Security
Never put credentials in CLAUDE.md, client JS or git. Use .env.local ignored by git, and .env.example names only. Do not paste private research corpus, personal data, or unpublished findings into tools without permission. Allowlist MCP permissions, review tool actions and avoid enabling broad auto-approve.

## Official references
- Claude Code quickstart: https://code.claude.com/docs/en/quickstart
- Skills: https://code.claude.com/docs/en/skills
- R3F hooks: https://r3f.docs.pmnd.rs/api/hooks
- R3F performance: https://r3f.docs.pmnd.rs/advanced/pitfalls
- Next.js: https://nextjs.org/docs
- Blender glTF: https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html
- Playwright: https://playwright.dev/docs/intro
