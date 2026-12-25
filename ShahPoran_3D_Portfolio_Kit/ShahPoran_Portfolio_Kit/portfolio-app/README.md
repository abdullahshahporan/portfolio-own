# ShahPoran portfolio (Next.js)

Dark, metallic portfolio with one signature 3D piece: the computational core from `../blender/`, which assembles on load and opens and closes as you scroll the home page.

Stack: Next.js 16.5 (App Router, Cache Components), React 19.3, TypeScript, Tailwind CSS 4, React Three Fiber 9.8 with drei and three 0.188, and Motion 15.

## Run

```bash
npm install
npm run dev          # http://localhost:3000
npm run lint
npm run typecheck
npm test             # unit tests for filter, scroll curve, contact validation, GitHub parsing, content data
npm run build && npm start
```

Copy `.env.example` to `.env.local` before deploying:

- `SITE_URL`: the public origin. It is used for canonical links, the sitemap and Open Graph.
- `GITHUB_TOKEN`: not needed now. It was for the "Recently on GitHub" section, which has been removed from the home page (the fetch code in `src/lib/github.ts` is kept but unused).

## Where things live

| Path | What it holds |
| --- | --- |
| `src/data/` | All content: site facts, projects, research and skills. Edit here, not in components. |
| `src/components/three/` | All WebGL. `CoreTrack`, `CoreStage` and `CoreCanvas` are the home core. `LazyScene` and `PageScenes` place the Research, About and Contact scenes. `gate.tsx` holds the shared idle, on-screen and fallback rules, and `RobotCanvas` is the robot. |
| `src/components/robot/` | Byte, the site robot: the button and speech bubble, its lines (`jokes.ts`), and the saved show or hide setting. |
| `src/components/projects/DemoScreen.tsx` | Animated concept screens for projects that have no screenshots yet. Styles are in `src/app/demo.css`. |
| `src/lib/` | Pure helpers and their tests, plus the server-only GitHub fetch (cached for an hour, or a few minutes after a failure). |
| `src/app/globals.css` | Design tokens in `:root` (kit palette). All colours and fonts come from these tokens. |
| `public/models/` | A copy of `computational_core.glb`. The kit originals are untouched. |

## How the 3D behaves

- **Before it loads:** the poster render paints first. WebGL loads only after the browser is idle, then the canvas crossfades in once the model is ready.
- **Motion:** the eight `Module_0x` nodes are moved directly by code. The GLB's own animation clips are never played. On desktop, scrolling opens the core between 15% and 45% of the hero track. Between 40% and 70% it bursts out of view while the skill cards fly out of it into a full-width grid, and scrolling back up reverses all of it. On phones the core sits between the hero and the skills, opening and settling as it passes. There is no scroll hijacking.
- **When it pauses:** rendering stops while the core is off screen or the tab is hidden.
- **Fallbacks:** the static poster shows if reduced motion is set (by the OS or the header toggle, which is saved), if WebGL is missing, or if the GLB fails to load. Low-power devices get lower DPR and opaque glass.
- **Around the core:** curved glass panels, a dotted floor ring and five satellite cubes, after reference board 01.
- **Page scenes:** Research shows a glass RAG stack in which a planted packet is stopped at validation. About has shapes orbiting the portrait. Contact has a glass crystal with a paper plane, on large screens only. They follow the core's rules: load when idle, render only on screen, and fall back to a soft glow. Under reduced motion they show one still frame.
- **Byte the robot:** a 128 px canvas (92 px on phones) in the bottom-right corner. It loads after the page is idle and shows an SVG until then. Click it for a page-specific line, then programmer jokes. Five quick clicks make it dance. Its eyes follow a mouse pointer, and it falls asleep after 22 s of no input. The × hides it, which is remembered, and "Show robot" in the footer brings it back. With reduced motion it holds still, and the jokes still work.
- **Cards on scroll:** project cards rise into place, row by row, 90 ms apart, the first time they scroll into view. A card lights up (accent edge, glow and lift) on mouse hover, on keyboard focus, or as soon as a finger touches it, even mid-scroll, and the light fades 0.6 s after the finger lifts.
- **Skills:** on the desktop home page the cards fly out of the core (described above). Everywhere else each skill card grows to full size as it rises into view. Every card shrinks as it scrolls out past the top. On wide screens the cards also move in from the centre and fold back towards it. Skills pop in one by one, and hovering or touching a card makes its skills ripple upward. Under reduced motion the cards stay at full size.
- **Concept screens:** seven projects without screenshots show an animated HTML mock-up drawn from the project's name or README, with sample data. Each one is labelled "Concept screen, not a screenshot", and a test enforces that label.

## Waiting for the owner

Nothing below is invented on the site. Each item is either left out or marked as pending.

- **CV:** no PDF has been supplied, so there is no resume link anywhere.
- **Project screenshots:** missing for MRT Ticketing, MediHive, Blood Camp Management, Smart Agriculture, the NID portal, the KUET CSE Automation mobile app and MediNexus. These cards show labelled concept screens. To replace one, switch that project's `visual` to `{ kind: 'image', ... }` in `src/data/projects.ts` and remove 'Screenshots' from its `pending` list.
- **Project details:** features for the repos whose README is still boilerplate (MRT, MediHive, Blood Camp, Smart Agriculture).
- **Every case study:** problem statement, personal contribution, challenges and lessons learned.
- **Research:** the exact methodology, citations for PoisonedRAG, CorruptRAG, GARAG and RAGuard, datasets, results and any publications. The "Planned approach" is taken from the plan and is marked pending.
- **About page:** dates for the timeline and roles, and confirmation of the bio wording.
- **AI-Based-Income-Expense:** left out until you confirm authorship, because its README belongs to a public tutorial.

## Deploying

Nothing has been deployed. On Vercel, or any Node host that runs `next start`, the steps are:

1. Set `SITE_URL` in the host's environment.
2. Make this folder the project root (`portfolio-app/`).
3. Use the build command `npm run build`.

The contact form has no mail backend. It validates the input, then opens the visitor's email app. To deliver messages from the site itself, add a provider (for example a server action that calls a mail API with a server-only key) and only then change the button text.
