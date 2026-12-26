# ShahPoran portfolio (Next.js)

Dark one-page portfolio. It opens with a 38-second illustrated story that plays by itself, from school in Dhaka to research at KUET. The look follows the cinematic handoff kit.

The whole site is this repository's root. The earlier Vite portfolio (commit `e702dc5` and before) and the sections removed since then remain in the git history.

Stack: Next.js 16.5 (App Router, Cache Components), React 19.3, TypeScript, Tailwind CSS 4, React Three Fiber 9.8 with drei and three 0.188, Motion 15 (component entrances and hover springs), GSAP 3.15 with @gsap/react (scroll choreography, SplitText, ScrambleText) and Lenis 1.3 (smooth wheel scrolling). GSAP only moves outer wrappers and Motion inner elements, so the two never drive the same transform; `src/lib/gsap.ts` registers the plugins once.

## Run

```bash
npm install
npm run dev          # http://localhost:3000
npm run lint
npm run typecheck
npm test             # unit tests: story timing, the RAG explainer's script, card entrances, Byte's lines, burst and shortcuts, filter, source check, contact validation, content data
npm run build && npm start
```

Copy `.env.example` to `.env.local` before deploying:

- `SITE_URL`: the public origin. It is used for canonical links, the sitemap and Open Graph. On Vercel, the production domain (`VERCEL_PROJECT_PRODUCTION_URL`) is used when it is not set.

## Where things live

| Path | What it holds |
| --- | --- |
| `src/data/` | All content: site facts and menu (`site.ts`), projects, research, skills, `journey.ts` (the story's chapters, their timing and the written timeline) and `ragFilm.ts` (the RAG explainer's script). Edit here, not in components. |
| `src/app/page.tsx` | The one page: story, projects, research, about. The footer is the contact section. |
| `src/components/story/StoryPlayer.tsx` | The story: chapters, push-in, light layer, the way on to the work, the chapter list and lines, swipe and the pause ring. |
| `src/components/research/` | `RagFilm.tsx`, the RAG explainer (styles in `src/app/film.css`), and `SourceCheck.tsx`. |
| `src/components/projects/` | `ProjectFilter` and `ProjectCard`, with the card entrance in `CardRise.tsx`. `DemoScreen` draws the concept screens (styles in `src/app/demo.css`). |
| `src/components/robot/` | Byte, the site guide: the button, bubble and panel (`RobotBuddy.tsx`), its shortcuts (`guide.ts`), its lines (`jokes.ts`) and the tap burst (`show.ts`). |
| `src/components/layout/` | Header with its scroll spy, Footer (contact), `SectionLink`, `MotionPreference`, which follows the system's reduced-motion setting, and `SmoothScroll` (Lenis on GSAP's ticker, synced with ScrollTrigger). |
| `src/components/three/` | WebGL: `PageScenes` (the About scene), `gate.tsx` (shared idle, on-screen and fallback rules) and `RobotCanvas` (Byte). |
| `src/lib/` | Pure helpers and their tests: `cinema.ts` (the story's light layer), `film.ts` (the explainer's timing), `cardSlot.ts` (how each project card enters), `sources.ts` (the source check), `filter.ts`, `contact.ts`. |
| `src/app/globals.css` | Design tokens in `:root` (the kit's palette). All colours and fonts come from these tokens. |
| `src/app/fonts/` | DM Sans and Fraunces Italic, self-hosted, with their OFL licences. |
| `public/story/` | The eight chapter illustrations. They are AI-generated; the page no longer says so (the owner's choice). |

## How the page behaves

- **One page:** the story, all nine projects, research, about (facts, skills, timeline), then the footer as the contact section, ending on the copyright line. The menu marks the section in view. The old addresses `/about`, `/research`, `/projects` and `/contact` redirect (307) to their sections; case studies stay at `/projects/<slug>`.
- **The story:** starts by itself 0.7 s after load on every screen, phones included (the button offers Pause from the first frame). A 6-second opener holds the name and the page's one heading, then seven chapters of 4 or 5 seconds follow, 38 s in all, and it loops. Each picture pushes in slowly, titles rise line by line, and the words fade just before each cut. "View work" and "See the research" stay in the same place through every chapter. The controls: "03 / 08 Khulna" opens a list of the chapters, a line per chapter jumps there, a sideways swipe on the picture moves one chapter, and the round pause button's ring fills with the current chapter. Picking a chapter never changes playing or paused.
- **When the story holds:** while it is off screen, the tab is hidden or the chapter list is open, and while a link in the text has keyboard focus (a small "Held to read" note says so). A mouse resting on the words does not hold it. Pause or Escape stops it until Play; a reload or a new visit starts it again. Screen readers hear each chapter only while it is paused; the heading stays readable to them throughout.
- **Story layout:** the stage is at least one screen tall and grows instead of cutting anything off (large text, zoom). Phones get their own crop with the art above the words; on wider screens each picture slides so its subject lands clear of the words; a phone on its side gets a slimmer header and a one-line title, so the name, both buttons and the controls fit the first screen.
- **RAG explainer (research):** a 43-second film in three parts: how RAG answers, how planted documents poison its knowledge (in the style of PoisonedRAG), and how RAGuard (Cheng et al., 2025, arXiv 2510.25025) filters them with wider retrieval, a perplexity check and a similarity check. It plays by itself on every screen once 80% of the picture and the whole subtitle line are on screen, holds below 40%, and stops on a closing card with Replay and a way on to the source check; scrolled away from the end and back, it plays again from the start, while a pause made mid-way holds. A tap on the picture pauses or plays it, with a sign over the middle. On wide screens a camera pushes in on the step in action and dims the rest; below 1181 px it cuts between steps so the whole frame fits a phone, and a tracker over the picture (Question, Sources, Context, Model) lights the step in action, keeps the passed ones lit and fills its line once per part. On a phone held sideways the title and controls move to a column beside the picture, which is sized to fit under the header with its subtitles. Subtitles sit on the picture and the documents and scores are labelled as invented. Under it, a glowing "Read the explainer as text" button opens the written version as three cards, one per part in its colour: the line the film is showing fills with that colour (and stays put while the film is paused or finished); while the film is held because it is scrolled away, the highlight walks through the lines by itself, one every 1.1 s. A tap on a line brings the film's controls and picture into view under the header and plays it from there.
- **Project cards:** hidden until the visitor scrolls to them, then they come in every time, row by row, each row its own way: the first from the left, the next rising from below, the third from the right, and round again. Inside a row the cards land one at a time, left to right, 0.2 s apart; on a phone every card is its own row. As a card lands, a curtain lifts off its picture while the picture settles from a slight zoom, then the text and the tech chips follow. A card resets, unseen, once it has left the screen. Hover or touch lifts and lights the card; the whole card links to its case study. The category filter rearranges the grid and always searches all nine. On phones, "All" first shows three kinds of work (the KUET system, the S++ compiler, MRT ticketing) and a "Show all 9 projects" button, which adds the other six below those three; the filter and that choice are kept for the tab, so Back from a case study finds the list as it was.
- **Skill groups:** they close in from both sides each time they are scrolled to, swinging slightly toward the middle, and part again as they leave. A row starts together and lands one group at a time, left to right, then each group's tools appear one by one.
- **About:** the portrait is a circle inside a full ring drawn in CSS, with one warm dot travelling it every 28 s; the 3D shapes sit in the corners, outside the ring.
- **Case studies:** every column can shrink to a phone's width (the KUET page's TV board used to push its text off screen). The KUET walkthrough plays by itself once most of it is on screen and returns to the still when it leaves; its control sits on a dark bar, and on phones the screenshot is cropped from the middle at 4:3.
- **Scroll and kinetic type:** wheel and trackpad scrolling is smoothed by Lenis (phones keep their own touch scrolling, and in-page links land under the header). The name rises letter by letter (SplitText) and the place line decodes itself (ScrambleText), again each time the story comes back to its intro; a warm spotlight sweeps over the picture on load. Scrolling on, the story's stage sinks at a quarter of the page's pace and its words fade. The Projects heading and the About portrait drift against the scroll; a strip of every tool runs above the skill groups, faster with a fast scroll and turning round when scrolling back up; a beam with a glowing head is drawn down the education timeline as it is read, lighting each row's marker. "View work", "Email about research" and the contact form's button pull toward a mouse. A light runs round a project card's edge while it is highlighted.
- **Section titles:** each word rises out of its own mask, left to right, every time the title is scrolled to, and the rule under the Projects and Research titles draws itself in from the left.
- **Other entrances:** panels and rows come in each time they are scrolled to, from a deliberate side: in Research the source check from the left and the question and methods from the right; in About the bio and facts from the left and the portrait from the right; in the contact section the addresses one by one from the left and the form from the right. The explainer, the timeline and the footer row rise. Contact icons tilt on hover, and the footer links draw an underline.
- **Source check:** two sources say where the AI seminar is. "Change the notice" moves the department notice to Room 310, marks the changed line with a highlighter sweep, and the answer turns warm and tells the reader to check which notice is current. Each time the box is scrolled to, a ring goes out from its button twice. It is labelled as an illustrative scenario with invented sources.
- **Byte:** always on screen, a 72 px robot button at the bottom right (on phones a 44 px button in the header, left of the menu, so it never sits on the page's text or links) that floats, blinks and has a light running round a full rim; there is no hide setting. A few seconds after the page loads, and then every 18 to 32 seconds, a bubble asks for a tap ("Psst. Tap me."). On phones it drops down from the header. It waits while the tab is hidden, while a form field has focus or the site menu is open, while any of the research is on screen or the explainer's transcript is open (a bubble already showing goes away), and while it would cover the story's or the explainer's controls. Opening the site menu closes Byte's panel. A tap on Byte or its bubble puts on a short show (confetti out of the button, a shout over the character, a dance) and opens the panel, its rows coming in one after another: the 3D character (loaded only then), a line for the section in view, the owner's number with Call and WhatsApp buttons (WhatsApp opens with a short greeting typed in; the handset rings once), and shortcuts. Two of the bubbles point at calling. "Show the S++ compiler" opens that case study, "Explain RAG" plays the explainer, and on the home page "Try the source check". Poking the character dances again. Jokes are a secondary button, and five quick ones make it dance. Escape closes it.
- **Fallbacks:** reduced motion follows the system setting (the site has no switch of its own): the story still moves on by itself, as plain cuts with no push-in or light; the explainer also plays by itself, as plain cuts with its camera off; entrances only fade, section titles stand, Byte keeps still (no float, confetti or shout), the page scrolls natively, the name and the tools strip stand still and the timeline beam is drawn in full. Without WebGL the 3D scenes fall back to a soft glow. With JavaScript off everything reads normally: the opener, every card, the explainer's transcript, and the players' controls are hidden.
- **Concept screens:** projects without screenshots show an animated mock-up with sample data, labelled "Concept screen, not a screenshot". A test enforces the label.

## Waiting for the owner

Nothing below is invented on the site. Each item is either left out or marked as pending.

- **CV:** no PDF has been supplied, so there is no resume link anywhere.
- **Story illustrations:** the eight chapter images are AI-generated, and the page no longer labels them. Real photos (school, the KUET campus, the media work, a hackathon) would be better. Replace the files in `public/story/`, keeping the 830 x 464 size.
- **KUET routine view:** a real, redacted capture of the routine builder or room booking would be a better picture for the KUET CSE Automation cards.
- **Project screenshots:** missing for MRT Ticketing, MediHive, Blood Camp Management, Smart Agriculture, the NID portal, the KUET CSE Automation mobile app and MediNexus. These cards show labelled concept screens. To replace one, switch that project's `visual` to `{ kind: 'image', ... }` in `src/data/projects.ts` and remove 'Screenshots' from its `pending` list.
- **Project details:** features for the repos whose README is still boilerplate (MRT, MediHive, Blood Camp, Smart Agriculture).
- **Every case study:** problem statement, personal contribution, challenges and lessons learned.
- **Research:** the exact methodology, datasets, results and any publications, and citations for PoisonedRAG, CorruptRAG and GARAG (PoisonedRAG is named in the explainer but not yet cited). The "Planned approach" is taken from the plan and is marked pending.
- **About:** dates for the timeline and roles, and confirmation of the bio wording.
- **AI-Based-Income-Expense:** left out until you confirm authorship, because its README belongs to a public tutorial.

## Deploying

`vercel.json` sets the framework to Next.js and the build command to `npm run build`, so a Vercel project first set up for the old Vite site builds this one without dashboard changes. With Vercel connected to this repository, a push to `master` deploys.

1. Optionally set `SITE_URL` in the host's environment (Vercel falls back to its production domain).
2. The project root is the repository root.
3. Any Node host that runs `next start` works too.

The contact form has no mail backend. It validates the input, then opens the visitor's email app. To deliver messages from the site itself, add a provider (for example a server action that calls a mail API with a server-only key) and only then change the button text.
