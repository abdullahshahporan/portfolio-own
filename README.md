# ShahPoran portfolio (Next.js)

Dark, metallic portfolio with one signature 3D piece: the computational core from the design handoff kit, which assembles on load and opens as you scroll the home page.

The whole site is this repository's root. The earlier Vite portfolio was removed from `master` and remains in the git history (commit `e702dc5` and before).

Stack: Next.js 16.5 (App Router, Cache Components), React 19.3, TypeScript, Tailwind CSS 4, React Three Fiber 9.8 with drei and three 0.188, and Motion 15.

## Run

```bash
npm install
npm run dev          # http://localhost:3000
npm run lint
npm run typecheck
npm test             # unit tests: filter, core timing, routine clash rule, source check, contact validation, GitHub parsing, content data
npm run build && npm start
```

Copy `.env.example` to `.env.local` before deploying:

- `SITE_URL`: the public origin. It is used for canonical links, the sitemap and Open Graph. On Vercel, the production domain (`VERCEL_PROJECT_PRODUCTION_URL`) is used when it is not set.
- `GITHUB_TOKEN`: not needed now. It was for the "Recently on GitHub" section, which has been removed from the home page (the fetch code in `src/lib/github.ts` is kept but unused).

## Where things live

| Path | What it holds |
| --- | --- |
| `src/data/` | All content: site facts, projects, research and skills. `featured.ts` holds the homepage stories' sample data, labelled as such on the page. Edit here, not in components. |
| `src/components/projects/KuetFeature.tsx`, `CompilerFeature.tsx` | The two homepage stories: the KUET system's three clients and the S++ trace. |
| `src/components/research/SourceCheck.tsx` | The illustrative consistent or conflicting sources example, on the home and research pages. |
| `src/components/three/` | All WebGL. `CoreTrack`, `CoreStage` and `CoreCanvas` are the home core. `LazyScene` and `PageScenes` place the Research, About and Contact scenes. `gate.tsx` holds the shared idle, on-screen and fallback rules, and `RobotCanvas` is the robot. |
| `src/components/robot/` | Byte, the site guide: the button and panel, its shortcuts (`guide.ts`), its lines (`jokes.ts`), and the saved show or hide setting. |
| `src/components/projects/DemoScreen.tsx` | Animated concept screens for projects that have no screenshots yet. Styles are in `src/app/demo.css`. |
| `src/lib/` | Pure helpers and their tests, plus the server-only GitHub fetch (cached for an hour, or a few minutes after a failure). |
| `src/app/globals.css` | Design tokens in `:root` (kit palette). All colours and fonts come from these tokens. |
| `public/models/` | A copy of `computational_core.glb`. The kit originals are untouched. |

## How the home page behaves

- **Order:** the hero and core, then two featured stories (KUET CSE Automation and the S++ compiler), then research, then skills. All nine projects stay on `/projects`.
- **The core:** the poster paints first (a transparent capture of the canvas at rest). WebGL loads after the browser is idle and crossfades in. The eight `Module_0x` nodes are moved by code; the GLB's own clips are never played. They settle in staggered pairs over about 0.8 s and rest slightly apart, turned so the glass centre and the etched SP show through the gap. Scrolling opens the core and it moves up with the page; nothing pins and the hero text never moves. Scrolling back closes it.
- **When it pauses:** rendering stops while the core is off screen or the tab is hidden.
- **Fallbacks:** the poster stays if reduced motion is set (by the OS or the header toggle, which is saved), if WebGL is missing, or if the GLB fails to load. Low-power devices get a lower DPR, smoked instead of transmissive glass, and no contact shadow.
- **KUET CSE Automation:** Web portal, Mobile app and TV display tabs over one sample routine. Placing a class in a booked room shows the clash the real builder blocks; a free room saves it, and the other two tabs show the same change. Every view is a concept screen with sample data and says so.
- **S++ compiler:** Source, Tree and Output tabs for the README's example. "Trace example" steps through them: the `jog` operator, the N_BINOP node with inputs a = 10 and b = 20, and the output `Sum =` and `30`. The tree and output come from reading the repository's `include/common.h` and `src/interpreter.c`; nothing is compiled or run in the browser.
- **Research:** the question leads. "Consistent sources" and "Conflicting sources" switch an illustrative example; the disputed passage is marked in amber and the answer becomes "Check the source before answering." It is labelled as illustrative, with no measured result.
- **Skills:** each group fades in once; hover or focus lifts its border. Every linked tool goes to its project or the research page.
- **Byte:** appears after the first scroll as a 56 px button. Opened, it shows the 3D character (loaded only then), a line for the page, and shortcuts: "Show compiler trace" and "Explain RAG" (on Research, "Try the source check"). Jokes are a secondary button, and five quick ones make it dance. It hides while a form is on screen, Escape closes it, and "Hide Byte" is remembered until "Show robot" in the footer.
- **Page scenes:** Research shows a glass RAG stack, About has shapes orbiting the portrait, and Contact has a glass crystal with a paper plane on large screens. They load when idle, render only on screen, and fall back to a soft glow.
- **Concept screens:** projects without screenshots show an animated mock-up with sample data, labelled "Concept screen, not a screenshot". A test enforces the label.

## Waiting for the owner

Nothing below is invented on the site. Each item is either left out or marked as pending.

- **CV:** no PDF has been supplied, so there is no resume link anywhere.
- **KUET routine view:** a real, redacted capture of the routine builder or room booking would replace the homepage's concept timetable.
- **Project screenshots:** missing for MRT Ticketing, MediHive, Blood Camp Management, Smart Agriculture, the NID portal, the KUET CSE Automation mobile app and MediNexus. These cards show labelled concept screens. To replace one, switch that project's `visual` to `{ kind: 'image', ... }` in `src/data/projects.ts` and remove 'Screenshots' from its `pending` list.
- **Project details:** features for the repos whose README is still boilerplate (MRT, MediHive, Blood Camp, Smart Agriculture).
- **Every case study:** problem statement, personal contribution, challenges and lessons learned.
- **Research:** the exact methodology, citations for PoisonedRAG, CorruptRAG, GARAG and RAGuard, datasets, results and any publications. The "Planned approach" is taken from the plan and is marked pending.
- **About page:** dates for the timeline and roles, and confirmation of the bio wording.
- **AI-Based-Income-Expense:** left out until you confirm authorship, because its README belongs to a public tutorial.

## Deploying

`vercel.json` sets the framework to Next.js and the build command to `npm run build`, so a Vercel project first set up for the old Vite site builds this one without dashboard changes. With Vercel connected to this repository, a push to `master` deploys.

1. Optionally set `SITE_URL` in the host's environment (Vercel falls back to its production domain).
2. The project root is the repository root.
3. Any Node host that runs `next start` works too.

The contact form has no mail backend. It validates the input, then opens the visitor's email app. To deliver messages from the site itself, add a provider (for example a server action that calls a mail API with a server-only key) and only then change the button text.
