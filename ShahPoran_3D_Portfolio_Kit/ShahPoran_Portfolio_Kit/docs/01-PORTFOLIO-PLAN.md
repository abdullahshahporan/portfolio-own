# Engineer / Black — UX and product specification

## 1. Identity and objectives
Name: Abdullah Md. ShahPoran. Public GitHub: https://github.com/abdullahshahporan. KUET CSE. Brand: professional software engineering with research in secure AI, particularly RAG security. Audience: recruiters, research supervisors, collaborators, engineers. Goal: visitor identifies expertise within 5 seconds and can reach a real project, GitHub, CV or contact within 2 clicks. Do not imply finished research, publication, role or graduation not confirmed by owner.

Hero copy: “Engineering software. Researching secure AI.” Supporting: “Building practical software systems and exploring the security of retrieval-augmented generation.” Show name and KUET. Primary CTA Explore my work; secondary Research. Resume link only when real CV supplied.

## 2. Visual identity
- Obsidian #080A0E background; Carbon #11151B card; Graphite #20262E border; Steel #647F99 secondary accent; Ice Cyan #79DDF2 interactive emphasis; Platinum #E5E7EB text; Silver #9CA3AF secondary text.
- 75% near-black, 20% neutral materials, 5% sparing accent. No rainbow neon, generic cyberpunk, fake glass overload or spinners.
- Space Grotesk headings, Inter body, JetBrains Mono technical metadata. Use self-hosted fonts and fallback sans-serif. Hero desktop 64–80px fluid clamp, section 40–48px, body 16–18px, technical 12–14px. Mobile hero 36–44px. Body line-height 1.55–1.75.
- 12 columns, 1440px max content, 48–80px desktop gutters and 16–24px mobile gutters; 8px base spacing; cards padding 24px, radius 12–16px, 1px border. Section padding 96–128px desktop, 64–80px mobile. Align all headings.
- SP monogram: simple typographic mark, original. Do not use the generated KUET crest; only official logo with permission if needed.

## 3. Information architecture and navigation
Home /projects /projects/[slug] /research /about /contact. Skills and GitHub can be home or about sections; /activity optional. Resume downloads actual PDF only. Sticky nav (not overly tall), active section, mobile menu focus management, Escape to close. Footer with verified URLs. Site content should exist as semantic HTML before WebGL loads.

## 4. Detailed screens
### Home
Above fold: headline left ~52%, computational core right ~48%, nav on top, two CTAs. Below: selected work cards, research teaser, expertise clusters, GitHub contribution strip, about teaser, contact. Core floats gently, responds to pointer on desktop; no hidden essential text inside canvas. At scroll progress 0.15–0.8 separate modules then settle; no scroll lock. Make fallback poster display immediately. No autoplay music.

### Projects
Filter tabs All / Full-stack / Mobile / AI & ML / Research / Academic only when categories have matching verified records. Cards: real screenshot, title, verified one-line purpose, tech tags, source, optional demo. 3 columns desktop, 2 tablet, 1 mobile. Filter empty state and keyboard navigation. Highlight MRT Ticketing System (TypeScript), MediHive (Dart, medicine tracking), Blood Camp Management (PHP). GitHub pinned data checked in prior profile review, individual features unverified. Do not invent metrics. Distinguish forks from original work, confirm contribution and authorship before listing.
Project case study: overview, problem, requirements, personal contribution, architecture (actual), implementation, screenshot gallery, challenges, lessons, links. No fake screenshots represented as real. Use an explicit placeholder badge if content pending.

### Research
Heading “Secure and trustworthy AI systems.” Ongoing research in RAGuard, PoisonedRAG, CorruptRAG and GARAG per owner. Present context, literature review, methodology, verified progress, later results. Use proper citations after content supplied. Visual: modular retrieval nodes → validation / security assessment → generation. This diagram is conceptual, not a claimed implementation. Show process of comparing defense methods, robustness and retrieval integrity without unsupported success claims. Include publication links only after verified.

### About / Skills
Editorial two-column picture/text or 3D architectural plate, actual portrait if supplied. Timeline: KUET CSE, software development, AI/ML and RAG security. Avoid dates until verified. Skill clusters: programming, development, AI/research, engineering tools. Python, JavaScript, Flutter, Laravel are publicly listed; verify C++, TypeScript, PHP, Git proficiency and context. No percentages. CV card with accessible link only if provided.

### Activity
Server-fetched public GitHub repositories, contribution heatmap when authorized source is available, recent updates and languages. Display snapshot date. No synthetic metrics. Public API is rate-limited; cache, handle error, show external profile fallback. Never expose token client-side.

### Contact
Heading “Let’s build something meaningful.” Verified contact from profile: abdullahshahporan@gmail.com; GitHub above; LinkedIn https://www.linkedin.com/in/abdullah-md-shahporan-39b438245/. Khulna, Bangladesh. Optional contact form: name, email, subject, message; server validation, rate limits, spam prevention, submission feedback, no invented successful send. If backend absent use email link.

## 5. UX flows
Recruiter → Home → selected work → real case study → CV/contact. Researcher → Research → methodology and verified paper list → collaboration email. Developer → Projects filter → repository. Mobile → menu → same content and actions. Every key route must be reachable via keyboard, browser history and deep link.

## 6. Responsive and accessibility
360–767 mobile one column, 768–1023 tablet two columns, >=1024 desktop 12 columns. Touch targets >=44px, visible focus, WCAG AA contrast, semantic landmarks, skip link, labels and live announcements for filter/form. Reduced motion static fallback; no animations necessary to access any content. Pause animation offscreen and when page hidden. Prefer static 2D contribution heatmap for accessibility.

## 7. Engineering architecture
Next.js App Router + TypeScript + Tailwind, React Three Fiber + Drei + Three, Motion for DOM, Blender for models, Vercel or equivalent for deploy. Use compatible versions, lockfile. Structure:
app/{page.tsx,projects/[slug]/page.tsx,research/page.tsx,about/page.tsx,contact/page.tsx}
components/{layout,ui,sections,three}; data/{projects,research,skills}; lib/github.ts; public/{models,images,fonts}.
Server components for content; client boundaries for interactive canvas, nav, filters. Server-side GitHub fetch and cache. Client canvas lazy load. Use Next image optimization for actual screenshots.
SEO: metadata, OG image, sitemap, robots, canonical URL, Person JSON-LD using verified facts. Accessible canvas poster and no WebGL failure on initial load.

## 8. Delivery roadmap
Days 1–3 verified content, tokens, responsive wireframes. Days 4–7 accessible HTML/frontend and case study templates. Days 8–12 asset refinement and motion. Days 13–15 GitHub integration and contact. Days 16–18 testing and deploy. Estimate, not guarantee.

## 9. Quality targets
Aim for 60FPS capable desktop, 30FPS low power mobile, LCP <=2.5s on reasonable network, CLS <=0.1, Lighthouse performance >=90 after measurement. Keep core GLB ideally <1MB (2MB max after optimization); avoid excess draw calls, textures and excessive post-processing. Check 360px, 768px, 1024px, 1440px and keyboard-only; use image references as direction, not pixel-perfect truth.
