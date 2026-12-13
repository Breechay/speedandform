## December 7 · App audience and public copy

Prepared `/form/` and share metadata around a clear week for running and strength. App use is optional for belonging to FORM; personal coaching is explained separately. Removed the expired 44.5 review notice. Root agent instructions now point to [the audience and product direction](../strategy/FORM_AUDIENCE_AND_PRODUCT_DOCTRINE_20261207.md). The companion App Store copy is in the FORM-iOS documentation branch `codex/form-app-store-audience-20261207`.

Validation: landing-page contract, public-copy law, editorial contract, editorial scan (134 pages) and public-share checks pass. The existing App pages design review passed all 86 running-page browser checks for commit `0c6ccaf035ecac341674f2e2132f9b4953ec2cdd` (run `47866150831`), including six widths, 200% zoom, keyboard, reduced motion and no-JS; the 390px and 1440px renders were visually reviewed. Later edits in this batch are documentation/workflow cleanup only. Local browser QA was unavailable because the Chromium binary was missing and its download returned HTTP 403. Broader checks fail on unchanged training-guide and athlete-study source/snapshot expectations; the production build's study projection guard must be resolved before release. No CSS, media or app code changed. The PR records the final evidence and remaining CI limitations.

Release state: source committed in [website PR #610](https://github.com/Breechay/speedandform/pull/610), with [App Store / Claude companion #325](https://github.com/Breechay/FORM-iOS/pull/325). Website production is unchanged. App Store Connect required sign-in and no metadata was saved. Publishing follows the standing deployment rule; athlete interviews are useful follow-up, not a prerequisite for this requested correction.

## November 14 · The Pass

Seven jobs replace twelve: Head Coach, Programming, Athlete Read, Voice, Record, The Pass, Builder. Programming owns run and lift together, so the paired read happens inside one job. The Compound tab opens on The Pass: one light per surface from `coach_pass` (Running, Watch, Stopped), then seven rules (one owner, one voice, readback, stop the line, hand-off note, the record wins, Brice first). Each surface now says when it is done.

## November 14 · Compound job routing

The Operating Console and coach agent map read the same routing directory for 12 jobs, 18 surfaces and 13 handoffs. Open `/coach/ops/?tab=compound` for the owning workspace and receipt for each trigger. The directory carries no athlete records or current build status. Pending release and signed-in production readback.

## November 9 · Restore private athlete creation

- **Cause:** The Programming roster no longer exposed an Add athlete action.
  The existing `author_athlete` backend function was `SECURITY INVOKER`, but
  neither `athletes` nor `athlete_memberships` allows ordinary authenticated
  inserts, so merely restoring a button would still fail.
- **Prepared fix:** A coach-side Add athlete dialog calls the original
  `author_athlete` identity owner. Narrow new INSERT policies and a
  `SECURITY INVOKER` writer check the actual signed-in protected administrator,
  refuse duplicate identities, and create only a private athlete and coach
  membership. Optional verified email uses the existing access reservation,
  with an independent receipt and visible partial-failure handling. A separate
  coach-scoped first-block writer generates dated weeks because the existing
  future handoff does not support a first block beginning this week.
- **Acceptance:** Client validation, duplicate/same-first-name tests,
  signed-in permission gate, source readback contract, and existing Console
  visual and Method checks. Tests are local and cannot establish a working
  production migration, mobile portrait, Week, Speed, Season, or invite delivery.
- **Next:** Review and release backend before the UI in an approved batch.
  Then create the athlete and first block through the signed-in console and verify the roster,
  portrait, current Week, dated group links, race entry, native feed, and actual
  invitation delivery through the existing onboarding gate. No athlete record,
  database migration, email, or production deployment has occurred in this
  code batch.

## November 8 · Filed prescription version integrity

The live Sohel November 5 record revealed a four-200m filing pinned to an
earlier prescription even though the current plan asks for ten 100m repeats.
Neither can be assumed to be the performed workout without the athlete's
device evidence. Coach and Athlete dossier readers must use the **filed**
version for evidence interpretation and explain a mismatch, retaining both
records. The web read-only guard is in
[`FILED_PRESCRIPTION_VERSION_GUARD_20261108.md`](../operations/FILED_PRESCRIPTION_VERSION_GUARD_20261108.md).
Native refresh/acknowledgement belongs to the existing iOS integration stream;
no retrospective repin or automatic evidence write is approved.

## November 8 · Coach Console second visual pass

After PR #550 reached Netlify production as `fa221642`, the authenticated
desktop review found remaining aesthetic and functional density issues across
Athletes, Programming, Group sessions, Runs and Today. The follow-up uses the
same paper, type and navigation rules: disambiguate duplicate roster names;
remove empty white-on-cream dossier cards; give a multi-part session and its
readable detail space; shorten giant identity headers; stop clipping long
group coaching cues; name actual multiple filings; and reduce repeated Runs
controls to one accessible Manage disclosure per name. Exact evidence,
boundaries and acceptance remain in
[`COACH_CONSOLE_VISUAL_AUDIT_20261108.md`](../operations/COACH_CONSOLE_VISUAL_AUDIT_20261108.md).

**Release boundary:** PR #551 merged to `main` as `227e5a72` after all 17
GitHub checks passed. Production and signed-in device acceptance remain
separate; keep the next Netlify build within the existing batch gate.

### November 8 · Today source-reconciliation presentation

- A read-only owner-source audit found no November 8 explicit selections and
  several October-dated open candidates. The bounded Today read mixes these
  because overdue tasks also qualify for its four-item list.
- Label the list honestly as selected today, mixed, or earlier open tasks.
  Preserve the underlying statuses, due dates, source evidence and four-item
  bound. Mobile Today heading scale must also stay restrained at 720px and
  below. Further action on old statuses needs actual owning-source evidence.

## November 8 · Coach Console workbench readability follow-up

- **Observed after the November 8 Console deployment:** A multi-part Thursday
  prescription expanded the week-row dose column across the inspector, visibly
  crossing the selected session's buttons. Long titles and small supporting
  labels also weakened the reading order. This is a presentation defect, not a
  reason to edit any athlete's plan.
- **Source correction:** The week navigation shows a bounded count for mixed
  prescriptions and avoids repeating the entire anatomy in its qualifiers;
  the row retains the authored title and key pace/recovery, while the full
  exact workout remains in the inspector.
  The workbench uses columns with explicit zero minimums, natural title wrapping,
  a tablet stacking breakpoint, a smaller sentence-case inspector heading,
  readable body/qualifiers and distinct 42px action targets. A selected row uses
  a side accent rather than a four-sided card outline.
- **Evidence:** 59 focused Console, coach publication, filing, future-block,
  invitation, editorial and session-distance source tests pass. The test
  exercises a three-part interval string like the reported overflow. No
  prescription, backend, auth, native build or athlete record was changed.
- **Release gate:** Source candidate only until review/merge and an exact
  production deploy receipt. Live desktop/tablet/phone/200%-zoom screenshots,
  keyboard focus and overflow checks remain required; source tests do not
  establish visual acceptance.

### Dossier reading follow-up, same owner review

- The athlete dossier's seven-day strip used `shortDose` to print a complete
  multi-part interval sequence in one narrow day card. It made six other days
  artificially tall. A week tile now carries the authored session name and a
  bounded work-part count; complete sets, paces and recoveries stay in the
  selected session drawer. Simple days retain their dose in normal-case units.
- Legacy private notes included agent-style IDs and uninterrupted audit prose.
  A shared read-only formatter separates recognized record references from the
  body and divides sentences into readable paragraphs across both dossier
  readers and the programming menu. Raw append-only notes remain unchanged.
  The private-notes authoring contract now requires coach-readable sentences.
- Signed-in source baseline at 1,279px: the narrow Thursday day tile stretched
  to 339px, and the three-note history block measured 867px tall. New visual
  proportions and paragraph flow still require rendered acceptance after release.
- No training content, athlete history, consent, backend fields or native view
  was edited. Visual acceptance for notes and the seven-day strip remains open.
- Final index review caught another inherited presentation error: some multi-part
  titles themselves contain every interval, pace and recovery. The Console
  week, inspector heading and dossier day index now call those an *Interval
  session* while leaving genuinely named sessions untouched. The inspector's
  component list remains the complete prescription without a second giant
  transcript above it. A completed session retains a readable, exact plain
  sequence under its shortened heading. This is a view-only label, not a change
  to the stored title or prescribed work.

## November 4 · Method Bible, agent governance and Coach Console reset

- **Owner direction:** Make FORM's observation-led training doctrine public and
  machine-discoverable, with an explicit competitive-development distinction:
  train to win by following the plan and protecting adaptations, not by racing
  everyday workouts. Keep private athlete reports, consent and prescriptions
  in their owning systems.
- **Public source:** `method-bible/method.md`, built as `/method-bible/` with
  section navigation, readable typography, alternate Markdown, metadata and
  `llms.txt`/sitemap discovery. The related legacy Method and Training Map
  statements have been reconciled in source.
- **Coach source:** Five stable navigation destinations, a scoped light/sans
  design, athlete search, current-record refresh, links into Programming,
  `coach/agent-map.json` and `coach/AGENT_OPERATIONS.md`. The future shared
  authenticated coach projection and per-mutation filing/feed receipts remain
  **not built**. The private master Bible is separately updated.
- **Agent policy:** [FORM intelligence architecture](../operations/FORM_INTELLIGENCE_ARCHITECTURE_20261104.md)
  defines source owners, evidence/freshness budgets, five specialist duties,
  readback and action-level approval. Existing scheduled jobs stay in place;
  no new recurring agent is activated.
- **Production status, November 4:** **Published and read back**. Source PR
  [#462](https://github.com/Breechay/speedandform/pull/462) merged to `main`
  as `dfb2c2a`; the targeted production PR
  [#463](https://github.com/Breechay/speedandform/pull/463) merged as
  `0aea893`, preserving the separate live-branch changes. Netlify deployed
  `0aea893` as ready deploy `6aeb6489a87159adadeeb7c0`. Public browser
  confirmed the 17-chapter Bible, TOC, `llms.txt` and public coach entry
  navigation. Brice waived personal design review, not access controls.
  See the [exact release receipt](../operations/FORM_METHOD_CONSOLE_RELEASE_RECEIPT_20261104.md).
- **Quality status:** 21/21 focused source tests passed. Production branch CI
  had 14 successful workflows and one known **unrelated** failing
  public-study-date assertion (expected October 27 vs recorded October 20).
  Authenticated coach filing/publishing and native-device experience were not
  exercised in this release. Athlete plans, consent, app distribution and
  backend schemas were unchanged.
- **Next:** authenticated coach QA when a valid session is available, including
  older Labs Plan/Week/Brief visual surfaces; build the event-driven Filing &
  Feed Reconciler with owned source/version and athlete Week/feed receipts.
  Do not report agent runtime automation as live simply because the console
  and agent map are now published.

## November 2 · Running app page aligned to FORM 44.5

- Brice authorized one public release of the updated Running app page. `/app` is a redirect to the canonical `/form/` product page; update the source page, its share description and its focused tests together.
- The public promise is `Train with direction.` The page now separates the plan from the completed work, shows real FORM track photography, connects to The Athletic Life, and names the next release's FORM/Week/Races changes without saying 44.5 is already in the App Store.
- Evidence: FORM-iOS `release/form44-5-manifest` handoff and PR #173, plus the distributed 44.4 App Store listing. Release candidate does not mean signed-in device verification or distribution. The native app, athletes, training prescriptions, database and App Store metadata are unchanged.
- Athletic Life north star, First Discoveries, research collection/assessment and What's next were checked. Their source truth and preserved founding brief remain untouched.
- At source authoring: landing, public-copy, editorial, share, Athletic Life and research tests passed. Netlify merge/deployment and live URL readback are separate release receipts; browser/device visual acceptance remains open where this environment cannot run it.

## November 2 · What's next page

- Owner request: a public companion to The Athletic Life listing what is being tested, what is next and open ideas, with a way for athletes to suggest features. Garmin stays marked as waiting on Garmin's developer program.
- Source: `/the-athletic-life/next/`, generated from `the-athletic-life/next/items.json` by `scripts/build-athletic-next.cjs`. Suggestions use a static Netlify form and land on `/the-athletic-life/next/thanks/`.
- Added idea: past runs and photos on FORM Home, after FORM 44.5.
- Athletic Life is now the north star: a shorter public page, ink and bone, First Discoveries cut in half, and the original assignment preserved in `docs/operations/ATHLETIC_LIFE_FOUNDING_BRIEF_20261028.md`. Rule order and standing decisions moved into the agent guide. Athlete runs and run reminders added to What's next.
- Status: Brice authorized this release on November 2. After the first deploy, confirm the form appears in Netlify, send one test idea and turn on email notifications. Items marked Next update must match what FORM 44.5 actually ships.

## October 31 · Public FORM Long Run link collision

- Production database has public Collective occurrences for November 1 and 7 titled `FORM Long Run`, both without a series ID. The old website slug rule sent each to `/run/form-long-run/` and rejected the duplicate; `/run/long-run-02/` also could not resolve.
- [PR #421](https://github.com/Breechay/speedandform/pull/421) proposes dated canonical links for this generic long-run title, a Story 02 alias pinned to the verified November 7 public run ID, an older-link date chooser, and aligned Coach Runs/People links. It adds a focused regression gate and fresh page asset version.
- **Status:** PR #421 passed focused route, editorial, integrity, discovery and public-menu checks and was squash-merged as `dea35975414451764e60d6293fe5de52bfa2b3b9`. The Netlify production deploy remains unchanged. An unrelated pre-existing escaped-newline error in the visual-theater workflow was found by the post-merge run and is being repaired separately. No public group dose, athlete prescription, RSVP, run row or database migration changed.
- **Next:** confirm the repaired visual gate and available hosted QA, then obtain explicit approval for one Netlify production publish and verify live URLs. Native clients using the old title-only link get the web date chooser until their share composer changes.

## October 29 · The Athletic Life opportunity action wiring

- Owner request: give the 20 brainstorming ideas a reusable path to action without auto-launching a social product, altering athlete records or generating twenty active tasks.
- Proposed source on `feat/athletic-life-opportunity-register`: a private owner-scoped `athletic_opportunities` table and `athletic_opportunities_read` RPC; a new `/coach/ops/` tab to capture, scope, approve, run and review; an explicit link to the existing `operating_items` task queue; no seeded private people or experiments.
- Governance: maximum two active experiments enforced on server; approval and scope-change rules; optimistic revisions and private audit. No external sends, bookings, money, Collective, media or prescriptions are changed by the register.
- Contract: [Athletic Life action wiring](../operations/ATHLETIC_LIFE_ACTION_WIRING_20261029.md). First proposal (One New Door) remains a hypothetical candidate until Brice chooses it; the current two-experiment doctrine remains in force.
- Status: implementation candidate, not applied to the live database or deployed. Node/static checks are part of the feature PR. Remaining gates: database migration review/RLS-transition tests, hosted signed-in/mobile QA, deliberate owner-authorized release and readback. No native app change or actual participant contact.

## October 27 · Study 002, iRUN 5K and rhythm-under-fatigue observation

## October 28 · The Athletic Life research collection

- Owner-authorized publication: edited companion, seven source reports with original downloads/checksums, comparative editorial assessment and a direct [agent guide](/the-athletic-life/research/agent-guide.md) for audits and opportunity work. The founding brief is unchanged.
- Research is context, not new product authority or an implementation gate. Existing owner decisions and owning records control. No app or athlete data changes.
- One release checklist and verification record: [Athletic Life publication](../audits/ATHLETIC_LIFE_PUBLICATION_20261028.md). Production build passes; final browser/CI results and exact tested commit are attached to the publication PR.
- Deployment state: prepared for the explicitly authorized release; not yet production-verified at this record's authoring. Next action: finish browser/CI verification, merge once, confirm matching Netlify deploy and live research/agent-guide routes.


- Original Garmin FIT `24863469052`: 7.74 miles total with warm-up, travel, 20:01 continuous 4.989 km iRUN 5K loop effort and cool-down separated by timer events. Equal-distance thirds of the loop effort are about 6:28, 6:35 and 6:18/mi; no fabricated course-lap or certified result.
- Athlete debrief: a steady running companion helped establish rhythm; a faster passing group and another runner's light movement helped the final change of pace. Keep company, leg strength, “Relax. It's marathon pace” and occasional attention resets as observed variables. The counterfactual middle-run fade and immediate causal lift benefit remain unproven. Legs felt fine on the October 27 morning walk.
- Updated [evidence ledger](../../labs/rebuilt-athlete/SPEED-EXPOSURE-LEDGER-20261018.md), [main Study 002](../../labs/rebuilt-athlete/index.html), [Speed Exposure](../../labs/rebuilt-athlete/speed-exposure/index.html), [strength field guide](../../labs/rebuilt-athlete/strength-and-speed/index.html) and [return-to-speed blueprint](../studies/REBUILT-ATHLETE-RETURN-TO-SPEED-20261021.md). The older 12-week plan is labeled historical where the October 23 15-week team season supersedes it.
- Raw FIT, third-party names and the full athlete reflection remain private. No FORM run completion, speed-band change, Forge program activation, medical clearance or revised prescription is inferred from the study.
- Release checks: `node tests/rebuilt-athlete-oct26.cjs`, public copy law, editorial contract, full editorial scan and `git diff --check`. Source/tests are separate from merge, Netlify production and real-device acceptance; capture those receipts before calling the pages live.

## October 25 · Website conversion entry

- Prepared a restrained homepage orientation: first-person Brice introduction, real portrait, direct running/strength coaching paths, plans, Thursday and apps. The existing cinematic opening, bend and athlete study remain intact.
- Short-phone hero copy moves upward to clear `Work with me` from the first bend; the underlying bend geometry is untouched. The application renders Miami and remote coaching as two visible choices, preserving its original select, no-script fallback and inquiry receipt.
- Scope, tests, unverified mobile acceptance, testimonial consent, discovery/measurement phase and the remote-price mismatch are recorded in [Website · The stranger's first visit](WEBSITE-CONVERSION-ENTRY-2026-10-25.md).
- October 26 independent source/browser review is handed off in [Claude conversion audit](../audits/WEBSITE_CONVERSION_CLAUDE_AUDIT_2026-10-26.md); it is a QA assignment, not a second deploy.
- Status at authoring: [PR #374](https://github.com/Breechay/speedandform/pull/374) holds the release source and QA record. First rendered Chromium/WebKit run passed; final commercial/browser checks and Netlify production receipt must be read at that PR before calling the change live. Brice authorized one coherent production release on October 25.

## October 21 · Narrow-screen track transition

- `work/home-track-transition`, based on main `17787082`. The shared straight now retains at least 22% of viewport width (capped at 112px), so coincident mobile bend centers cannot collapse the cream/ink blend. Track radii, lane spacing, photo transforms and gallery motion remain unchanged.
- Chromium preview inspected at 320, 390, 1024 and 1440 CSS pixels using local browser frames. Mobile gradient spans 70.4px / 85.8px; desktop composition retains its existing longer straight. Browser preview evidence, not a physical-device check.
- Public copy, homepage release, editorial contract, editorial scan, JavaScript syntax, diff checks and the configured production build pass. Reduced-motion logic is unchanged; no new animation is introduced.
- Status: QA complete, prepared for the approved merge and production release. Next: confirm published deploy and live mobile join.

## October 21 · Homepage cream flow refinement

- Branch `work/home-cream-flow`, based on main `ee5b69a2`. Both left pockets and the photo-strip ground now match the right pocket and ribbon in bone `#F4F2EC`.
- Desktop lead-runner frame moves another 8px up and 10px right, with 3% overscan to cover the edges. Matching track exposure uses the same transform and origin. Mobile crop remains unchanged.
- Removed obsolete hidden-corner image synchronization from the scrolling gallery, eliminating per-scroll image geometry reads and hidden-image updates. Touch, drag, keyboard and reduced-motion behavior are retained.
- Preview reviewed in cloud Chrome at desktop width and in 390px/320px browser frames. Cream turn, headroom of the lead-runner portrait, readable links, study and footer checked. These are browser renders, not physical-device checks. Full motion/reduced-motion and all carousel-frame crop acceptance remain open; no numerical design score claimed.
- Public copy law, homepage release, editorial contract and public editorial scan pass. JavaScript syntax passes. The existing sf-bend test expects a generated inline drawing that is already absent at the base commit; unchanged geometry/source inputs mean this is a baseline test discrepancy, not a passing gate.
- Released in PR #338, squash merge `e2b94643`. Production was verified at `17787082` (a descendant of that merge), Netlify deploy `6ad9204f26c9d823e3cd8835`; cream pockets, asset versions and photo transform confirmed in the live DOM.

## October 20 · Follow-up homepage audit

- PR #326 is open and ready for review, not merged. Production remains main `b91f9244` (Netlify `6ad6d83a97b8b4f3c40f8da5`).
- Fresh connected-Chrome inspection at 1175px and 390px confirmed the old pocket mismatch, mobile bend overlap and doubled Study underline on production. The pending branch addresses these; this inspection is not a fresh visual approval of that branch.
- Carousel interaction hardening in `1e06112fa7cef9c99c64308237a71877699bcde2`: held touch suspends page-driven drift; touch end/cancel and mouse release establish the next origin; viewport and bend-size changes rebase progress without moving the chosen photo. Regression checks cover touch cancellation/resumption and resizing alongside existing reverse-scroll and reduced-motion checks.
- Removed hover underlining from the menu close control, which otherwise underlines both Close and its multiplication-sign icon. Existing focus outline remains.
- Preview blocker: Netlify explicitly has Deploy Previews disabled and only builds main. The presumed PR preview URL returns Site not found. Local execution is unavailable. No Netlify configuration, production deployment, album publication or app build changed in this follow-up.
- Next: inspect current branch desktop/mobile rendering in a preview or restored local environment, then decide on one production release. Earlier screenshots and passing tests do not substitute for this final visual check. Check current PR checks for the exact tested head.

## October 20 · Homepage continuity refinement · PR #326

- Source batch on `codex/homepage-continuity-refinement`, based on merged #325 (`b91f9244`). Upper-left corner uses the upper chapter photograph; right corner follows the visible strip photograph; lower-left uses the evidence photograph. Bend enlarged while preserving the measured radius/lane ratio. All nine joins now meet on narrow screens; the carousel turn uses a bone ribbon.
- Lane arrival advances together with a short eased catch-up and never unwinds on reverse scroll. Photo drift is capped to 65% of viewport width. Native touch/trackpad, keyboard and mouse dragging set a new origin for subsequent page scrolling; fractional position is retained across frames. Reduced motion disables automatic drift.
- Work with me becomes a text-and-SVG action; Study has one rule; homepage arrows use SVG, including dynamically updated account links. Desktop Tinius framing is raised 10px. Closing invitation and contact share the footer grid with navigation; the smaller signature removes excess height.
- Drawer masthead spans its full width, photographs use less vertical space, link styling no longer adds padding around photographic cards, delayed link entrances are removed, and narrow/zoomed drawers reflow. The live homepage masthead was observed to be absolute; the sticky inset surface belonged to the drawer.
- Static checks pass: public copy, publication contract, menu coverage/idempotence, color integrity, visual theater, editorial scan and 44 account/access checks. The legacy `sf-bend.cjs` check has an obsolete expectation for the previously removed inline evidence bend; baseline failure confirmed separately and no assertion weakened.
- Rendered evidence: GitHub Actions run `39409908534`, artifacts `site-menu-chromium` and `site-menu-webkit`; full-page 390/1440 captures reviewed. Chromium passed 19 public entrances at 320/390/1024/1440, lane continuity and carousel direction/reduced-motion checks. WebKit passed the menu and responsive pages, then exposed a carousel round-trip discrepancy; fractional-position and deterministic-scroll fixes are in `a5c9844a`, verified by run `39410310045`: both Chromium and WebKit pass, including reverse-scroll origin retention, live reduced-motion changes, 19 entrances at four widths and shared menu/zoom checks.
- The rendered page is 561px shorter at 1440 and 194px shorter at 390 versus the earlier refinement capture, despite larger bends. No production deployment or merge. Review remains in open PR #326.

## October 13 · Adrian study and completed Strength evidence

## October 15 · Recovered track selection

- Recovered eight embedded 1000 × 666 web photographs from the owner-supplied Album Editor Study 06, in its original selected order. Camera originals were not recovered. Excluded frames 8097 and 8069.
- Existing main had cinematic website work and merged album-save PR #300; production Netlify deploy `6ad0acbfb01a698be8540487` served main `2afcfd417cec2900ffcd546a1cc9462d5cd3f56f`. Live database inspection found no album drafts or album-state records.
- Prepared `/track/track-selection/` as an undated static selection through the existing public album authority. Existing cinematic entrance and native-film block are preserved by an authored index template. Full photo frames, viewer, downloads and discovery remain available. No run/date or database album fabricated.
- Added the owner's show-don't-narrate rule to agent and brand authority and public Brand page. Replaced rejected Track film copy. The identified first-draft session film is forced muted on Track and dynamically rendered web session players. Native app/device behavior remains unverified.
- Configured Netlify build and theatrical source contract pass. Browser and brand-kit rendering run in the recovery CI workflow because local Chromium download failed. No recovery publication claimed until preview, screenshots and production are checked.


- [x] Reviewed PR #281 on main. Public study name and current linked records now use Adrian. Corrected reported incline work to four sets at 50 lb with achieved reps unconfirmed; removed the equipment-ceiling inference and zero-cost running claims.
- [x] Deployed the consent-gated, service-only completed-receipt projection and public read Edge Function. No raw receipt/account access is exposed. Actual read returns 0 Adrian app sessions; unknown/revoked studies return no data.
- [x] Added the Strength evidence section, data-derived app count, explicit received/check times, refresh, pagination and JSON export. Message reports remain separate. SQL isolation tests, six-width browser states, existing study/coach checks and configured site build pass.
- [ ] Website publication and Adrian's first actual phone upload. Source/tested commit and merge receipt belong to the PR from `codex/adrian-strength-evidence-20261013`; backend deployment is separate from website publication. Next: publish the verified website build, then compare one genuine completed workout with the phone and coach record.
- [ ] Confirm the native receipt load unit. Missing units stay explicit rather than being guessed.

Implementation and agent review contract: [Adrian Strength evidence](../studies/ADRIAN-STRENGTH-EVIDENCE-20261013.md). The 41 coach-directed plan revisions are already saved; Week 1–4 history is unchanged. Christmas moves remain withheld pending the dated running schedule; pull-up ladder advancement remains conditional on the October 16 test.

## October 12 · Plain menu copy and Thursday sprint updates


## October 12 · Shared public navigation

Brice supplied the review that the homepage menu was missing from the rest of the site. The existing bone drawer and approved link copy now have one shared fragment. A final build step applies it to sitemap-listed public pages, Search, the 404 page and app help/legal pages, keeping page shortcuts and purchase controls. Private, sign-in and unlisted athlete screens retain their own navigation.

- [x] Shared static rendering, consistent 44px trigger, page-specific shortcuts and no-JavaScript links.
- [ ] Hosted phone/desktop, keyboard, 200% reflow, full build and production readback. The PR from `codex/shared-menu-20261013` owns the tested revision and release receipt.


## October 12 · Running and Strength page audit

Owner request: audit both app pages, resolve layout issues and publish. Strength supports light and dark mode; the website keeps its dark illustrations.

- [x] Corrected Running's inconsistent example mileage summary and duration-proportional session strip. Named athletes are replaced with generic illustration labels, and previews are labeled as illustrations.
- [x] Rewrote both pages around the athlete’s reasons to use the apps: what to train, how to do it and a record to return to. Enlarged preview labels, clarified session shapes with visible timings and corrected the paid-plan preview wording.
- [x] Strength retains the Shoulder A and Upper Push figures, with a dark sample set record, readable poster labels and concise program requirements. Its app walkthrough now precedes Sculpt program details. Removed an unverified automatic scheduling promise.
- [x] Both static landing-page checks and the full configured Netlify build pass. The build does not rewrite either app page or its CSS. Existing unrelated font warnings remain.
- [x] Hosted responsive and interaction review passed; merged and production verified in PR #279. Netlify deploy `6acda0c1aba3fd1c0e1c9a4c` published merge `85b1cea6db6f85ccdd0c27506919659183b89936`. No physical-device or native-app release is established by this website review.

Scope is the two marketing pages. The legacy athlete portal and separate unmerged privacy-policy work remain separate from this release.

Brice approved the brainstormed menu copy: Run Development “Run faster. Get stronger. Move better.”; app descriptions name their plan/program and logging functions; Training plans “A clear plan for the next race.”; Thursday sprints “Speed, technique and power.” Strength coaching and Running analysis have no descriptions. Learn stays plain. Removed the redundant Explore label above the groups and reduced the close-control row while retaining its sticky position and 44px target. “Train with direction” is the shared menu heading; the two app descriptions explain their distinct functions rather than repeating the promise. Destination review confirmed that Running previews planned sessions and run records, Strength previews programmed sessions and set logging, and Training plans leads to race preparation.

Thursday workouts are also shared through @form.practice posts or Stories, and the app is not always updated. The page now explains that route with a direct Instagram link, identifies the practice as sprint development, and stops treating absent website workout data as an unconfirmed workout. Dated meeting confirmation, cancellations, changes and authored workout names retain their existing source and behavior. No gathering or workout was created or altered in the backend. Reduced status-heading scale keeps logistics and workout information readable without making missing website data the page's visual centerpiece.

The PR from `codex/thursday-copy-20261012` records checks, exact tested source and production receipt.

## October 12 · Narrower menu, descriptions and complete closing motion

Brice's later phone review changes the drawer to 75% width, still capped at 460px. Work with me and Train receive short destination descriptions; Learn stays plain. This supersedes the earlier 85% decision. The three-line trigger remains.

The earlier implementation hid the parent immediately on close, preventing the panel's exit transition from being seen. The closing state now retains visibility and scroll isolation through the slide/fade, then restores background access and focus without scrolling. Reduced motion closes immediately, navigation releases immediately, and a timeout handles an interrupted transition. Existing responsive tests now include normal-motion dismissal, final hidden state, scroll position and focus restoration.

Verification and actual production receipt belong to the PR from `codex/menu-motion-20261012`; hosted browsers do not establish a physical-iPhone motion check.

## October 12 · Homepage footer phone correction and menu icon

Brice supplied actual iPhone screenshots after PR #273 and identified the contact arrow rendering as a colored emoji. Hosted Linux WebKit did not reveal Apple's font fallback. He also rejected the prominence and generic wording of “Let’s talk.”

- Replaced the display-sized invitation with a quiet `Contact` link, retaining email and Instagram.
- Replaced the homepage footer's diagonal and upward character arrows with monochrome SVG strokes so platform emoji fonts cannot change their appearance.
- Reduced the mobile cloth/contact block and excess spacing. Explore uses both mobile columns instead of leaving half the row empty; the smallest widths retain single-column reflow. Touch targets remain at least 44px.
- Replaced the visible Menu word with three fine SVG lines at Brice’s request. The accessible Menu name, 44px target, keyboard behavior and no-JavaScript link remain.
- Scope: homepage footer and menu trigger only; destinations, account routing, services and app pages remain intact. Source and responsive browser verification, exact tested revision and production receipt belong to the PR from `codex/footer-polish-20261012`. The supplied screenshots establish the original physical-iPhone defect; hosted WebKit rechecks are not a new physical-device check.

## October 12 · Homepage menu refinement and app design alignment

Brice's later October 12 request authorizes auditing the menu and app pages, making the design calls and proceeding. It supersedes the initial preview-only publication hold. This source pass continues [PR #273](https://github.com/Breechay/speedandform/pull/273); it does not duplicate Claude's native-app work. Authority: [the menu decision](../BRAND.md#october-12--the-menu) and [app design direction](../design/APP-DESIGN-DIRECTION-20261012.md).

- [x] Recorded the approved source precedence: Running `(2)` and Strength `(1)`, with exact brief/icon hashes. Earlier audit-board openings are not current authority. No private training examples or screenshots are copied into this record.
- [x] Reconciled Brand, Agent Orientation and public brand prose: cream Running icon; graphite Strength icon; dark Running Week with lime; native cream opening/sign-in/Dossier; Strength ghost opening and bronze inside. Website cloth remains its own approved material.
- [x] Recorded Brice's later homepage correction: remove the crowded “Running & strength · Miami + online” hero eyebrow and turn the bottom cloth/strip into the actual grouped footer with links inside. This is a homepage-only exception to the older footer-tail-only rule; other pages retain their existing footers.
- [x] Implemented the refined homepage drawer: house bone `#e8e3d9`, 85vw capped at 460px, at least 44px link targets, visible backdrop, service-first order, plain destination labels and less secondary price/platform copy. Existing URLs, inquiry behavior, keyboard/focus, history, no-JavaScript and reduced-motion behavior remain part of acceptance.
- [x] Removed the duplicated hero eyebrow and integrated the cloth emblem, contact details and grouped links into the homepage footer. Browser acceptance includes phone/desktop rendering, enlarged text and the existing footer purchase path.
- [x] Aligned the app pages with the exact supplied icons and preserved example/released-screenshot distinctions. Updated the public brand guide PDF. Website material is not proof that the native app changed.
- Validation and publication evidence: [PR #273](https://github.com/Breechay/speedandform/pull/273) is the maintained release record for the exact tested commit, hosted results, merge and Netlify production receipt. This source entry records implementation; consult the PR for current release status.
- [ ] Native follow-up belongs to Claude's existing stream: implementation, build, final captures, installed-app acceptance and App Store publication remain separately unverified here. The open Strength “numbers instead of phases” question stays open.

### Earlier menu preview evidence

The original isolated preview was on `codex/home-menu-preview-20261012`, based on completed app-page source `d77194c401e0257e074cc72bd7c5d4bbfbb17298`. Its checks below apply to that earlier preview, not automatically to the refined source. Scope remains the header Menu link, Run Development first, former Also destinations in navigation and FORM House in the footer.

- [x] Applied the supplied patch without changing the app-page release branch. Fixed Space activation, the focus timing race, and accessible opening/closing through the menu hash. The no-JavaScript links remain functional.
- [x] Local acceptance: the measured-bend gate passes; the public browser suite passes 48 route/width views, the existing inquiry reject/retry checks, and enlarged-text reflow. The focused menu check passes 54 checks at 390×844 and 1440×900, including keyboard focus wrap, Enter/Space, Escape, outside click, hash navigation and no-JavaScript opening/closing. Screenshots were compared with the supplied previews.
- [x] RPD integration gate: the existing commercial journey now opens Menu before selecting Plans and separately checks the footer Plans link. Both routes retain campaign and GPC checks with storage available and blocked. The full synthetic journey passes 144 checks in local Chromium; payment, authentication and API traffic remain intercepted. [Draft PR #273](https://github.com/Breechay/speedandform/pull/273) records hosted follow-up checks.
- The earlier owner-preview hold is superseded by the later audit-and-proceed instruction above. These preview checks do not establish publication, physical-phone acceptance or native-app changes.

## October 11 · Rebuilt Human social clarification

Brice corrected the scope and meaning of the social reflection. The dissatisfaction follows particular encounters; he describes enjoyment, engagement and a very positive view of himself and his life elsewhere. His own explanation emphasizes mutual exchange, freshness and compatibility. He expects the preferences would persist with secure income. Athlete relationships concern deep care and mutual inspiration, including athletes with little recognition. He describes presence during experiences and reflection afterward.

Updated the [companion's current interpretation](../studies/REBUILT-HUMAN-BRIDGE-SEASON-20261008.md#october-11--later-clarification-social-fit-and-mutual-exchange), the public review, Orientation and Practice summaries. Earlier first-person entries remain intact; the earlier editorial interpretation is explicitly historical where corrected. A feeling of uneven exchange is not presented as proof of another person's intentions. No new score, diagnosis or improvement assignment is introduced. The physical recovery update and all training, goal, image and archive data remain intact.

Source checks, hosted acceptance, the tested commit and actual publication are recorded in the PR from `work/rebuilt-social-clarification-20261011`. This source entry is not a deployment receipt.

## October 12 · App pages on the house rules

Brice approved applying the replacement three-commit app-pages patch and publishing the website now. This supersedes the earlier hold for the App Store name change. The existing native-app release remains a separate stream.

- [x] Applied the three-pass candidate on `codex/app-pages-publish-20261012`, based on production source `47b08a208da96e2329691f7f9454e8bf9183594e`. Both landing pages use the existing SF emblem and house typography. Running keeps the green/lime treatment; Strength keeps bronze, cloth and its paper sections.
- [x] Clarified Speed & Form: Strength as the app and Breechay Sculpt as its featured program. Running explains built-in plans, written plans and coaching with plain account wording. Existing App Store destinations and billing terms remain intact; future plan import is unannounced.
- [x] Replaced both share cards and corrected the metadata source so later builds preserve their current names and custom artwork. JSON-LD uses literal ampersands. Relevant link, fragment, metadata, contrast, example-label, billing and sample-input checks are retained alongside the new identity checks.
- [x] Updated the brand page, public app-link labels, discovery source and app support/privacy/terms naming. Legacy aliases identify the same products; policy bodies and named native controls remain intact. FORM remains the practice/team; Sculpt remains the program.
- Validation, exact tested source and publication evidence belong to the associated release PR. The configured Netlify build passes with zero errors; the existing landing browser suites pass 255 checks across six widths, 200% CSS-zoom containment, keyboard/no-JavaScript behavior and actual image loading. These are browser checks, not physical-device or native-app acceptance.
- Open product decision: the longer-term commercial model and bring-your-own-plan import. Website publication does not settle them or establish an App Store release.

## October 11 · Rebuilt recovery follow-up

Brice added a later recovery report after the review: no lower-limb issues since the runs, legs that feel stronger and sturdier through the quads, outer thighs and some of the hamstrings, and slight muscle soreness easing toward normal. The [three-run source note](../../labs/rebuilt-athlete/LONG-RUN-COMPARISON.md#october-11--follow-up-after-the-runs) preserves his exact words. The public study, Rebuilt Human companion, body-goal note and Phase 00 implementation note now carry this dated follow-up. The earlier run-day reports remain historical evidence.

This is an athlete-reported general trend, not measured muscle gain or separate morning-by-morning checks. Current summaries no longer describe all later recovery as unfiled. The existing generator includes the new dated paragraph; no styles, charts, goals, historical image/archive data or training assignments change. Source validation confirms repeatable generation, valid JSON and fragment links, preserved images/archive objects, unchanged executable scripts/styles and passing House, Running library and ecosystem checks. The existing browser assertion follows the updated observation version. The PR from `work/rebuilt-recovery-followup-20261011` owns the exact tested commit, hosted checks and actual publication receipt; production is not established by this source entry.

## October 11 · Rebuilt Human review and long-run observations

Owner approved implementing the review. Source: [Rebuilt Human companion](../studies/REBUILT-HUMAN-BRIDGE-SEASON-20261008.md), [physical goal record](../studies/REBUILT-ATHLETE-BODY-GOAL-20260923.md) and [three-run comparison](../../labs/rebuilt-athlete/LONG-RUN-COMPARISON.md). This continues PR #267 rather than opening a competing page version.

- Added a dated current review and recommendations to the public study and companion. Participation, choice, curiosity, setting and energy remain possible explanations; enjoyment does not require a later payoff. Personal observation is optional. No new private client, financial, legal or intimate clinical material is included.
- Aligned the latest run, same-day recovery report and unfiled next-morning response. The October 9 recovery decision is distinct from the earlier 31-mile plan. Historical running, strength, movement, practice and nutrition records remain under dated disclosures; the original archived JSON and images are preserved.
- Completed the three outing narratives, exact three-run table, five whole-run mechanics plots and two full-mile lap charts. October 9 kilometer splits are not substituted for exact mile splits. The generator is repeatable and preserves embedded image bytes.
- Replaced the universal evidence hierarchy with evidence matched to the question. Removed the automatic blood-panel and retesting schedule in favor of clinician-led questions. The earlier food trial is explicitly September 21–October 11; it does not restart when the page is read.
- Current goal values remain the October 8 owner decision. This is an editorial and evidence projection update; no backend assignment, Forge program, calendar, diet or native synchronization is claimed.
- Kept the field-note sections together before Evidence so every selected tab opens beside its controls. Required discovery regeneration also exposed existing drift: the search generator now preserves the already-published script version, and the index follows the catalog's existing keyword order without changing its content.

Validation: the configured Netlify build passes in an isolated copy. Current goal values, all four image data URIs and four archive objects are preserved; generated observations are idempotent; JSON, executable scripts, fragments and ARIA targets pass. Existing source checks and discovery regeneration pass. Browser acceptance, exact tested commits and release receipts are recorded in [PR #267](https://github.com/Breechay/speedandform/pull/267). Production and physical-device acceptance remain separate from a repository merge. This entry is not a production receipt.

## October 13 · canonical completion read-back and Speed That Endures history

- Closed the backend half of the athlete-history gap: `athlete_plan_feed` now returns the authorized athlete's canonical historical completions and ordered pieces alongside the plan. It preserves source provenance and exact planned-session-version links; it does not fabricate local native receipts.
- Backfilled nine high-confidence Speed That Endures results already preserved in Study 001: Hope on September 8, 15, 22 and 29; José on September 8, 15, 22, 29 and October 6. Hope October 6 remains absent because no completed result exists. The paired September 10 / 11 threshold observation remains study evidence only because the athlete-specific calendar dates are unresolved.
- Live own-athlete acceptance: Hope's feed returns 10 canonical completions including the four study backfills; José's returns 18 including five study backfills. Each new row remains `coach_import`.
- Native closure is a behavior/schema-support change and therefore belongs in the Release 43 app stream: recognize server-only canonical evidence as filed, prevent duplicate filing, preserve local Exact Edit for receipts the installation actually owns, and retain the history in the cached feed for a later Progress / Memory treatment. No progress visualization is selected here.
- Full evidence and boundaries: [canonical completion read-back audit](../audits/CANONICAL-COMPLETION-READBACK-20261013.md).

## October 13 · Rebuilt Athlete velocity automaticity observation and block

- Filed the October 12 and October 13 running evidence in `labs/rebuilt-athlete/VELOCITY-AUTOMATICITY-20261013.md` and refreshed Study 002 with the athlete's own sequence: October 12 faster work became breathing- and attention-heavy, so the remaining work was shortened; October 13 began as an intended easy run, but the legs settled near 7:00/mi without a pace plan and the outing became 3 x 1 mile in 7:05, 6:40 and 6:48 with 2:30 recovery.
- Preserve the owner's clarification that the 6:40 second mile was probably excitement and the 6:48 third mile was deliberately relaxed to stay comfortable and finish the third mile. The current working interpretation is return of automaticity at faster velocity, not proof that 6:40/mi is easy, continuous or race-ready.
- Owner then approved a bounded three-week test. The live FORM Athlete System block now extends through November 8. Week 03 records the October 12–13 entry exposures and an 8-mile easy Saturday. Weeks 04–06 progress Monday from 4 x 4 minutes to 3 x 6 to 2 x 10, keep Tuesday fixed at 3 x 1 mile with 2:30 easy recovery, and progress Saturday easy distance 8 / 9 / 10 miles. Quicker work is RPE 4–5 with no pace or heart-rate target. 5:40/mi is a direction, not an assigned split.
- October 12 and 13 are linked in the canonical athlete record as `coach_import` completions. That preserves the actual Monday deviation and Tuesday splits without pretending the phone created a native FORM receipt after the fact. Future app filings continue through the native receipt upload path.
- Competing explanations remain live: October 13 was cooler, shorter and broken by recovery. The 24–48-hour lower-limb response after the October 12–13 faster exposures is still pending.
- Applied backend migration: `20261013134500_brice_velocity_automaticity_block.sql`. Read-back confirms active block Week 03 of 06, twelve published sessions across Weeks 03–06, plan authority true, and the two linked coach-import completions. The web plan JSON and current-week page now project that authority. Native installed-build readback and Netlify publication remain separate checks.

## October 11 · Rebuilt Human social observation

- Added a dated reflection to the existing [Rebuilt Human companion](../studies/REBUILT-HUMAN-BRIDGE-SEASON-20261008.md#october-11--what-feels-rewarding-socially), preserving the October 8 and 9 entries. Source: Brice's October 11 conversation. Descriptions of other people remain general.
- Novelty remains a possible explanation alongside shared activity, curiosity, setting and energy. FORM House is recorded as an environment Brice wants to participate in, with daily venue management outside that personal aspiration. No social score or quota is introduced.
- Validation: the study was read back and matched the reviewed text exactly at source commit `dd02de60313404d705be440e18fe174939604161`. This is a repository observation update; no website or app deployment is part of this change. Further observations belong in the same dated record.

## October 11 · Adrian progress photo and athlete feedback

- Added the original supplied front-flexed photograph and a dated check-in to Study 001, its reference gallery and timeline. Source: `docs/studies/ADRIAN-PROGRESS-20261011.json`.
- October 11 is the filing date; exact capture/message dates are unverified. Adrian reports strength, comfort, enjoyment of lower-body days and increased confidence. No measured muscle-gain claim or prescription change.
- The private message screenshot is not published. Prior evidence and the October 5 read are preserved.
- Validation: embedded study data and JavaScript syntax pass; prior evidence, measurements and prescriptions are preserved; diff whitespace check passes. Browser rendering is unverified because Chromium is unavailable. Brice explicitly approved publishing the photo and summarized feedback on October 11. Publication is in progress; no native synchronization is claimed.

## October 8 · Brice: muscle development and half-marathon comeback

Authority: [Rebuilt Athlete body-goal record](../studies/REBUILT-ATHLETE-BODY-GOAL-20260923.md). Brice now prefers about 185 lb within 180–185 lb, with 187 lb acceptable. This phase explicitly develops an impressively muscular physique and gradually works toward comfortable 6:00/mi half-marathon race pace, with a race around 1:20 whenever ready. Later road, HYROX and ultra ambitions remain secondary.

- [x] Current study copy, body metric, BODY card, search/share descriptions and `study-002-long-horizon` structured goals agree with the October 8 owner direction. The note clearly marks the previous 182 lb preference as historical.
- [x] Goal-only scope: the canonical October 5–11 31-mile hold week, assigned paces, Forge programming, measured values, historical filings and embedded images are preserved.
- [x] Prepared source verification: all embedded JSON parses; executable scripts, style blocks, archive records and the September opening baseline remain unchanged. Current visible and structured goals match. Pace arithmetic uses the official half-marathon distance.
- [ ] Release: review the PR's hosted checks and publish with the next authorized website release. The local execution environment is unavailable, so no local build, browser, physical-device or new app synchronization result is claimed. The PR carries the exact source commit and hosted-check receipts.

## October 8 · Tinius strength companion

Owner request: give Tinius a phone-first link to his approved strength sessions while the app access issue is being fixed. Source and connection details: [Tinius Study 004](../studies/TINIUS-DURABLE-FRAME-20261005.md#october-8--strength-sessions-on-the-web).

- [x] Replace the older outline at `/plans/tinius-durable-frame-phase-01/` with the approved six-week native `tinius_durable_frame_phase01_v1` projection. All 120 exercise instances and 330 set prescriptions match the approved source. The added Frame A rear-delt work, Frame B shrugs, 8–15 chest range and exact lighter-week set counts are preserved.
- [x] Add week selection, three session views, exact-session share links, readable sets/reps/rest, per-exercise effort instructions and no-JavaScript access. Apply current bone/ink house type and single rules. Link the companion and `/labs/the-durable-frame/` both ways; keep the companion noindex and outside public discovery lists.
- [x] Preserve Thursday's recovery restriction, Week 3's conditional extra sets and Week 6's conditional return to Week 4. No workout filing, inferred current week, new database assignment or native access change is introduced.
- [x] Independent source/HTML parity, deterministic generation, JavaScript syntax and the full configured Netlify build pass. Existing house checks report zero errors and nine pre-existing warnings. Unrelated build-generated source changes were excluded from this patch.
- [x] Local Chromium acceptance covers 375, 390, 430, 768 and 1440px, all week/session views, larger text, keyboard/touch, direct links/history, three share paths and no-JavaScript content. Phone and desktop screenshots were visually reviewed. The scoped PR workflow repeats Chromium and adds WebKit at 390px; its artifacts identify the exact tested commit.

Release receipt: the associated pull request records the reviewed source head, hosted check results, merge and actual Netlify publication. This source entry is not a claim about Tinius's installed app or a physical iPhone check. The remaining app access/integration work stays in its existing stream.

## October 8 · Simon plan clarity and pace display

Current authority: [Study 003 protocol](../studies/SIMON-STUDY-003.md). R5 is a plain-language revision of the R4 prescription. The live approved publication reads `SIMON-V5`; the assignment, calendar, workout amounts, recoveries and marks are unchanged. The block summary explains Tuesday's main intervals, Thursday's shorter faster work when recovered, Saturday's easy long run and easy running between workouts. Current and future workout titles are literal; the recovery condition remains beside the workout.

- [x] Canonical R5 summary and 24 appended current-week/future session copy versions are live. Previous session versions and completion records are preserved. The study's private screenshot intake is recorded in the athlete system, outside the public projection.
- [x] Both authorized plan feeds return component pace numbers and correctly unit-labeled legacy clocks. Applied migration: `20261008075900_coaching_feed_typed_pace_seconds_and_display_units.sql`. Tuesday weeks 2–3: 3:49–3:52/km; Thursday weeks 2–3: 3:33–3:38/km; week 4 Tuesday: 3:50–3:53/km; easy running: 4:55/km or slower.
- [x] The approved study publication and assigned R5 pass the existing public/private parity check. Weekly planned totals remain 63 / 64 / 66 / 57 / 48 km. Earlier R2 snapshots are historical.
- [x] Web release: [PR #259](https://github.com/Breechay/speedandform/pull/259), reviewed head `06de104ace3f85e0ba16e0e1feb8298baeb98b3d`, merged as `026e9e84dfdcecb322e1c5affd467b1f497d7e0f`. All five PR checks passed. Simon workflow `37749999140` covers six-width Chromium, French WebKit at 390px, units, manual refresh, saved-plan retention and the public-access contract. The generated study HTML is SHA256 `1493ac76ddd9aefc5166f2c11e4bc1c91b74a9874366490421badee97b9adcfe`.
- [x] Production: Netlify `6ac7550f6861700008522aa1` published that exact merged commit on October 8 at `08:32:35.276Z`. The live study shows the plain block description, recovery alternatives and **Refresh plan**. Kilometer refresh returns **Plan up to date · version 5** with the approved Tuesday, Thursday, lighter-week and easy paces. The full configured Netlify build also passes in an isolated export; all four Simon runtime files stay byte-identical through that build.
- [x] Follow-up summary refresh guard: French copy is paired with the exact English source it translates. A changed canonical summary uses the fresh English with a French language label until a matching translation exists. Current R5 copy is unchanged. Both-language refresh, later failed refresh, language switching and repeat builds pass; the follow-up PR records its hosted CI and publication receipts. Its generated HTML is SHA256 `beb8766e54640bc697e18fb369b3f7a97df6ead7de794e163c693fd8009d2ad4`.
- [x] The separate push-only Discovery check has an existing manifest/catalog mismatch (`58 !== 86`). The same test fails identically in clean pre-Simon `c71b65f0` and merged `026e9e84`; their discovery inputs are unchanged. This is not a Simon regression and is not counted as a passing check. Local full-build verification used Node 24; hosted CI declares Node 20.
- [x] Native source is integrated through [FORM-iOS PR #51](https://github.com/Breechay/FORM-iOS/pull/51), merge `34641f4d75afb9dfbaa3bd83706a6f3c46973423` on `claude/release-43-integration`: numeric pace conversion, visible **Refresh plan** for the athlete being viewed, immediate removal of unverified old pace text, exact-version repair for an unfiled saved session, preserved filed history, plain cached labels and **End of block** when the target race is outside this block. This merge is development integration, not installation or distribution.
- [x] Native build and focused regression checks: [workflow `37751818405`](https://github.com/Breechay/FORM-iOS/actions/runs/37751818405) passed on `ccf1bdd183b4d010fd62112c372b199e9e3f44f6` with **219 tests, zero failures**, including all 11 exact-version historical-pace tests. The 23 uploaded file blobs match the reviewed final manifest. Two compilation corrections preserve the intended behavior: optional fixture pace parsing and extraction of the Week construction from an oversized SwiftUI expression.
- [ ] Installation and physical-iPhone acceptance remain separate. The latest October 7 [release handoff](https://github.com/Breechay/FORM-iOS/blob/18faad6e08d4ece304ecd9b2387c316cb2367f4b/docs/next/RESTART_PROMPT.md) requires an approved in-place Xcode install over the existing app, then phone acceptance before archive/upload/App Review; it explicitly excludes TestFlight. Focused Simon tests do not establish a signed archive or broader Release 43 readiness.

## October 6 · Standalone Run Development, remaining plans and public previews

The complete source and validation record is in [the half-marathon checklist](HALF-MARATHON-LIBRARY-20261006.md), under the collection continuation. Run Development keeps homepage intake; six/eight/sixteen-week resources and faster-half guide are complete; 80 public previews follow the current house. Google site-event receipt and the exact GA stream match are confirmed; new resource and accepted-inquiry receipt remain separate. No new ad launch or spend. Source is ready for coordinated publication; physical-phone/Safari review remains open.

## October 7 · Reading room pass after the lesson rebuild

- Owner asked for a house pass after PR #251. Record: [Brand authority](../BRAND.md), “October 7 · Reading room pass”.
- [x] House edges and mono header across lessons, routines, guides, the Library index and Search; one-row phone header; empty move-media slots hidden until real media exists; two copy words.
- [x] `tests/running-library.cjs`, `tests/cream-reading.cjs`, `tests/half-marathon-library.cjs`, `tests/sf-bend.cjs` and `tests/brand-kit.cjs` pass. Chromium renders of a lesson, a routine, Search, the Library index and an older guide reviewed at 390 and 1440. `tests/running-library-browser.py` not run here.
- [ ] Owner review. Safari and a physical phone not checked. Not pushed, not merged, not deployed.
- [ ] First Shelf: waiting on the owner's list of links he sends.

## October 6 · Running lessons and movement family

- Owner asked for plain, memorable older articles and visually useful routines, then supplied the Lesson / Routine / Shelf format and paper-room rules. Authority: [Brand](../BRAND.md), “Library formats”. Source and acceptance: [running-library audit](../audits/RUNNING-LIBRARY-20261006.md).
- Eighteen articles are rebuilt: nine connected running basics, five movement lessons and four numbered routines. All eleven Strength & movement destinations share the same path; Ghost's six-week assignments are retained. Direct section/move links, real-media slots and print behavior are included.
- Search and Library use one curated catalog of eighty-six public pages, preserve newer Field Notes/plans, distinguish page formats, and find natural questions such as threshold, tight hips and Achilles. Static browsing works without JavaScript.
- The full Netlify build and focused source/search/public-preview checks pass. Browser acceptance is tracked by the Running library PR workflow; production and physical-device/Safari readback are separate checks. Claude's voice/phone review follows the PR.
- External-video shelf: use the owner's actual forwarded links and sending context when supplied. Prioritize the older pain-map and Ghost-week evidence review next.

# FORM: current state and next actions

> October 6 release reconciliation: PR #231 (brand page), #232 (doors/Library), #234 (one-house headers/footers) and #233 (agent brand guidance) are merged. Latest reviewed main: `49cc328`. Older unchecked “not pushed/not merged” lines below are historical build notes, superseded for those four PRs. Production, Safari and physical-device checks remain separate. PR #227 is the remaining SEO/share/measurement release.

## October 6 · Native athlete sign-in joins the same account room

- The native FORM app already authenticates coached athletes against the FORM Athlete System, but its dedicated `coaching-email-signin` sender and scanner-safe `/auth/app-signin/` handoff still carried the retired dark/lime FORM treatment.
- [x] Canonical Edge source added to the repo with the Speed & Form sender, SF emblem, bone/ink paper-room email, useful preheader, plain-text alternative and support reply path. Admission remains non-enumerating; the one-time provider URL still lives only in the handoff fragment until an explicit Continue tap.
- [x] `/auth/app-signin/` now matches the cream auth room: SF emblem alone, house type, square ink action, short literal copy. The URL validation and explicit-click scanner defense are unchanged.
- [x] FORM email-handoff regression now covers the native sender source and the app handoff room.
- [ ] Edge-function publication is separate from the Netlify page deploy. After publication, request one real native athlete email, inspect Gmail/Apple Mail, tap exactly once, confirm `form://coaching-auth` returns the same athlete, and record the function version before closing.

## October 6 · Private auth email house audit

- Owner rejected the live Gmail render that still showed FORM as the sender, a serif FORM wordmark, green action, centered card and "Your record is one tap away / Open my record" copy. Record: [Brand authority](../BRAND.md), “October 6 · Private auth and email as a paper room”.
- [x] Canonical auth/account/security templates now use the SF emblem alone, bone/ink/quiet palette, left-aligned paper-room hierarchy, one square ink action, useful inbox preheaders and literal account copy. The full template family is covered, not only the magic-link message.
- [x] Email standard, auth template README and Supabase config now agree on Speed & Form sender/subjects. Target sender while the verified sending subdomain is active: `Speed & Form <access@send.speedandform.com>`; support: `support@speedandform.com`.
- [x] Magic-link and confirmation actions use token-hash verification at the Speed & Form callback so opening an email in Gmail or another browser does not depend on a browser-local PKCE verifier. Recovery and email-change actions use the same direct pattern.
- [x] Auth-email regression tests lock the house palette/mark, retire the green/FORM/card treatment and check the cross-browser link contract.
- [ ] Hosted Supabase still must receive the canonical subjects, sender identity and HTML. Repository files alone do not change the email actually sent. After hosted update, send one fresh Gmail/Apple Mail message, inspect phone/dark mode and open the real link exactly once before calling this closed.

## October 6 · Operating Console joins the house

- Owner asked for the sign-in page and the entire private `/coach/ops/` workspace to use the October 6 house system, explicitly choosing cream. Record: [Brand authority](../BRAND.md), “October 6 · Operating Console as a paper room”.
- [x] Visual migration only: bone/ink/quiet palette, ink SF emblem alone, local Inter Tight + JetBrains Mono, 450 display weight, square controls, ruled sections, monochrome status treatment and card-free Runway/area layouts. No bend, lit text, cloth, photography or lime.
- [x] Authentication, private-data loading, operating records, prioritization, Runway behavior and write paths are unchanged.
- [ ] Run the existing operating-console test and syntax checks on the PR, then review the sign-in gate plus Today, Runway, All areas, Waiting and Sources at phone/tablet/desktop widths. Safari, 200% zoom and physical-device review remain separate.
- [ ] Production is unchanged. Merge and publication require an explicit release step after review.

## October 6 · Half-marathon Library distribution pass

- The first group is live: PR #226, merge `6952a1c48751caebd66fdb2ec3ce9be53cc3fb04`, Netlify production `6ac54c5e25b74d0008f25716`, October 6 at 19:30:52 UTC. The three resource routes, sans-serif type, kilometer switching and calculator were checked in the live browser.
- Brice reconfirmed October 9 as the full-system readiness target. [The existing checklist](HALF-MARATHON-LIBRARY-20261006.md) remains the owner of all plans, five passes, SEO/share acceptance and ad-readiness gates.
- Current pass: four dedicated share cards, complete resource metadata and resource-only analytics. Production GA receipt remains a separate gate; no ad spend has started. Physical-phone/Safari review is a follow-up accepted by the owner.
- Prepare the first free-plan ad package while finishing the remaining plans. A test can start earlier after its destination, measurement and explicit spending scope are ready.

## October 6 · Brand continuity for future agents

- Owner reaffirmed the new homepage/brand direction. Root instructions, Agent Orientation, Brand authority and typography now identify the current black/bone/ink, lighter-display and plain coaching voice rules, with paper-room scope and draft decisions explicit. Documentation only; no schedule, pace math, page copy or visual code changes in this follow-up.
- Repository evidence: brand-page PR #231 merged as `0fde9ad`; doors/Library merged in PR #232 as `6184fc9`. Do not reapply the uploaded patch. SEO/share/measurement PR #227 remains a separate release; preserve both documentation records when merging.
- Verification: source references and documentation diff reviewed. No new production, print, Safari, physical-phone or analytics-receipt claim. Next: land this guidance with the coordinated release and verify the combined destinations before the October 9 ad-readiness review.

## October 6 · One house: header link, footer line, FORM House

- Owner said go on the three open calls. Record: [Brand authority](../BRAND.md), “October 6 · One house”.
- [x] Contact link boxed in the header of Analysis, Strength and Plans; FORM House header points to its own contact. Home footer line on Contact, Analysis, Strength, Plans and Thursday, each keeping its own adjacent links. FORM House headline in sentence case. Analysis form heading changed to “Ask one clear question.”
- [x] `tests/public-finish-browser.cjs`, `tests/conversation-journey-browser.cjs` and `tests/brand-kit.cjs` pass in Chromium. Headers and footers reviewed at 390 and 1440.
- [ ] Owner review. Safari and a physical phone not checked. Not pushed, not merged, not deployed.
- [ ] Continue the walk through the site in the order listed in the brand record.

## October 6 · Half-marathon Library on house rules

- Owner asked for the same audit on the three live half-marathon pages. Record: [Brand authority](../BRAND.md), “October 6 · The Library on house rules”. This is the visual-finish half of the design pass for the first group and does not change the build sprint below.
- [x] `css/half-marathon-library.css` only: house edges, 450 display weight, mono labels, ruled starting-point column, home-style facts, ink bars, one rule per table row.
- [x] `tests/half-marathon-library.cjs`, `tests/cream-reading.cjs` and `tests/pace-math.cjs` pass. Chromium renders of the three pages reviewed at 390, 768 and 1440.
- [ ] Owner review. Print output, Safari and a physical phone not checked after this change. Not pushed, not merged, not deployed.
- [ ] Copy calls recorded for the coaching read: outing or run, 13.1 instead of 13.1094, shorter cautions.
- [ ] Decide whether the rest of the Library takes the same display weight.

## October 6 · Doors off the homepage

- Owner asked for an audit of the doors reachable from the homepage, starting with Contact. Record: [Brand authority](../BRAND.md), “October 6 · Doors off the homepage”.
- [x] Contact, Analysis, Strength and Plans: header sits bare on the page, edges aligned to the copy and the form, lit headline, no redundant jump link on desktop. CSS only, at the end of `css/commercial-journey.css`.
- [x] Contact: track frame on desktop and Brice alone on phones; email and Instagram together; one line to `/brand/` for press and partners.
- [x] `tests/public-finish-browser.cjs` and `tests/conversation-journey-browser.cjs` pass in Chromium. `tests/commercial-browser.cjs` fails at line 41 the same way on `main` without this change. Renders reviewed at 390, 1024 and 1440.
- [ ] Owner review. Safari and a physical phone not checked. Not pushed, not merged, not deployed. Depends on the brand page being merged first, because Contact links to `/brand/`.
- [ ] Open decisions: one footer for house doors, FORM House capitals, what the header's right link always is.

## October 6 · Brand page and media kit

- Owner asked for a public brand page, close to the homepage, that carries the guidelines and every download for partners, marketers and media. Record: [Brand authority](../BRAND.md), “October 6 · The brand page and kit”.
- [x] `/brand/` built from the homepage stylesheets plus `css/brand.css`: opening, three doors, the bend with its measurements, seven questions, mark, color, type, light, photography, voice, film and social, the bend in use, files.
- [x] Kit under `/assets/brand/kit/`: emblem and bend (SVG, PNG), cloth avatar, tokens, four editable templates with previews, guidelines PDF (13 pages), zip.
- [x] `tests/brand-kit.cjs`, `tests/sf-bend.cjs`, `tests/public-study-preview.cjs`, the Netlify build chain and `tests/public-finish-browser.cjs` in Chromium pass on the branch. Chromium renders of the page reviewed at 390 and 1440; the PDF reviewed page by page.
- [ ] Owner review and copy edit. Safari and a physical phone not checked. Not pushed, not merged, not deployed.
- [ ] Decide whether the homepage footer links to it and whether it joins the sitemap.

## October 6 · Lit, not printed

- Owner asked for the feel of his Instagram avatar on the homepage and in future content. Rules and measurements are in [Brand authority](../BRAND.md) under “October 6 · Lit, not printed”.
- [x] Hero headline and header emblem fall off in light instead of sitting at flat full strength. CSS only, in `css/home-commercial.css`. No copy, layout or asset change.
- [x] Merged to `main` as `c03ac67` through PR #229, with the cloth plate and the larger bend. Publication and the live page were not read back in this pass; record them when checked.
- [x] Closing cloth plate above the footer line, built from the owner's larger rendering (`/assets/home/20261006/sf-cloth.webp`). Recorded as a rendering of a garment, to be replaced by a photograph of the real piece.
- [x] Owner revision of the bend from his Photoshop mock: lanes 1.65 times larger on desktop and about 1.5 times on phones, 2px lines, lanes 30%, marks 80%. Phone facts stack in one column so the lanes rise on the right without crossing type. From 1440 the start line sits on the distance column.
- [x] Checks on the branch: `tests/sf-bend.cjs`, `tests/public-study-preview.cjs`, the Netlify build chain and `tests/public-finish-browser.cjs` in Chromium. Renders reviewed at 375, 390, 430, 768, 1024, 1280, 1440 and 1920.

## October 6 · The bend: homepage lower folds and house signature

- Owner approved the direction from a canvas review and asked for it stronger and written down. The reasoning, rules and measurements are in [Brand authority](../BRAND.md) under “October 6 · The bend”.
- [x] `scripts/sf-bend.cjs` draws the first bend of a 400 m track to true proportion and writes `/assets/brand/the-bend.svg`. The homepage practice fold receives it through `scripts/public-study-preview.cjs`.
- [x] From the practice is one column with the facts in a row; Also is an index of three rows with the price on the right. Phone keeps its stacked layout. The phone headline now fits on two lines at 375 to 430.
- [x] The bend arrives once through the existing `sf-motion` layer. Without script or with reduced motion it is simply present.
- [x] Checks on the branch: `tests/sf-bend.cjs`, `tests/public-study-preview.cjs`, the Netlify build chain and `tests/public-finish-browser.cjs` in Chromium all pass. Chromium renders reviewed at 375, 390, 430, 768, 1024, 1280, 1440 and 1920.
- [x] Whole-page audit against the same rules, second commit on the branch: entry columns lose their vertical rules, the footer links sit flush right on desktop and close on two lines on phones, the hero label stays on one line on phones, and from 1280 the Begin form starts on the same vertical line as the bend's start line. No copy, offer, price or schedule change.
- [ ] Owner review of the real page. Safari, a physical phone and 200% zoom on this fold are not checked.
- [x] Merged to `main` as `200899a` through PR #228. The release agent reported the Chromium, WebKit, closure and contract checks passing on the PR. A production read of the homepage on October 6 returns the new Also markup, so the bend release is live. Physical-phone review is still open.
- Next: story frame and study cover from the standalone asset, after the homepage use is live and reviewed.

## October 6 · Half-marathon Library build sprint

- Current owner instruction authorizes the connected half-marathon resource build and replaces the Library serif direction with sans serif.
- [The single release checklist](HALF-MARATHON-LIBRARY-20261006.md) sequences the twelve-week plan, readiness guide and pace chart first; the complete six-week resource next; reviewed sixteen-/eight-week paths and faster-half guidance follow without exposing unfinished plans.
- Five passes: structure, content, design, verification, release/learning. October 6 establishes the working structure; October 7–8 are focused build targets; October 9 is the launch-readiness review. Complete groups may release earlier after their checks.
- The three core resources are implemented; local Inter Tight replaces serif across all 75 reading pages. Schedule, pace math, scoped discovery, six-width Chromium, no-JavaScript, enlarged-text and synthetic purchase/attribution/outbox checks pass; three-page print output was reviewed. Bounded polish and keyboard checks are complete. [Draft PR #226](https://github.com/Breechay/speedandform/pull/226), source commit `d865d97a31d086bec5bf748aa1f44a13d102ce27`, also passes the existing GitHub closure and Chromium/WebKit regression checks. See the linked checklist for scope and historical-suite caveats.
- Core candidate is ready for owner review, not shipped. Production and analytics collector receipt remain unverified; no ads were launched. Six-week/faster-half candidates are review-only outside the deployable root; eight-/sixteen-week versions remain in the authoring backlog. Console owns private next actions.
- Next: review the first working group for hierarchy and flow, then record exact publication and live behavior when released. Preserve existing paid-plan access and athlete assignments.

## October 6 · External-review correction

- The automatic W7 3 × 12 threshold replacement is withdrawn, not defended as a diagnosed physiological need. The preceding reusable publication is restored; athlete assignments are not migrated.
- José October 8 is versioned easy recovery. Other athletes retain their own current coach gates; private restrictions are not published here. Historical work, bands and signature language are preserved.
- Study interpretation, dated source, calendar and public preview reviewed together. October 13 decision rules are written before its result; wider fortnight dose changes remain for explicit coach approval.
- Source checks and actual deploy state belong in this correction's PR receipt. Physical-device confirmation remains separate.

## October 6 · Race Pace Durability cost lane

- [x] W7 Thursday revised from VO₂ 5 × 3 to controlled threshold 3 × 12 min with 2:00 easy recovery.
- [x] Tuesday race-pace progression stays unchanged. Floats remain recovery while moving and are not assigned a faster pace merely to make them harder.
- [x] W8 keeps 2 × 15 min threshold. The sequence now adds controlled duration in W7, then removes one reset in W8.
- [x] Canonical rationale: when race pace remains mechanically organized but internal cost rises sharply, Thursday develops the sustainable ceiling rather than adding another specific or VO₂ exposure.
- [ ] Publish the new plan version and explicitly revise Hope/José's October 8 athlete sessions after merge/readback.


## October 6 · Speed That Endures W7 and coaching mindset signature

- [x] José's scheduled Tuesday W7 support session filed from supplied Garmin and athlete-message evidence: 4 × 2 mi in 13:24.4 / 13:27.0 / 13:26.4 / 13:24.5 with 2:00 floats; eight work miles in 53:42.3, about 6:43/mi.
- [x] Study keeps broken exposure distinct from continuous ownership. Six continuous miles remains the latest completed continuous rung; eight continuous miles remains scheduled for October 20.
- [x] Athlete report preserves the high cost: 10/10, near-stop after rep two, heavy reengagement and late within-rep acceleration. Reported 56-mile prior week and humidity are context, not independently verified causal explanations.
- [x] Brice's recurring cue **Stop negotiating with yourself.** is now part of the Run Development manifesto, athlete-language guidance and Method page. The original field wording is preserved in the dated source record. José's statement that he still thinks about the cue is recorded as carryover evidence.
- [x] Owner explicitly approved public publication of this curated José update and coaching-message material on October 6. No pace-band or future prescription change.
- [ ] Merge/release receipt and production readback belong to the publication PR; source completion alone is not a live claim.


## October 5 · Rebuilt Athlete long-term direction

- [x] Owner goals recorded in Study 002: scenic 100 miles around late 2028; HYROX Elite 15 ambition; sub-1:20 half; sub-17 5K; interpreted marathon in the 2:40s, working center 2:45.
- [x] Study narrative, structured goals and owning decision note updated together. Existing 31-mile hold week remains the current prescription; long-term goals assign no new sessions or pace bands.
- [x] Embedded JSON, inline JavaScript, unique IDs and embedded-asset preservation checked locally. No historical filing rewritten.
- [ ] Production and desktop/phone visual verification. Local browser executable unavailable; source acceptance is not device acceptance.
- Owner follow-up: prioritize repeatable weekly mileage and durability through about December 2026 or until sturdy/confident. First hold about 31 miles; future increases follow response. No year-end mileage quota or automatic January intensity switch.
- Initial horizon update published: commit `12609c741c55ea93cc09b57c06601f184fbdb0fb`, ready production deploy `6ac38c30f9b03a00084d3680`, October 5 at 11:38:38 UTC. Mileage-first follow-up publication remains to verify.
- Next: absorb the hold week, then author from repeatability. Race selection and elite qualification timing wait for evidence.


## October 4 · FORM House / Morning blueprint refinement

- [x] Mobile Marcus framing refined in both page heroes; Chromium/WebKit `37233161692` and ecosystem `37233161680` passed for `d11582f5ee732bdb741d3aa7c9f482ed75deb515`. New phone captures reviewed and review pack refreshed. PR #214 is now merged and published; further concept development waits for the property response.

- [x] Multi-agent recommendations reconciled against owning sources; unsupported rates, staffing ratios, routes and public promises rejected.
- [x] [One experience blueprint](../partnerships/FORM_HOUSE_EXPERIENCE_BLUEPRINT_2026-10.md) supplies the guest journey, responsibilities/backups, run sheet and 10/12/15-runner economics. Pilot checklist remains the readiness gate; return-table brief owns food.
- [x] House source rebuilt with naked photographic opening, concrete care, practice authority and wider ambition; Morning source clarifies breakfast on return, 10–15 planning range and meal choice.
- [x] Full build, protected reading/study parity and whitespace passed; Chromium/WebKit `37232342099` and ecosystem `37232342070` passed for `2ecdae7db24c557d791056aa60c3128edea2f2d9`. Desktop/phone captures reviewed. [Receipt](../audits/FORM-HOUSE-EXPERIENCE-BLUEPRINT-20261004.md), PR #214. Owner authorized publication. PR #214 merged as `2c13afa4787a53b3e9e8fd201d0d0720310575d4`; final-head Chromium/WebKit `37233440000` and ecosystem `37233440078` passed. Exact merged archive published in ready Netlify deploy `6ac2bd06e7c936e5d02656ba`, October 4 at `20:54:48Z`. Both live pages, loaded photographs, naked headers, native disclosure and hosting inquiry destination verified; no form submitted.
- [ ] Named host, real quotes, recipe review/service test, real Arrival / Return photography and physical-phone check.
- Owner steering: the page refinements are live; the owner sent the property email. Hold further FORM House building for the warm property response. The blueprint remains an operating proposal, and no event is announced.
- Overlap: PR #209 is closed; its shareable-brief intent is carried by current native disclosures.


## October 4 · FORM Morning editorial finish

Owner requested a naked header/hero like the homepage and a fold-by-fold copy
and finish pass. [The scoped audit](../audits/FORM-MORNING-EDITORIAL-FINISH-20261004.md)
records each fold's job and corrections. The proposed experience is retained;
hero/header placement, reading flow and host invitation are refined.
Owner then specified recovery food. [The return-table brief](../partnerships/FORM_MORNING_RETURN_TABLE_2026-10.md)
develops the menu and service; a visible proposed breakfast fold now carries it.

- [x] Source reading, study parity and whitespace checks.
- [x] Full static build; Chromium/WebKit `37226879820` and ecosystem closure `37226879857` passed for `4e2c8f5993f9ad2a00d323555509c5d95b9e3e9d`. Desktop/phone full-page captures reviewed; enlarged text and responsive acceptance passed.
- [x] PR #211 merged as `b9eac4f73ca639608a6dcaddd0b29eb3f5aa2cdb`, unchanged tested tree `1a0444bf59b4e54113e9a819ab2698d489e12565`. Clean merged source archive published in Netlify `6ac2a4700072361aee3b6830`. Live browser confirmed naked header, menu, towel-off return, optional showers, native disclosure behavior and the hosting inquiry destination; no form submitted.
- [ ] Real Arrival / Return photographs and physical-phone review.

## October 4 · FORM morning experience development

Owner requested both a stronger page and a better-developed concept. The owning
[FORM House vision](../partnerships/FORM_HOUSE_VISION_2026-10.md) records the proposed
two-departure/shared-breakfast experience, breakfast-only guests, hospitality
inclusions and host responsibilities. The public morning page presents that
proposal with a photographic opening and native disclosures. No date, property,
access, price or recurring program is confirmed.

Owner progression ruling: the existing FORM athlete long run remains free. FORM
House should first give the current athletic team a home around the practice,
with a host-funded/property-supported morning the first commercial structure to
explore. Plan internally around 12 runners and check delivery at 10 and 15;
breakfast guests and staff are separate headcounts. Only after that home model
works should a distinct public experience (for example a hosted 10K boardwalk
morning with reservation/ticketing) be tested. That future experience is a
separate product, not paid access to the team long run. Experienced FORM athletes
may later guide newcomers when staffing, compensation and responsibility are
explicit.

- [x] Source and full static build checked; no changes to coaching or athlete data.
- [x] Chromium/WebKit release workflow `37225106823` and ecosystem closure passed for `8d4538174171126e54c49df9ee17354000ac6d89`. Responsive routes, 200% text, concept status and inquiry destination passed. Screenshot review corrected the mobile host-heading line breaks.
- [x] PR #210 merged as `09917e1d98918ce85ea71910f72e693e3e62280e`, tree `a1ea6f3cd1c2f89fc67a8e7770e547dee9620758`. Clean source archive published in Netlify `6ac29e1a7192d4860e3d0df5` on October 4. Actual production browser verified the photograph/new concept, pointer expansion and keyboard collapse of host details, and the hosting inquiry destination. No form was submitted.
- Release note: the first upload was rejected during repository preparation because it included a worktree pointer. Exporting the exact merged Git tree resolved packaging; the failed upload never replaced production.
- [ ] Physical-phone review; real Arrival / Return photography.
- Next: walk through access, towel-off return, optional showers, food, staffing and costs with a named host.

## October 4 — Public finish against THE WELL / Continuum

Owner reopened the public finish for a full-fold refinement. [Audit and release receipt](../audits/PUBLIC-FINISH-20261004.md) records scope, resolved issues and remaining photography/device work.

- [x] Home, Thursday, FORM House and the inquiry doors refined within the current black/bone architecture.
- [x] Hidden reveal screens, compressed heading leading, unstable factual counter, weak service hierarchy, tiny footer and 200% upload/heading overflow corrected.
- [x] Current homepage evidence renderer connected to the approved public-study projection; source hash gate retained.
- [x] Chromium/WebKit workflow `37207975859` passed for `743d3bf754f5b512805fc2f33685863aadbf98e7`: 48 route/width views per engine, 16 full-page captures, enlarged text and intercepted inquiry behavior.
- [x] Merged source `27c00fd71d61cc037955295f0d326aff15a32eb8` published in Netlify `6ac265dee21c0f01049d8615`, ready October 4 at 10:42:51 AM New York. Actual live seven-route readback confirms the finish styles, stable six-mile evidence, visible folds and dark FORM House frame.
- [ ] Real FORM House Arrival / Return photography; physical-phone review.

### October 4 follow-up — lighter photograph and continuous first fold

- [x] Identified and removed the inherited duplicate hero gradient; corrected the unmatched inner-wrapper spacing selector. Real faces retain their original light, with shade localized behind desktop text and an exact black fade into the next section.
- [x] Kept the main copy and refined two supporting lines: assigned running → planned and adjusted running; 13.1 → half marathon.
- [x] Added 390×844, 1440×800 and 1920×1080 photograph/contrast captures to the existing Chromium/WebKit workflow. Both engines passed source/build, 48 responsive route/width views, 200% text and intercepted inquiry checks at `82a1c15d`; the final lighter kicker is included in the release candidate.
- [x] Final head `b64a067f` passed Chromium/WebKit `37211840028` and ecosystem closure `37211840023`. Six photograph probes passed rendered-background contrast (normal ≥4.857:1; large ≥3.184:1). PR #203 merged as `f632c9092fa6794e96d4740c2a47037e4cb757c8`; Netlify `6ac26c7a318f8f2b9cd34a3e` ready/published October 4 at 11:11:03 AM New York. Actual live readback confirms lighter photograph treatment, corrected spacing, continuous first-fold fade and both copy refinements. Physical-phone review remains open.

## October 1 - Adrian media attribution correction

Brice identified the first hard-coded nine-frame “Baseline running study” strip on Adrian's public study as a different athlete. It is removed from the Adrian page and must not be reused as Adrian evidence. The separate lower Running-control field strip (S.media.fieldFrames) is retained; Brice confirmed that lower strip is Adrian. Machine-readable correction: [ADRIAN-MEDIA-CORRECTION-20261001.json](../studies/ADRIAN-MEDIA-CORRECTION-20261001.json).

This is an evidence-integrity correction only. No strength, running, nutrition, measurement, athlete-system or Forge prescription changes.


## October 1 afternoon - Adrian intake strategy and training-day report

Source: [October 1 afternoon athlete report](../studies/ADRIAN-INTAKE-TRAINING-UPDATE-20261001-PM.json). Adrian reports a protein shake around 690 kcal after adding an egg and one tablespoon of olive oil, estimated by him at about 190 added kcal with no noticeable taste change. He later reports a roughly 1,600 kcal meal and describes a good workout day of one hour walking, one hour running and one hour of legs. These are athlete reports, not verified calorie totals or measured energy expenditure.

The study interpretation is adherence, not causation: Adrian is independently finding compact ways to make the existing intake target easier to reach. The ~3,400 kcal working target and October 4 logging endpoint remain unchanged. Full-day intake, run details, leg-session loads/reps and next-day response remain open. If the egg is consumed raw or undercooked, pasteurized egg or egg product is the safer choice; pasteurization status is unknown and raw unpasteurized egg use is not endorsed.

- [x] Source record, current read 09, prior read archive, nutrition summary, timeline and evidence queue updated together.
- [ ] Athlete ecosystem closure and production verification after promotion.
- [ ] Collect full-day intake and next-day recovery; keep repeat tape measurements from the morning update open.

No training/nutrition prescription, native assignment, private console, calendar or message write.



## October 1 - Outside-in audit, practical food support and current study evidence

- [x] Home, six commercial pages, community routes and plans entry reviewed for visitor goal, felt difficulty, credible help and next step. Coaching, Analysis, photography and AI introductions now begin with the visitor’s situation.
- [x] Strength includes practical food-log review, grocery/meal-prep guidance and adjustments; generic nutrition exclusion corrected. No athlete prescription or price changed.
- [x] Hope/José preview names its audience, compares April half results with September 29 six-mile training, and distinguishes training from race performance. Homepage/running example share an approved public projection. Study source changes stop the build until the projection is reviewed. Daily reminder check enabled for new conclusions/results.
- [x] Local copy, study parity, metadata, protected reading, six-width/200% text/inquiry checks and nine-route accessibility review passed.
- [x] Owner portrait/elbow and header emblem proportions reviewed at phone/desktop. Three independent reviews completed; inquiry routing, mobile study/strength sequencing, Plans shelf and Adrian public-study proof refined.
- [x] Owner-selected three-part hero and visitor-led Plans/Labs/study openings published. Expanded16-route accessibility/overflow check passed; study evidence and prescriptions unchanged. Chromium/WebKit `36916817991`, ecosystem `36916818101` and athlete truth `36916818427` passed for head `260d05b8b31dc6df7eb4f9238cd859e4bf4e70c6`. Merged source `b5bf35285f04c9500272272d37d1be7874dcb38e`, tree `c1559273f5f75c35b86e1e815f49f06bd33b4838`, Netlify `6abeb98bad5ae8300f9e0c63` ready3:50:49PMNewYork. Actual live home, six commercial pages, Plans and six Labs/study entry points verified. [Release receipt](../audits/OUTSIDE-IN-20261001.md). Physical-device review remains separate.

## October 1 - Owner correction: reader-first copy and Strava photograph

- [x] Rejected sky-heavy practice crop replaced with Brice’s Strava-selected IMG_8069, central bodies/stride preserved in a wide frame. Portfolio selection follows.
- [x] Practice now speaks to runner goals and explains the coaching relationship; running/strength headings lead with desired outcomes. Community section is a concrete Thursday invitation; abstract effort/recovery captions removed.
- [x] Desktop copy in two columns above the wide image; phones show the photo before detailed benefits. Six widths, 200% text, native disclosure/inquiry contracts and homepage Axe review passed locally.
- [x] Chromium/WebKit workflow `36911371275` and ecosystem closure `36911371452` passed. Source `24082acd914f5a21658eade9e23f3f2598a6bb5c`, tree `5af80e4c54dfb79f726d8ad04547dbafc11029c1`, published in Netlify `6abeaeea5c0cd52cc92b34fc`, ready October 1 at 19:05:30 UTC / 3:05 PM New York. Production homepage confirms reader-first copy, selected photo reference and clear Thursday invitation. Prices, private records and original Brice introduction remain.

## October 1 - Stronger public typography and real practice photographs

- [x] Owner approved the expressive study preview and wider public treatment, supplied four photo archives and confirmed athlete consent.
- [x] Home, six commercial routes and both community pages updated. Seven real source photographs selected; responsive WebP derivatives preserve original people and strip metadata. Forest opening and original Brice portrait remain.
- [x] Homepage now carries the public Hope/José historical study, oversized kite statement and effort/recovery photo sequence. Service pages use stronger heading scale; photography has an editorial four-image sequence.
- [x] Exact build, six widths, enlarged text, keyboard study disclosure, inquiry behavior and nine-route accessibility review passed. Final Chromium/WebKit workflow `36908361912` and ecosystem closure `36908361937` passed for source `1085143bb7387a296fdaa99904348f19ffd91163`.
- [x] Combined source `cbc5bf99b36064c4800f1936a96616c296a2d5ea` (tree `eb67bdeba244d87a91cd960411b99f8a47253d76`) published in Netlify `6abea9796f7c528b095d9c79`, ready October 1 at 18:42:14 UTC / 2:42 PM New York. Actual production browser verified home, six service routes and both community pages; new photo assets load. Physical-device review remains separate.

## October 1 - Solid opening, richer homepage exploration

- [x] Owner decision: remove the track texture and match the opening to the footer’s solid forest. Original portrait/top-left corner and copy remain.
- [x] Homepage source/metadata and exact build passed. Chromium at six widths and 200% text: no horizontal overflow.
- [x] Published and verified. Source `74217a29e4ebe6fc38f28ec5d90c6a52791b42a4`; exported tree `5e2c298beff2d412541e246f22b2c54d3392e286`. Netlify `6abe9fc1248dc69630b7f99f`; Chromium/WebKit release workflow `36903274103` passed. Actual production browser confirms opening and footer both `rgb(40,60,50)`, no background image, stylesheet `20261001-solid-opening`, original portrait and 160px top-left corner.
- [x] Separate expressive homepage preview built at `design/experiments/home-study-feature-20261001/` on the design branch: public Hope/José historical progression, large typography and an expandable coaching read. Six widths and enlarged study text passed no-overflow checks.
- [x] Brice approved the study/typography preview and requested the direction across recent public surfaces with his real photographs.

## October 1 - Final portrait corner and quieter track

- [x] Brice approved the enlarged top-left corner after rejecting the sweeping mask. Original photograph and crop remain; 160px desktop / 100px phone corner, other three square.
- [x] Keep the green texture; neutral charcoal overlays reduce the bright haze and saturation in the desktop opening. Phone keeps the stronger readable overlay.
- [x] Chromium render at 375/390/430/768/1024/1440px, reduced motion and 200% text: no horizontal overflow. Homepage source/metadata checks and exact Netlify build passed. Sampled opening text contrast minimum 5.75:1 phone / 9.10:1 desktop.
- [x] Published source `17e121fe205d2122edadd43c007f5518498862c6` (tree `126899c016359f9941598888485f844f8fa056c2`), Netlify `6abe9a7750bf79c5e3d9be07`, ready and published October 1 at 1:38 PM New York. Chromium/WebKit release workflow `36900200141` passed. Actual production browser inspection confirms `20261001-track-corner`, 160px / 0 / 0 / 0 corners, no mask, the neutral track gradients and original image, with no horizontal overflow. Source-archive deployment has no Netlify commit_ref; exported tree matches the merged source.

## October 1 - Forest-and-chalk public house

Owner authorized publication of the approved palette, emblem-only headers/footers and Brice’s original portrait crop. [Audit and release receipt](../audits/SURFACE-AUDIT-RESULTS.md) records scope, findings, screenshots and verification. Existing copy, offers, prices, schedule authority, private records and FORM product/study styling remain in their current roles.

- [x] Forest/chalk applied to home, contact and six services; original Brice image replaces the mismatched personal introduction; Marcus and Saul remain in the practice section. No rejected portrait backing or chamfer.
- [x] Brand authority, public build and share card aligned. Incorrect strength-photo identification, weak label contrast, contact radio focus and homepage 200% text overflow corrected.
- [x] Exact static build, ten source suites, Chromium responsive/inquiry checks, broader public-route render review and automated accessibility checks passed. See the audit for scope and limits.
- [x] Base refresh merged in PR #190 after Chromium/WebKit, ecosystem closure and RPD source-truth checks passed.
- [x] Owner’s pre-publication follow-up incorporated: supplied track background, fine kicker rule and a curved CSS left photo edge. The original portrait is not regenerated.
- [x] Combined release verified on production. Final source `8bbb3e43b78376b75dac5aa713def263b2b1034b`; Netlify `6abe6b9d354d73267b15133b`, published October 1 at 10:18 AM New York. Chromium/WebKit workflow `36874815875` passed; actual browser inspection confirms the supplied background, original curved portrait, emblem-only links and complete main landmark. See the audit receipt for route coverage and limits.
- [ ] Physical-phone review remains a separate follow-up.


## October 1 - Speed That Endures: recovery is part of the result

The public Week 6 read keeps the September 29 six-mile results intact and adds one interpretation the performance numbers did not carry by themselves: **recovery is part of the result.** Later-day and next-morning response now belong in the study read alongside pace and completion. Worry about losing fitness is treated as real athlete context; the coaching aim is continuity across the block, not protecting every planned mile.

- [x] Public study interpretation updated without changing the September 29 evidence, individual pace bands, Week 7 prescription, canonical athlete assignment or completed history.
- [x] No private hip detail, diagnosis, PT detail or new athlete quote published. The private coaching record remains the place for those specifics.
- [ ] Verify the October 1 source on production before calling this interpretation live; physical-phone review remains separate.


## October 1 - Adrian 160 lb report, strength progression and tape follow-up

Source: [October 1 weight and strength report](../studies/ADRIAN-WEIGHT-UPDATE-20261001.json). Adrian reports 160 lb and calls it “starting weight.” This is a new report, not a correction to the original 156 lb report or September 25 156.8 lb reading. Measurement conditions remain unconfirmed. A second supplied screenshot, described by Brice as from last week, records Adrian's surprise that his first two exercises were 5–10 lb heavier than last time after a repeat-plan instruction of +5 lb if possible. Exact exercise/load/repetition details are still missing, so this is strength-progression evidence without a causal nutrition, weight-gain or hypertrophy claim.

- [x] Dated source, body-evidence panel, current read 08, opening summary, nutrition summary, strength-progression evidence, timeline and collection queue updated together. Reading 07 and all prior evidence are preserved.
- [ ] Production verification after promotion. Source edits alone are not a live-site claim.
- [ ] Confirm the weight capture context; collect repeat waist, chest, relaxed arm/thigh and calf measurements against the unchanged September 24 checkpoint. File the strength exercise names, previous/current loads, reps and set quality if available.

No calorie/timing, running/strength prescription, native assignment, private console, calendar or message write. Existing ~3,400 kcal target, October 4 logging endpoint and 1–3 comparable morning weights per week remain.


## September 30 - Adrian intake and 400 m report

Source: [dated athlete-report record](../studies/ADRIAN-ATHLETE-UPDATE-20260930.json). The study now files easier self-reported intake across roughly five days, three to four larger meals, an estimated low day of 3,400–3,500 kcal and an uncertain high day near 5,000 kcal. No new weight is supplied. The existing ~3,400 kcal target and October 4 calibration endpoint are unchanged. A separate running entry files 12 × 400 m mostly in the 70s, last 69 seconds, against the athlete-reported ~82-second prescription. Exact session date, splits, average and recoveries remain unverified. The running coach still owns the run plan.

- [x] Source, current read, timeline, running evidence, nutrition summary and collection queue updated together.
- [x] September 27 current read archived; all earlier evidence and all training prescriptions preserved. The stale queue and body-evidence copy are aligned with the already-established 1–3 morning weights per week. The running list now distinguishes filing dates from session dates, uses a neutral session-record heading and wraps its split information on phones.
- [x] Source/history preservation, idempotency, JavaScript parsing and 12 Chromium/WebKit responsive views passed. Running split text is visible without clipping on the checked phone widths. Enlarged text was also checked; physical-phone review is not claimed.
- [ ] Production must be verified after promotion; the pull request carries the release receipt. A branch or a green test is not a live-site claim.
- [ ] Collect a comparable morning weight, dated intake logs, actual splits/recoveries and the next-day response.

Acceptance run: https://github.com/Breechay/speedandform/actions/runs/36796258289. Tested source commit: 3ab5e4329ff36b2cf9f59ea364f17e50c07cb6e5. No FORM/Forge assignment, supplement/timing guidance, calorie target, calendar or message is changed.


## October 2 - Pass 03 Shared Mornings + Archive

Public ecosystem Passes 01/02 are sufficiently built. Primary product attention moves to the real weekly loop: **Upcoming occurrence → RSVP → morning → host closeout → Archive → selected public proof**.

Canonical implementation contract: `docs/FORM_SHARED_MORNINGS_ARCHIVE_CONTRACT_V1.md`.

Rulings: Thursday and Saturday use one occurrence model; RSVP and attendance remain separate; host closeout is Here / Absent / Unknown with FIRST RUN and an optional witness line; closeout exposes one occurrence-keyed private Archive draft; Roll → Nine is private-by-default, reversible and capped at nine selected published photographs; cover crop and cream/dark are presentation state; publish is explicit; website/Instagram consume only an explicitly published package. No feed, member-created runs, broad DMs, leaderboard or auto-coaching in this pass.

Engineering order: occurrence parity → host closeout → Archive draft → Roll/Nine → public package. Before schema work, audit existing Collective/native models and add only the smallest additive structures; do not create parallel people/occurrence/media identity systems.


## October 1 UTC - Commercial handoff and Thursday alignment

Second-round review fixes are live: explicit free Miami assessment/remote selections and preserved intake context; community search language and canonical coaching links; one concise reason behind the Hope/José pace decision; Analysis compatibility with an existing coach/plan. The current homepage and prices remain. Thursday now reads dated gathering status from the existing public Collective projection, keeping workout publication separate and failing safely if no date can be confirmed. Anonymous SELECT was verified against the public projection; no occurrence was created or changed. The damaged older Miami preview image now uses the existing SF card. PR186 passed Chromium/WebKit `36796888269`; live follow-up PR187 passed both engines `36797335442`. Final source `5f300f0` is published in Netlify `6abdac7145a0d5a4b3245b79` at September 30, 8:42 PM New York. Live first-step selection, Thursday public schedule and community SF identity are verified; the missing community sitemap entry is restored. Physical iPhone remains open. See the release receipt. The same remaining offer-readiness checklist stays in `COMMERCIAL-OFFERS-20260930.md`.

Night close: the initial commercial review cycle is complete. Keep the first fold, hierarchy and prices stable; reopen only for concrete defects, inaccurate terms, buyer confusion or an owner decision. Next work is the existing samples, availability/delivery terms, lifecycle tracking and physical iPhone checklist. Sunday readiness and Monday external review should build on this release, without restarting the design cycle. See the working standard.

## September 30 - Speed & Form commercial site

Independent-review follow-up: package-specific inquiry links and contextual comparison links repaired; plan cards moved before methodology. PR #184 passed Chromium/WebKit on `c8d067a`, merged as `eb4612d`, and published in Netlify deploy `6abda2d9f8d147f419ebbbd7` at September 30, 8:01 PM New York. Live package selection, plan order and the homepage-to-athlete-example link are verified. Brice approved eight private Miami running sessions, now stated alongside whole-week running assignments, cues, video feedback and training-load/recovery adjustment. Natalie, Valerie and remote athletes Hope/José provide short coaching examples; José’s supplied programming quote adds his own perspective. Sessions are 45–60 minutes, with a complimentary Miami assessment before the paid block. Confirm remote cadence and finish the representative coaching sample next; keep the current identity and prices.

The homepage now leads with “Run better. Feel stronger.”, Brice’s introduction and the original SF mark. Separate pages cover Miami/online running, standalone strength, remote FORM Analysis, photography and AI setup, with a work directory. New inquiries use one validated create-only receiver into the existing private operating console, carrying the offer/source, next action and next-day follow-up. The strength offer includes a location/access/travel agreement before payment. Existing paid plans and native app identities are unchanged.

- [x] Homepage, six commercial pages, shared public identity, search metadata and inquiry connection authored.
- [x] Source checks, 42 Chromium route/width views, enlarged text, failed/accepted retry, privacy and anonymous database isolation verified.
- [x] Published with explicit user authorization: PR #182 merged at `2c2e8c1f4305ee2b671bc5247408a2d1e88dcec8`; Netlify production deploy `6abd817a8a5d7f56db4cba49` published September 30 at 21:39:19 UTC. Homepage navigation and all six commercial pages verified live.
- [x] Remote Chromium commercial checks and athlete ecosystem closure passed on the source tree `8c11b15fe4b04e1faf490bcaa2ac7865a473a240`.
- [x] PR #183 fixed WebKit 200% package-control overflow with wrapping radio choices. Both browser engines passed on `18a8ccb`; merged `865c202`, production deploy `6abd95f9720ef10dcc94287c`. Live choices verified. Physical iPhone and historical receipt limitations remain in the release evidence.
- [ ] Google Search account forecasts, conversion setup and authorized spend remain a later action; draft campaign and stop criteria are ready.
- [ ] New service invoices follow confirmed fit, capacity and scope. No fabricated checkout or booked appointment.

Latest cross-stream reconciliation: keep all offers available and Google Ads limited to running coaching. The current offer document owns the remaining readiness checklist: photography project categories and real samples, Analysis/AI demonstrations, delivery readiness and full private sales/delivery tracking. Pages and basic offer/source intake are already live; the complete lifecycle tracker is not. No public pricing or deployment changed in this documentation update.

See [offer and acquisition decisions](../marketing/COMMERCIAL-OFFERS-20260930.md) and [release evidence](../audits/COMMERCIAL-RELEASE-20260930.md).


Commercial quality and reviewer handoff: [working standard](../marketing/COMMERCIAL-WORKING-STANDARD.md). The private console and existing Daily Operating Brief now own the connected Bridge Season daily rhythm, Wednesday blocker check and Sunday review. Initial publication is complete; samples, delivery readiness, broader photography categories and full private lifecycle tracking remain open.

## September 27 - Run Development gait retraining terminology

Homepage and coaching doctrine now name **gait retraining** as the deliberate movement-change work already inside Run Development. The approved supporting descriptor is **RUN DEVELOPMENT · GAIT RETRAINING · PROGRAMMING**. The hero remains `Run Development / Run better`; gait retraining is defined in the Coaching section and repeated quietly in the offer. Canonical doctrine, brand rules, agent instructions and the coaching-offer vision were updated together. No price, intake, plan, athlete assignment, app behavior or FORM Analysis product scope changed.

- [x] Homepage production copy and supporting styling shipped.
- [x] Canonical Run Development manifesto distinguishes running form, gait analysis, gait retraining and running economy.
- [x] Brand, agent and coaching-offer docs record the terminology and selective-intervention guardrail.
- [x] Tested candidate: PR #175 head `2c8a0e084bb36680e23264fcbef80e13f7dc29d6`; release merged to main at `eb94676bb77c388b2e21d8253d1d5d24316519d1`.
- [x] Production: Netlify deploy `6ab99195e447e700085f6a3d`, ready and published September 27 at 21:58:57 UTC.
- [ ] CI baseline blocker: PR #175's `RPD coached-athlete source truth` check failed on the pre-existing/stale W4 assertion in `tests/athlete-study-source-of-truth.cjs`; this release did not touch the study or that test.
- [ ] Next: reconcile the stale W4 source-of-truth assertion separately. Do not fold that repair into gait-retraining doctrine work.

## September 25 - Adrian intake and monitoring update, nutrition v1.5.9

Coach instruction now targets **about 3,400 kcal/day consistently**; this supersedes the September 24 ~3,000 starting target without rewriting its history. Adrian reports **3,510 kcal on Sep 24**, no snacking and easier subjective food volume, plus **156.8 lb on Sep 25**. Collect **1-3 comparable morning weights/week** and interpret the pattern with repeat circumferences, appetite, digestion and running/lifting response. Creatine use is reported as one included little spoon per shake and about two shakes/day; the photographed label's 5 g serving is not assigned to that spoon until confirmed. No run/strength assignment or native sync change. Source: [Sep 25 update](../studies/ADRIAN-INTAKE-UPDATE-20260925.json).


## September 24 - Adrian first circumference checkpoint

Five self-measured circumferences, taken September 24 and confirmed in inches by Brice. Source: [dated measurement record](../studies/ADRIAN-MEASUREMENTS-20260924.json). The generator updates STUDY.measurements, the athlete summary, body evidence, current read and collection queue together. Historical missing-baseline and prior reading entries are preserved. This is an early-block checkpoint, not a pre-intervention baseline or a growth result. Relaxed thigh is not silently relabeled mid-thigh. Run, strength, nutrition, assignments and native code are unchanged.

- [x] Dated source and connected study projections authored.
- [x] Generator validates exact values, missing-value semantics and preserved history/prescriptions.
- [ ] Production verification follows acceptance and promotion; a branch is not live.
- [ ] Confirm tape locations, side and capture conditions for repeat measurements.
- [ ] Standardized mass trend, comparison photos and physical-phone review remain open.

Acceptance run: https://github.com/Breechay/speedandform/actions/runs/36049546578. Tested source commit: 75f65e10bef21caa2fcdb6303910d886adcc33b4.


## September 24 - Adrian nutrition development range, v1.5.8

Athlete-facing framing now shows the arc: **start ~3,000 kcal/day; possible development range ~3,000-3,400 kcal/day**. The upper end is not the current prescription. Review 10-14 days of weight trend, measurements, appetite/meal comfort and running/lifting response before increasing; typical step 150-250 kcal/day. This is meant to normalize that more intake may be required for a high-activity runner trying to add mass without turning 3,400 into a mandatory number. Pre-run food boundary, supplements and training assignments are unchanged.

Acceptance run: https://github.com/Breechay/speedandform/actions/runs/35956660770. Production verification follows promotion.

## September 24 - Adrian working intake target, v1.5.7

Coach decision: aim around **3,000 kcal/day** in the current runner-mass nutrition phase. This is intentionally approximate; 3,271 from the completed log is evidence, not the target, and Adrian is not asked to force-feed to an exact number. Review weight trend, measurements, appetite, digestion and training response before adjustment. Existing no-pre-run-food / individualized timing boundary remains unchanged. Decision: [energy target record](../studies/ADRIAN-NUTRITION-DECISION-20260924.json).

Acceptance run: https://github.com/Breechay/speedandform/actions/runs/35956112800. Production verification follows promotion.

## September 23 - Adrian completed food log, v1.5.6

3271 kcal is the athlete-reported completed day, including a guessed 600 kcal dinner. The 1300 and 2260 reports reconcile as included subtotals. Record: [completed food day](../studies/ADRIAN-NUTRITION-DAYLOG-20260923.json). Specific Chobani preference and baseline measurements remain open. Family dinner participation recorded; no first-cook, surplus, adherence or training-outcome claim. Existing live companion, recipes, portions, product labels and no-pre-run-food boundary are preserved. No native assignment, message or calendar writes.

Acceptance run: https://github.com/Breechay/speedandform/actions/runs/35952202541. Production verification follows promotion and is not established by this source note.

## September 23 · Simon evidence revision R2

**Historical R2 decision:** canonical plan version 2, revision `SIMON-003-R2-20260923`, superseded for current work by the R4 prescription and October 8 R5 copy correction in the [Study 003 protocol](../studies/SIMON-STUDY-003.md). The following paragraph records the September 23 decision; its bands, totals and candidate test length are not the current prescription. Tuesday retains the first four ladder steps with two-minute very easy recoveries. Thursdays: 5×3, repeat 5×3, 4×4 if recovered, reduced 4×3, then 5K. Oct 27 is easy; Oct 29 is the 5K; a 6–8 km continuous read is a Nov 3-or-later candidate requiring coach approval after recovery. Planned totals are 63 / 67 / 70 / 62 / 52 km, not minimums. No new completed evidence or mark ownership was invented.

Historical March 25 is 32 broken minutes with a favourable activity report, not a continuous or laboratory test. March 11 remains a partial recording with reason unknown. Historical 45 mi/week is a coach report, not current-volume verification. A better hold with an unchanged 5K is progress. No arbitrary 175-bpm cap, universal drift threshold, fixed threshold-to-half offset or automatic peak mileage is adopted.

The study reads an explicitly approved publication matching the app assignment; saved snapshots are fallbacks, not authoring sources. Public/private drift returns review_required instead of exposing private updates. Generic paid-plan access remains closed. Release receipts belong in docs/audits/SIMON-STUDY-003-R2-RELEASE.json.

Open, one operating checklist:
- [ ] Confirm recent running continuity, comfortable long-run duration and hard HYROX/lower-body load before starting the full dose.
- [ ] Clarify why March 11 ended and whether another recording exists; reconcile March 3 caption vs moving time.
- [ ] File Sep 15/22 evidence only if supplied.
- [ ] Review Oct 29 and recovery, then explicitly author or defer the candidate continuous read.
- [ ] Confirm Turkey Trot event/distance/registration and Nashville division/day/heat; neither is invented.
- [ ] Lisa next plan remains parked and separate. Raise the Ceiling stays archived.
- [ ] Confirm this data revision on the physical iPhone. No app binary change is required for these prescriptions.

Saumur remains May 16, 2027; February 1 anchors the 15-week specific calendar, not pre-approved workout numbers.
## September 23 - Adrian supplement labels and intake, v1.5.5

Both product labels are recorded; actual dose, frequency and first-use dates remain unknown. Reported intake was 1,300 kcal before lunch and 2,260 later in the afternoon, with a large lunch difficult to finish. These are not measured surplus or a calorie target. Preserve the concurrently released individual-timing rules and keep the page available with no pre-run feeding. Source: [label/intake record](../studies/ADRIAN-NUTRITION-LABELS-20260923.json).

Acceptance run: https://github.com/Breechay/speedandform/actions/runs/35937414859. Label, timing and six-width browser checks gate promotion. Production must be verified separately against the tested commit. Remaining input: actual supplement use and lot verification, complete food-day record and clinician guidance. No training assignment or native sync claim.

## September 23 - Adrian nutrition: scoped timing correction, v1.5.4

The blanket v1.5.2 website hold is superseded. Keep the food companion available, preserving recipes, portions, preferences, shopping state and sleep tools. Remove only conflicting exercise-adjacent instructions; no new fasting interval, food trial, immediate post-exercise meal or lifting-only exemption. Clinical guidance resolves food/timing; the coach then fits adequate meals around it. No diagnosis, current incident or plan-caused outcome is inferred. Private details stay off the site and repository. FORM/Forge assignments and imported phone reminders are unchanged.

Current release rule: [Adrian nutrition scope](../studies/ADRIAN-NUTRITION-HOLD-20260923.md). Web release authority: `plans/adrian-nutrition-phase-01/review-context.json`.

Acceptance and validated output commit: https://github.com/Breechay/speedandform/actions/runs/35936585400. Six-width browser and targeted timing checks must pass before promotion. Production verification is separate and must follow promotion; this source note is not a live claim. Remaining input: individualized food/exercise timing guidance and coach placement of meals. Do not silently restore the old blanket hold.


## September 23 — Study 003 live; active Labs set reconciled

**The Two Curves is Simon's active study now.** Block 01 opens Monday **Sep 28, 2026** in the same calendar already assigned in FORM. The public study is `/labs/the-two-curves/`; the athlete app remains prescription authority. The study follows two variables in parallel: race-pace duration on Tuesday and the ceiling above it on Thursday.

**Filed baseline evidence before Block 01:** Key Biscayne Half official net **1:26:13** on Apr 12; Miami Lexus Corporate Run official **17:36** 5K on Apr 23; Sep 4 threshold baseline **2 × 10 min at 6:00–6:08/mi**, RPE 7, with the athlete reporting that the second rep felt easier. The April half did not show a major late collapse, so the old “fades late” working read is superseded by race evidence.

**Conversion durability doctrine:** Simon's gap is not simply a late-race fade problem. His official 17:36 5K and 1:26:13 half show a common conversion problem: shorter-distance ability sits well above the sustainable half-marathon line. Block 01 attacks the opening half of that problem in parallel — Tuesday extends goal-half-pace continuity while Thursday raises the ceiling. If Gate 01 shows that the work is being absorbed, the next authored block should add longer threshold-duration work and begin placing selected race-pace work after prior mileage. That is the bridge from "more room above" to "more of the room available for 21.1 km." Keep the public study visually as two curves; treat threshold and late specific work as the conversion machinery between them.

**Current Simon road:** Week 1 begins Sep 28; Gate 01 is a **5K effort Oct 29**; a **Turkey Trot on Nov 26** is the intended second ceiling read, with event name still TBC; **HYROX Nashville remains on for Dec 9–13**, exact race day/heat TBC; holiday and January work then lead into the race-specific half-marathon block. The goal race is now confirmed: **Semi-Marathon de la Loire, Saumur, France — Sunday May 16, 2027**. The official event page lists a 21.1 km race starting at 8:00 from Pont de Gennes, Gennes-Val-de-Loire, and finishing in Saumur. The final 15-week race-specific block therefore anchors to **Monday Feb 1, 2027**; the intervening blocks remain evidence-led rather than pre-authored.

**Labs public state:** four active studies/rooms — **Speed That Endures**, **The Developed Runner**, **The Rebuilt Athlete**, **The Two Curves**. **The Last 10K** remains Speed That Endures Act II rather than a fifth room. **Raise the Ceiling is archived as of Sep 23**: its study and plan URLs remain loadable for history, are noindex, and carry an archive banner pointing Simon to Study 003. It is removed from active Labs, Plans, Library, search index and sitemap.

Open:
- [ ] Turkey Trot event name / registration link.
- [ ] HYROX Nashville exact race day and heat.
- [x] Simon goal race confirmed: **Semi-Marathon de la Loire · Saumur · May 16, 2027**.
- [ ] Simon Sep 15 and Sep 22 Tuesday results, if source evidence is supplied; do not invent them.
- [ ] **Lisa next plan:** Raise the Ceiling is archived; author a new Lisa-specific plan when Brice returns to it. Park for now. Do not inherit Simon's Two Curves prescription or infer her next block from the archived shared study.
- [ ] Physical-phone visual review of Study 003 and its link preview.

## September 22 - Adrian food-preference copy, v1.3

Mushrooms added to the exclusion list and the structured study intake. Bread is now named simply bread in the breakfast and preferences. The owner-approved food-list update note is restored verbatim. Header links remain removed and lunch copy remains “Take photos of 2 normal work lunches.” No meal quantities, training assignments, race history or outcomes changed. Acceptance artifacts are attached to the Adrian final food-preference copy workflow. A production claim requires checking the published URL after the tested commit is released.


## September 22 - Adrian: Fuel Your Work and intake record

Adrian-only nutrition companion at /plans/adrian-nutrition-phase-01/. Confirmed preferences, whole milk, selected fruit, exact whey and prep instructions are linked from the existing study. Input record: [source and decisions](../studies/ADRIAN-NUTRITION-INTAKE-20260922.json). Athlete-reported values, Athlinks detail screenshots, listing-only records and device estimates remain separate. Same-name identity conflicts are excluded. No strength/run assignment or native app change. Actual nutrition start and outcomes are pending.

- [x] Source-authored page and dated study update.
- [x] Protected training/history fields checked unchanged by scoped update.
- [ ] Production URL verification; source alone is not a live claim.
- [ ] Physical phone review and first athlete check-in.


Private athlete/account execution: [twelve bounded passes](ATHLETE-ECOSYSTEM-PASSES-20260917.md). The bounded implementation/reconciliation program is complete through Pass 12; schema and exact current web `main` are now live, anonymous production acceptance is green, and the authenticated owner/athlete walks plus two native physical-device gates remain explicit. Release and operating authority: [Athlete ecosystem runbook](../audits/ATHLETE-ECOSYSTEM-RUNBOOK-20260918.md).
Updated September 22, 2026. Owner: Brice. Maintainer: the agent completing relevant work.

## September 22 - Speed That Endures: Week 5 support recorded

September 22 Garmin screenshots and athlete messages are recorded on the existing study. **Sep 15: five continuous miles completed. Sep 22: 5 x 1 mile with two-minute floats. Sep 29: six continuous miles planned.** W5 is support, not another five-mile qualification. Individual bands, athlete assignments and future prescriptions are unchanged.

Jose: 6:38.2/mi work average, 4.1-second rep spread, reported effort 8/10. Hope: 6:45.6/mi work average, 6.0 seconds of slowing; first two reps slightly faster than her band, final three inside. Hope's HR/zone values are not supplied and are not invented. Garmin threshold context stays a device estimate, not a measured economy claim.

Evidence and exact reviewed/result page hashes: [W5 source record](../studies/SPEED_THAT_ENDURES_W5_20260922.json). The scoped workflow validates arithmetic, preserves every earlier/future evidence object and the continuous ladder, and checks script/metadata syntax before commit. Browser acceptance is recorded in the workflow artifact. Source completion does not assert production deployment or a physical-device test.

- [x] Source-grounded W5 record; prior continuous evidence preserved.
- [x] No band, assignment or future-session changes.
- [ ] Verify the new source on production before calling the study live.
- [ ] Physical iPhone/iPad review.

## September 22 — Homepage Method link paused; Method redesign queued

The homepage no longer links to `/the-method`. The current Method page remains public and searchable, but it is not ready to carry the homepage's deeper-explanation handoff.

**Roadmap:** redesign `/the-method` as a current FORM teaching page before restoring a homepage link. The redesign should:
- match the stronger current FORM visual system rather than the older cream-reading treatment;
- teach the coaching logic clearly enough that a first-time runner can understand it without internal vocabulary;
- connect observation → smallest useful change → repeated exposure → athlete ownership;
- distinguish coaching philosophy from a training plan, study, or generic running article;
- make the relationship to Run Development and the Miami practice obvious without turning the page into a sales page;
- restore a homepage link only after desktop/mobile visual review and the page earns that role again.

**Homepage film:** restore reliable muted inline autoplay on ordinary visits. Keep Reduced Motion and data-saving behavior respected, preserve the poster fallback and manual play control, and verify on physical iPhone Safari/Chrome before calling the regression closed.

## September 20 — FORM Plan 03 method frozen; Donna study protocol locked

**Marathon Durability is now FORM Plan 03.** The reusable 16-week method is frozen in source and live at `/plans/marathon-durability/`; the prospective Donna sequel is live at `/labs/the-last-10k/`. Production deploy `6ab0362698aae30008737bdd` is ready on `speedandform.com` and includes the frozen Plans index. The source-of-truth freeze record is [Marathon Durability Plan 03 freeze](../MARATHON_DURABILITY_PLAN03_FREEZE_20260920.md).

Locked doctrine:
- Act I increases distance **at** capability; Act II increases distance **before** capability.
- **Tuesday remembers. Thursday protects. Saturday asks.**
- Ceiling / Specific Reserve / Marathon Rhythm are three jobs; reserve is not automatically race pace.
- Fueling is part of the prescribed experimental condition on marathon-specific long runs.
- The principal Closing-10K rehearsal is intentionally not a full-marathon simulation; Donna is the full-distance test.
- Evidence grammar is **Observed → Read → Next**, with no composite durability/readiness score.
- The study protocol is pre-Orlando, timestamped, keeps a visible amendments record, and states the two-athlete case-study limit.

**Public/product state:** the method is frozen, not commercially launched. Working price after proof is **$99 one time**. Quiet preview/availability may begin after Orlando; broad paid promotion waits for a complete Donna record. The plan page remains an inspectable working product, not an outcome-proof claim.

**Open by design until Orlando:** Hope reserve, José reserve, marathon-rhythm assignments, athlete-specific Donna volume, fueling execution and any branching required by race/recovery evidence. Do not pre-resolve these to make the product look complete.

**Implementation backlog earned by the freeze:**
1. Dedicated 1200×630 OG/share assets for Marathon Durability and The Last 10K using the Exposure Instrument. Current metadata copy is ready but still points at the generic FORM card.
2. FORM-app translation of the Exposure Instrument: current-week strip, filed strip, historical strips, raw filed evidence and one-line Coach Read/Next. Do not add a score.
3. Add the Plan 03 study protocol to the canonical athlete-system path before any Hope/José Donna assignment is delivered in-app; the website is not assignment authority.
4. Labs-wide hypothesis/amendments ledger is **deferred** until the current study/app delivery work is stable. It is an earned future asset, not part of this freeze.

**Next bounded design task:** create the **Exposure Instrument Design System v1** as a reusable static-first visual primitive. It must cover four surfaces without touching native production code yet: plan page, study page, 1200×630 share card, and FORM phone mockups for current/filed/history states. Motion is secondary and only allowed where it explains a state change.

**September 18 FORM native release decisions:** Anthony is now a canonical app-delivered RPD athlete in the FORM Athlete System (migration `20260918101951 · provision_anthony_rpd_v5`), joining the shared calendar at Week 4 with v5 from Week 5; his current race-pace band is 6:45–7:00/mi and threshold band 6:20–6:25/mi, matching the current coaching ruling. No pre-join FORM completion was fabricated. Hope keeps her existing unclaimed invite and must be able to claim/link that existing athlete identity from the native app once the release is live; invite claim must never create a duplicate athlete. FORM must open an assigned RPD athlete on the calendar-derived current program week automatically rather than a stored/default week number. Brice does not need coach-preview in native for this release; add native coach preview to the deferred product backlog, read-only and explicitly coach-owned when revisited. Adrian/Forge remains separate.

**September 17 homepage doctrine source:** [`FORM Run Development Manifesto`](../FORM_RUN_DEVELOPMENT_MANIFESTO.md) is canonical for coaching philosophy and identity language. The active homepage refinement removes the forced Simon second-position proof block, goes hero → `I develop runners`, replaces generic practice copy with Brice's ease/layering/repetition language, and keeps Simon's evidence available elsewhere. Branch/source state is not a production claim; release receipt still owns deployment status.

**September 17 method refinement:** branch `work/run-development-method-20260917` deepens the existing sparse homepage without changing the hero, $1,200 / 8-week offer, intake, measurement behavior or paid-social continuation. It adds the kite / form-multiplied / next-rep language and rebuilds `/the-method` from the stale March schedule page into the deeper public coaching philosophy. The old Flamingo/Hideout schedule copy is removed from that route; session guidance remains on its dedicated training pages. Status is source-staged until browser acceptance, exact receipt and actual production verification close.


Website ecosystem release status and the single checklist: [bounded release passes](SITE-ECOSYSTEM-PASSES-20260916.md). Pass 1 is live; Pass 2 source and browser acceptance is recorded in [discovery release](../audits/DISCOVERY-RELEASE-20260916.md). That receipt owns production status.

## Current checkpoint — September 14, 2026
This checkpoint supersedes older release and next-action wording below. Earlier sections are retained as release history.

| Area | Status | Evidence / next action |
| --- | --- | --- |
| Homepage coaching selector | IMPLEMENTED; release receipt in audit | September 16: cream select-only popup, single-edge focus, service/fee hierarchy, keyboard and touch behavior, existing-link and inquiry synchronization. No offer or delivery changes. [Selector audit](../audits/COACHING-SELECTOR-20260916.md) owns the checklist and deployment receipt. |
| Homepage single-runner coaching path | IMPLEMENTED; release receipt in audit | September 16: approved square review, coherent offer hierarchy, readable training example, responsive typography, controlled motion and tested inquiry recovery. [Single-runner release audit](../audits/HOME-SINGLE-RUNNER-20260916.md) owns the one checklist, production receipt and physical-device limitations. No Analysis offer or subscription launched; plan checkout and ad campaigns unchanged. |
| Homepage film share image + SEO | IMPLEMENTED; native preview OPEN | September 16: real 6.300s hero-film frame, dedicated 1200 x 630 JPEG, benefit-led shared-link title, search metadata and structured data. Layout, intake and offer unchanged. Tests: `node tests/homepage-metadata.cjs`. Production verification and the single release checklist are in [homepage share audit](../audits/HOME-SHARE-SEO-20260916.md). |
| Website ad measurement | LIVE; Meta receipt OPEN | Pixel `147659485878240`; main `43e87f13bd855758e308cdf0a7fd16a97a5d5da7`, Netlify `6aa843d5db2f0800085b034a` published September 14 at 18:58 UTC. Production JS matches tested source; homepage/notice match apart from CDN email protection and clean URLs. PageView and Lead only after successful mail-relay response, no intake fields; production/GPC/DNT guards. `node tests/coaching-measurement.cjs` passes. Next: owner opens Meta Test Events and submits one inquiry to verify PageView/Lead receipt and inbox delivery. No live submission or Meta receipt claimed. |
| Homepage coaching flow | LIVE editorial refinement | Main `71e37450f3499bdb9ee648186f5c0f885fc3b889`; Netlify `6aa831c7a738ed0008d82e6d`, verified September 14. Hero label, navigation contrast, CTA and subject overlay refined. Compact footer, excerpted Simon quote, shorter scope copy, eight equal intake choices. Desktop visuals and mocked intake/UTM/fallback checks pass. Phone-width audit: 375/390/430 and 768px contained; five-step intake to review and mobile disclosure pass in Chrome preview. Physical Safari/Instagram, 200% and tagged inbox receipt remain open. See [homepage audit](../audits/HOME-COACHING-FLOW-AUDIT.md). |
| FORM HYROX course + tools | LIVE | PR104, main `330067fc8a4d88c6775c029de03dd7abc3821f1d`; Netlify `6aa77fa41cabd50008ad9e03`, ready at 05:01:39 UTC. Starting priorities, rules, weekly example, rehearsals and race-day guide published. |
| HYROX search/share | LIVE | PR105, main `4369e39a9b815c60b128c2aa164a92f1de00ef02`; Netlify `6aa78107fc312e0008b5d6df`, published 05:07:35 UTC. Metadata, dedicated share card and American spelling verified. |
| HYROX visual playbook | LIVE PR106 | Interactive cost comparison and race-budget bars; linked race map; gym alternatives, two strength sessions and three-week example. Arithmetic and ID preservation passed. Main `ba78f54a84e22dd19e7b9c4d0e1cf282b4c9e6ae`; Netlify `6aa7caa8dad55c00088bba45`, published 10:21:46 UTC; desktop interactions checked. See playbook audit. |
| HYROX editorial consolidation | LIVE PR107 | One hero navigation, merged racing doctrine, three primary metrics, station loads and standards, plain effort cues, first-three-weeks option, record-derived pair chart. Existing fields/bookmarks preserved; no record schema change. Main `d4cc2c79986c6972d70ef090a7904b0bbf96813c`; Netlify `6aa7d02b0023ec00080bb75b`, published 10:45:12 UTC. |
| HYROX typography | LIVE PR109 | Station distance/load rows and consistent guidance labels; calmer training hierarchy, readable week and library typography. No calculator or record changes. PR108: main `d99264707b152ac925c92ec14244285e8e33ae54`, Netlify `6aa7d1e7cf09b7000864b3bd`, published 10:52:36 UTC. Extended pass: main `22ec037613361ddd0eba95363b1cd46a7a2ce5a9`; Netlify `6aa7d2db210ca80008cdc60e`, published 10:56:39 UTC. Shared standard installed in web AGENTS and FORM-iOS PR19 (documentation only). |
| HYROX device acceptance | OPEN | Desktop navigation and budget checked. Complete physical iPhone/iPad review and real messaging-app preview; social caches may retain earlier cards. |
| HYROX field use | NEXT | Observe the planned simulation, record actual conditions and outcomes, then refine guidance. No completed study, paid onboarding or client identity inferred. |
| Netlify auto publishing | NEEDS CONFIRMATION | `netlify.toml` documents that auto publishing was deliberately stopped in the Netlify UI, so that "nothing reaches production until a person presses publish". Both merges on September 15 reached production within about a minute with nobody pressing publish, which indicates auto publishing is currently ON. At 15 of 300 monthly credits per production deploy, the two merges cost about 30. Next action: Brice confirms the setting in Site configuration, Build and deploy, Continuous deployment, and either re-disables it or updates the comment in `netlify.toml` so the file stops describing a state that is not true. No Netlify CLI or token is available in this workspace, so the deploy ids above are the response request ids rather than deploy records. |
| Workbench sync | OPEN | Browser-local records with JSON backup; no cross-device account sync yet. |
| FORM Track room | LIVE, reconciled to the master brief | `/labs/track/` live since September 15, 2026. **Reconciled against `FORM_TRACK_MASTER_BRIEF_v1.md`, which supersedes the ecosystem study the first version was built from.** All 26 sets verified set by set against brief section 6 and matching exactly. Every set carries the authored per-rep target plus a pace band per mile and per kilometer, on Brice's instruction, because athletes enter the pace into a watch and some use kilometers; brief 6.2 is satisfied because the rep time is the primary number and the band is described as a reading aid you are not scored on. Three bands were corrected to follow their own rep target, since under 6.2 the rep time is the standard and a contradicting equivalent is a bad derivation: the 800 m on both sheets that carry one, and the 150 m in Gauntlet. Every band now reconciles and the test carries no exception. Four brief rules the first version missed are now on the page: time trials are four and Yasso 800s is an authored session rather than a trial; faster than the target is also outside the standard, with the brief's worked example; ESTABLISHED requires the authored recovery and a modified attempt stays in history without establishing anything; and the threshold ordering states its own physiological claim, first extend the uninterrupted hold then add total volume. Two questions previously raised for Brice were **resolved by authority and should not be reopened**: the Nice and Easy denominator is 6, and the 800 m target is 2:25 to 2:30. Earlier correction, PR #115: the first live version wrote the study's design intent in the present tense and so claimed capability the app does not have. `node labs/track/track.test.cjs` covers all of the above and each check was proven to fail on a real regression. Open: whether the athlete attribution behind each standard name is surfaced on the page or stays held in `labs/track/README.md`, which is Brice's call and where the data is preserved per brief 6.1; the Death versus The Long One name collision across surfaces; physical-device review. |
| Track in the app | NOT BUILT | The app has no Track surface. The six standard names live in the iOS Speed Emergence session arc (`FORM/Ledger/Ledger.swift`) and the Speed Record room (`FORM/Ledger/FORMSpeedRecordRoom.swift`) already implements attempts, strike marks, best marks and session families against real ledger entries. What does not exist is the free, browsable Track room itself, the threshold ladder, the time trials or the standalone-versus-assigned provenance the study describes. Deliberately deprioritized behind Forge delivery and behind FORM-app coached delivery for Hope and Jose. No app work started. |
| Thursday page | LIVE · REFINED SEP 23 | `/thursday.html` is the compact live-session sibling of Run Miami: Archivo + Space Mono on the paper field-sheet system. Usual logistics and explicitly authored workouts come from `/js/community-schedule.js`. The October 1 update projects dated gathering confirmation, time/place changes and cancellation from public Collective records. The older optional-workout flag no longer overrides a published gathering; absent workout details remain pending. No future workout is inferred from rotation. `tests/thursday-schedule.cjs` checks this separation, safe failures and Miami date/time handling. Legacy /speed and /practice footer doors were removed from the page in favor of Track, Run Miami, Contact and the app. |
| Adrian Developed Runner | BACKEND LIVE · WEB LIVE · STUDY LIVE · NATIVE OPEN | September 18: FORM Human Performance Study 001 — `The Developed Runner` — is public at `/labs/adrian-runner-mass/`. Adrian consented to the case study, progress media and selected quotes. PR #165 merged as `807de59b6a048695361141a6869e9108d0d52f48`; Netlify production deploy `6aada2577071af000809a12d` published that exact commit at 20:43 UTC. The study keeps body, strength, running and athlete-report evidence separate and leaves missing measurements visible as pending rather than inventing them. FORM Athlete System remains prescription authority for the 16-week / 58-session Sep 14–Dec 31 block. Public display names are Establish → Density → Absorb → Rebuild → Close; Mesa Marathon is filed for Feb 13, 2027. Native Forge remains open: consume the athlete-system assignment/feed, preserve historical receipt identity and pass installed-device current-week + receipt acceptance. Audit: [Developed Runner 2026](../audits/ADRIAN-DEVELOPED-RUNNER-2026.md). |
| Strength direct path | LIVE | SITE-002. `/strength.html` is a method page titled Structural Work and had **no route to intake at all**: no contact link, no inquiry path, no mention that coached strength exists as a service. Someone arriving from search could read all of it and have no way to reach Brice. The milestone recorded a dependency on Brice confirming provisional pricing; that pricing is already live and already his on the homepage intake (Run $1,200 / 8 weeks, Run + Strength $1,800 / 8 weeks with four coached gym sessions, plus a remote option), so the gap was never pricing, it was that one page never pointed at the other. Added one block above the existing hub links in the page's own type, routing to `/#begin`, the same intake anchor the Labs index and Track page use. **No pricing or scope restated**, because duplicating it creates two places to keep true, and nothing about service boundaries was invented. Root remains Run Development: the copy frames structural work as built around the running week and routes to the single intake rather than creating a separate strength funnel. Audit at [strength path audit](../audits/STRENGTH-PATH-AUDIT.md). Open and genuinely Brice's: whether the strength offer deserves its own page with scope and pricing, and whether local versus remote needs explaining anywhere public. |
| Forge delivery | ACTIVE | Private FORM-iOS PR18 remains draft/open at `d7556e8dc8e23ef96da52d4ca1ea73420c35fed4`. App source `0e0abce4` passed 56 Mac tests and unsigned Release build in the prior checkpoint. Next: unlinked-identity recovery/deletion status, then device acceptance. App is not finished. |

See [HYROX search/share audit](../audits/HYROX-SEARCH-SHARE-AUDIT.md) for this release's scope and remaining checks. The owning app current-state document remains authoritative for Forge.

## Earlier checkpoints

## Current state — September 12 history
Seven established public routes: homepage, Plans, two plans, Labs and two studies. This release adds /plans/race-pace-durability/support/.

Race Pace Durability stays free. Optional support is available while the study runs: $79 suggested, any amount welcome. Free and supporting readers get the same current plan. Support is arranged by email with Brice; no card checkout or extra coaching entitlement.

**Release status: LIVE September 12, 2026, 13:39 UTC.** PR #91 merged as 2e1e41518e60a99472d323790caaf5956378fd44. Netlify production deploy 6aa55611d51fa8cad546ebac published successfully. The uploaded working tree matched merged main. Support-page desktop layout, awaiting-results copy, free links, support anchor and manual email destination were verified in the live browser. Phone visual verification and third-party share-cache testing remain open.

**Plan/app audit completed September 12.** `docs/audits/PLAN-APP-AUDIT-RESULTS.md` records the actual shipped FORM iOS compile unit, live Supabase ownership/RLS/RPC paths, rolled-back synthetic isolation/replay tests, and the smallest safe plan-guided release. The backend already has the authoritative plan feed and idempotent filing door; a version-aware native client now exists on iOS main e40b173. Athlete-facing integration, identity refresh and persistent filing remain unverified; see the September 13 follow-up.

**Evidence-integrity follow-up is now live.** `rpd_evidence_revision_integrity` fixes correction-reason stamping and prevents later prescription revisions from changing old mark evidence. `explicit_session_version_receipt` adds immutable `planned_session_version_id` to FORM filing receipts, requires it for new planned FORM filings, protects it as completion identity and makes mark/verdict reads prefer that exact version. A rolled-back acceptance test proved missing-version rejection, idempotent replay, version immutability and old-evidence stability after a later prescription revision. Hope and José retained the same established values and qualifying-segment counts after migration.

The previous “wait until race results to offer it” draft is superseded. Transparent unfinished development is deliberate. Delivery and claims must still be accurate.

## Earlier app next actions — September 12
1. App agent: wire the existing e40b173 client into a beta-gated assigned-session screen; preserve exact session/version identity and do not regenerate Race Pace Durability locally.
2. App agent: establish a safe FORM Athlete System identity handoff/token-refresh path in iOS, then prove exact assigned-version read → filing → Labs visibility in simulator/CI and on a physical device.
3. App agent: consume the versioned pacing source after the native journey works. Site tester: finish real phone screenshots; media is deferred to Brice.

## Ownership
| Surface | Role / source |
| --- | --- |
| Public plan | Published work; `plans/race-pace-durability/source.js` reads canonical public source |
| Pacing practice | Shared web/print/PDF editorial revision in `execution.js`; native delivery still open |
| Athlete assignment | Individual band/schedule/version in existing private model; do not create duplicate tables |
| Filing | Athlete identity + assigned session + exact immutable session version + dated measured evidence and athlete report; backend filing RPC is `record_session_from_form()` |
| Console | `/coach/labs/` + `/private/data.js`; active scripts verified in the plan/app audit |
| Study | `labs/speed-that-endures/index.html`; Brice selects and interprets public evidence |
| App | Active repo is `Breechay/FORM-iOS`; shipped target includes `FORMApp.swift` plus compiled modular files under `FORM/**`. Native RPD delivery is not yet wired to the FORM Athlete System |

Hope and José currently receive Brice's attention. Their successful use does not prove a stranger can run the plan without a coach watching.

## Work register
LIVE = published; stated validation limits still apply. STAGED = implemented, production unverified. OPEN = not done. VERIFY = code exists, end-to-end claim unproven. BLOCKED = named dependency. Complete items with dated evidence, not just a checkbox.

| ID | Status | Owner | Next action / done when |
| --- | --- | --- | --- |
| SITE-01 | LIVE | Site agent | Ceiling paging: six tests pass. Verify 390/650/720px and desktop in browser. |
| SITE-02 | LIVE | Site agent | Cost-lens specificity fix: verify screenshot defect at 375–430px and enlarged text. |
| SITE-03 | LIVE | Site agent | Six share images, metadata, dates, plan/assignment copy, links, removed unsupported centerpiece. Verify production assets and share caches. |
| SITE-04 | LIVE | Site agent | Pacing details + study interpretation. Check early reps, continuous and late sessions; preserve volumes and targets. |
| OFFER-01 | LIVE | Site agent | Support page + free access + manual email support. Verify all actions. |
| OFFER-02 | OPEN | Brice | Decide if manual support is enough. Card checkout needs verified account/link, receipt and terms. Never invent payment handles. |
| OFFER-03 | OPEN | Brice | Keep contribution records privately: contact, amount/date, receipt and promised version. Never commit customer details. |
| PDF-01 | LIVE | Site agent | Five-page PDF includes shared pacing appendix; visually checked and training sheets preserved. Native pacing delivery remains APP-05. |
| APP-01 | LIVE | App agent | Plan/app audit completed. See `docs/audits/PLAN-APP-AUDIT-RESULTS.md`; exact repo/schema versions and unverified device scope are recorded. |
| APP-02 | VERIFY | App/backend agents | Synthetic isolation/replay tests and post-integrity version-receipt acceptance tests pass. Prove the real native bridge in CI/simulator and on another physical device. |
| APP-03 | BLOCKED | Brice + app agent | Approve bounded repeat/progress/change rules. Pacing error, W9 split state, W12 qualifying segment, missing-report, surface and absence policies remain product decisions; do not automate them by inference. |
| APP-04 | VERIFY | App agent | Backend mode boundary is strong: athletes cannot author work/judgments and support payment grants nothing. Native self-guided enrollment/unresolved-state UX is still missing. |
| APP-05 | VERIFY | App agent | Client source and contract tests exist at e40b173. Complete the athlete journey: shared identity → `athlete_plan_feed()` → exact assigned version → version-aware `record_session_from_form()` receipt → same evidence visible in Labs. No autonomous prescription changes in v1. |
| INTEGRITY-01 | LIVE | Backend agent | `rpd_evidence_revision_integrity` is applied. Coach correction reasons now land on the exact revisions they create; mark evidence is scoped to the effective filing version for legacy rows. Reverified after apply. |
| INTEGRITY-02 | LIVE | Backend/app agents | `explicit_session_version_receipt` is applied. New planned FORM filings require immutable `planned_session_version_id`; replay cannot switch prescriptions; identity guard protects it; mark/verdict reads prefer it. Rolled-back acceptance test passed and Hope/José values were unchanged. |
| MEDIA-01 | BLOCKED | Brice | Supply real 5–10s clip, session/date, observation, cue and sharing permission; attach to that exact note. |
| MEDIA-02 | OPEN | Brice | Capture comparable early/late footage during a repeat session; publish only if useful. |
| MEDIA-03 | OPEN | Brice | Optional Ceiling Thursday clip showing rhythm/recovery; no new plan hero video required. |
| SHARE-01 | OPEN | Site agent | Dated W3 decision card using actual evidence. Keep threshold separate from RP sessions. Generic progression OG card exists; decision card does not. |
| COPY-01 | LIVE | Site agent | Signal labels clarified in Ceiling. Shared Question/Prescription; individual Output/Cost/Read/Next; pace/effort/control/reserve/limiter are inputs. |
| COPY-02 | LIVE | Site agent | Removed remaining unsupported Ceiling numerical forecasts; race plan stays open. |
| COPY-03 | LIVE | Site agent | Homepage description now names coaching, plans and living studies; hero/photo unchanged. |
| UI-01 | OPEN | Site agent | Navigation/folios/focus/footers, tiny Ceiling notation, lime hierarchy, Bridge title scale. Diagnose with screenshots; preserve distinct compositions. |
| RESEARCH-01 | OPEN | Research agent | Verify citations and claim scope. Original audit did not do this. |
| LIBRARY-01 | OPEN | Site agent | Scoped review of existing articles, mechanical language and stale schedules before adding educational pages. |
| SHARE-02 | OPEN | Site agent | Week links only if readers need them; selected week never replaces actual current week. |
| RACE-01 | OPEN | Brice | Verify both previous PRs. Approximate 1:39 is not publication-ready. |
| RACE-02 | OPEN | Brice | File official December 5 results, splits, conditions and athlete accounts for BOTH athletes. |
| RACE-03 | OPEN | Site agent | Apply post-race checklist after verified evidence, not merely the date. |

## Media checklist
One useful piece is enough. Capture athlete/date/session, early or late point, cue and what changed or did not. Keep original footage and confirm permission. Export a compressed short clip with poster and meaningful caption, no autoplay audio. Movement footage cannot by itself establish physiological cost.
Short athlete reactions can explain what splits cannot. Preserve their words and obtain permission for promotion.

## Post-race checklist
Trigger: official results and athlete accounts available.
- [ ] Verify previous PR source/date and official chip result/distance for each athlete.
- [ ] Preserve intermediate splits, opening/closing behavior, conditions, deviations and athlete account.
- [ ] Publish both outcomes in Speed That Endures; retain historical assignments and uncertainty.
- [ ] Replace support-page awaiting text with verified result/source and study link; no unsupported causal claim.
- [ ] Update Plans/Labs summaries, study dates, metadata and share cards consistently.
- [ ] Decide what changes in final plan v1 and publish version notes. Preserve existing free-access promises.
- [ ] Align web/PDF/app delivery; test as a new reader.
- [ ] Revisit fixed purchase pricing only after reliable delivery and mode audit; no silent subscriptions.
- [ ] Publish conclusion, then athlete-approved share cards, with full evidence public.

## Maintenance
The account has five active reminders, so no new standalone task was created. The existing Tuesday Labs reminder now includes up to two roadmap/media/app actions. The existing late-run/race-day reminder includes post-race site, offer, PDF and app updates. Their original schedules were preserved.

Review next actions weekly. Limit reminders to three concrete tasks and suppress completed work. Post-race reminders request verification/publication, never auto-fill results.
After releases update statuses and actual deployment evidence here. Historical audit: `docs/audits/2026-09-12-ecosystem-audit.md`. Plan/app audit: `docs/audits/PLAN-APP-AUDIT-RESULTS.md`.
PR #91: public support release. PR #92: plan/app audit and first integrity repair.
Test: `node scripts/test-ceiling-navigation.mjs`.
The support page is an explicitly authorized exception to the original audit's “no new page yet.”

## September 13 follow-up
See [release checks and current app review](../audits/2026-09-13-RPD-FOLLOWUP.md). PDF/copy changes are LIVE: PR #94 merged as 1e3eaa12f2a105327813d62e2d4811b8935ef328; clean-export Netlify deploy 6aa5fdb6a06f6aaa582eeded published September 13 at 01:35 UTC. Live support description and exact downloaded PDF SHA-256 were verified. First attempt 6aa5fd72b05d020a919629b9 failed before build because an uploaded worktree pointer was not portable; deploy clean git exports, never worktree metadata. Six navigation tests passed. Phone visual gate remains open because this browser cannot set a phone viewport; do not mark it verified. Real media is deferred by Brice.

## September 14 homepage playback repair — STAGED
Base inspected: `46a9a6a499727b9d53699a76c620e132b8fc1811`. September 12/13 homepage diffs changed a Labs link and metadata, not video playback. Brice reports intermittent desktop playback (later recovered) and an unresponsive play overlay on iPhone and iPad Chrome. Source confirms no autoplay rejection recovery; the exact production/device trigger remains unknown.

The homepage now retains the poster until `playing`, invokes muted inline playback explicitly, and provides an independent 44px-minimum play/pause control above decorative layers. Reduced-motion preference prevents automatic playback; manual play remains available. Intake/auth and video asset are unchanged.

Validation: both inline scripts pass Node syntax checks; isolated playback checks pass rejected-autoplay retry, reduced-motion/manual play, playing/pause presentation and preference-change pause. Tested source: homepage blob in the commit containing this entry. This is not Safari decoding or visual/device acceptance. Next: review preview at phone/iPad/desktop widths, verify real media playback and reachable controls on iPhone and iPad Chrome, then publish and check production. Deployment: not deployed by this repair; no Netlify credits used.

## September 14 — video published; intake email formatting staged
Video repair 0834b45 was published via clean export to Netlify deploy 6aa75392f6f826e3b63f2353 at 01:53:35 UTC; Netlify reports ready. Brice subsequently said good to go. Direct automated homepage fetch returned 403; no independent iPad playback claim. PR96 remains unmerged, so preserve its runtime changes in the next main release.

Intake formatting is staged in this follow-up. The received email screenshot matches the existing raw-key mailto fallback; it does not prove relay success or persistence. Future fallback messages have contact, goal, training and offer sections; relay table fields have readable labels. Internal storage keys remain unchanged. Video attachments are explicitly described as needing manual attachment in email. Syntax checks and synthetic missing-field formatting pass; no real email sent, no new provider configured. Next: verify a real submission and relay configuration, then deploy in the next approved batch. No Console lead or payment inferred from an enquiry. No personal enquiry data committed.


## September 14 — combined homepage / HYROX candidate — STAGED
This candidate includes the homepage icon refinement (48f376b9), the intake formatting (373cb807), and the HYROX workbench originally at 48a1dfd9. It preserves the already-published video recovery. Main remains 46a9a6a pending review; no new deployment was performed.

| ID | Status | Evidence / next action |
| --- | --- | --- |
| VIDEO-UI-01 | STAGED | Rectangular text control replaced by an accessible icon with 44px target. Syntax and playback-state checks passed at 48f376b9. Device visual check and deployment remain open. |
| INTAKE-UI-01 | STAGED | Human labels and structured email fallback preserved from 373cb807. Real submission verification remains open. |
| HYROX-01 | STAGED | Local multi-record coaching notebook, JSON import/export, split chart, measured-distance pace/retention and trial comparison. Study-family typography, root background and stacked phone entry added in this commit. Calculation and static wiring checks pass on its workbench blobs; browser visual/interaction acceptance remains open after security rejected a local-file preview. No bypass attempted. |
| HYROX-02 | OPEN | Review desktop/iPad/phone save/reload, import/export and print with a disposable record, then approve one combined site deployment. No athlete case is embedded or publicly linked. |
| HYROX-03 | OPEN | Authenticated Console persistence and longitudinal comparison require a separate implementation. Current records remain local to the browser; exported JSON is the backup. |

The first private import remains identity-unconfirmed and screenshot-transcribed. Missing distances prevent threshold-retention output. Historical collegiate performances do not populate current benchmarks. A following-run gap is descriptive, not proof of station causality. Exact rulebook loads are not embedded.


## September 14 — FORM HYROX course + instrument release candidate
Brice approved publication of the revised supplied course. Canonical route is `/labs/hyrox/`; Labs links to it, and the earlier workbench URL redirects. The page teaches the model before data entry, uses the study mast with a mobile contents control, simplifies station guidance, and separates historical capacity from current benchmarks. Fixed 10K offsets and unverified current Elite cutoffs were removed.

HYROX-01 now includes the course, paired totals and distance-adjusted early/late pace. Existing JSON records and storage key are preserved. Calculation tests cover unknowns, invalid durations, totals, retention and early/late distance normalization; IDs, fragments and input wiring pass. Exact tested source: blobs in the commit containing this entry. Visual browser checks remain to be performed on the published URL because local file navigation was blocked.

HYROX-02: publication authorized; deployment receipt and live checks pending. Do not call this candidate live until the receipt below is recorded. VIDEO-UI-01 and INTAKE-UI-01 are included. HYROX-03 remains open: records do not sync to Console. Public course contains no athlete dossier or contact data.


### HYROX worked sessions — September 14, 2026
- Previous course release LIVE: main 601c957, Netlify 6aa7663260fee80008360de7. Live browser verified navigation, local save/reload retrieval and pair calculation (6:45 vs 6:35 saves 0:10).
- Session addition: READY FOR RELEASE. Reference threshold + reduced circuit, station/run comparison, editable full-race budget. Targets are supplied examples, not validated sub-60 benchmarks. Whiteboard burpee range takes precedence; missing loads/reps/recovery remain explicit.
- Evidence: Node workbench and session-budget tests, syntax and fragment/ID checks. No athlete information published. Existing record schema/storage preserved; budget edits deliberately temporary.
- Next: verify production commit and session UI after the single batched release; phone/device visual acceptance remains open.

### HYROX clarity and search pass — September 14
- Prior worked-session release LIVE: bf111b4; deploy 6aa769e44afe1300082bcede. Live budget 4:10/km + 24:00 + 4:00 = 1:01:20 verified; record unchanged.
- READY: smaller worked equations, structured rehearsal, controlled-effort cue, compact expandable split fields, clear scenario result, concise method/FAQ. Existing record IDs and schema preserved.
- Search: descriptive metadata and WebApplication schema, sitemap entry, Labs anchor and print URL. No invented search volumes, ability tiers, FAQ/HowTo rich-result promises or athlete data in URLs. Google documentation reviewed 2026-09-14: FAQ rich results retired May 2026; HowTo retired. HR context: Brandt et al. 2025 (11 recreational athletes); no claim that flat HR is optimal.
- Validation: workbench/budget tests, syntax, anchors, JSON-LD and storage-field preservation. Next: inspect production desktop interactions and verify release receipt; physical phone acceptance remains open.

### HYROX standalone station planning — September 14
- Prior clarity release LIVE: 035bfd8 / Netlify 6aa76c883c5fea0008c3ab31; desktop numbers, split detail toggle and exact-hour budget verified.
- READY: actionable station cues, separate running/strength development, optional weekly station–run practice and readiness-based final-four-week specificity. Does not equate leg burn with measured lactate, prescribe a flat HR trace or declare EMOM/AMRAP universally ineffective.
- New station planner: editable full-distance illustrative budgets (24:00 total), fresh measured comparison, signed allowance, explicit Apply total and Append to notes actions. No universal fresh-to-race conversion. Preserves record schema; scratch values only persist when appended and saved/exported.
- Tests: parsing, all-eight total, missing and invalid inputs, signed comparison; existing workbench and budget checks. Next: verify production receipt and planner actions. Actual phone/iPad acceptance remains open.


### HYROX plain-language decisions — September 14
- Previous station-planner release LIVE: main 928136a5, Netlify 6aa770caf05cd5000957f495.
- READY: Model now gives a question and one next action before expandable calculations. Includes 6:45 versus 6:35 pair comparison. Eight station cards speak directly to the reader with practical cues and an adjustment to test. Pacing uses “you can return to pace.”
- Validation: five calculation disclosures, eight station cards; existing IDs, inputs, script references and storage schema preserved. Workbench, session and station-budget checks pass. Copy changes only; physical phone/iPad visual acceptance remains open.
- Next: verify production release for this commit; use the guidance in practice before expanding the tool.

### HYROX whole-page critique — September 14
- Expanded the plain-language change before release: direct athlete voice across course, explicitly marked coach observation, smaller headings, clearer record workflow, quick workout/budget links, return-to-save link, readable station text, compact phone tables and corrected nested disclosure icon state.
- Pass 1 (production desktop + full source): 6.5/10 editorial assessment; jargon, repetition and weak next-action guidance were the main issues. Pass 2 fixes those findings. Final live visual review follows deployment; no physical-device acceptance claim.
- Preserved all original IDs, inputs, script references and record schema. Added race-budget anchor; all fragment links resolve. Workbench, budget and station tests passed in the preceding copy pass; this extension changes HTML/CSS only.


### HYROX divider and footer correction — September 14
- Prior release LIVE: 7d353c1c / Netlify 6aa777f74afe1300082d2a5d. User identified duplicate rules missed in the prior visual score; that score did not certify this boundary.
- Remove nested calculation borders, decorative result rule after input underlines, redundant table-wrapper rules and nested/final disclosure borders. Retain a single section boundary above the footer.
- Footer now uses readable FORM identity, useful workout/record/rules links and quiet revision metadata.
- Standing no-double-divider rule added directly to root AGENTS.md for visibility on every task; mirrored in FORM-iOS active branch. Original data fields/scripts preserved. Next: verify production correction and footer/disclosure appearance.


### HYROX hero redundancy — September 14
- Remove the small repeated FORM HYROX eyebrow above the main title, per Brice. Main title and mast remain.
- Exact string removal only; no layout rules, inputs or scripts changed. Prior divider/footer release verified live at 67c73e1e / Netlify 6aa77a4ed849ba0008514d5c.
- Next: verify deployment receipt and live absence of duplicate label. Independent review prompt requested for further evidence-based coaching improvements; no new training claims added here.


### HYROX review improvements — September 14
- READY: four starting priorities; dated Singles 26/27 rule reminders; adaptable five-day training example with recovery and mixed-work substitution; simpler rehearsal alongside the retained advanced threshold-first example; race-day preparation and fallback plan.
- Pair explanation now checks later work. Existing later-cost fields explained without pretending they establish causality. All original inputs, IDs and storage schema preserved.
- Direct links now open their target disclosures, including nested lessons; mobile contents includes starting focus, weekly plan and race day.
- Sources: official 26/27 Singles PDF (maintain.hyrox.com/rulebooks/HYROX_RulebookSingles_EN.pdf), sections 7–12; Better Health Channel sporting-performance-and-food. Training prescriptions are labelled coaching examples, not validated HYROX programmes or sub-60 standards.
- Validation: original field/ID preservation, unique IDs, valid fragment targets, JS syntax, existing calculation suites passed. Desktop production review and deployment receipt to follow in release PR. Physical phone/iPad acceptance remains open. No private athlete information added.



## September 14: HYROX app integration brief

The [app brief](../HYROX_APP_BRIEF.md) specifies coached and self-coached plan assignment, execution, filing and review. The [connected surfaces rule](../FORM_CONNECTED_SURFACES.md) applies to FORM, Forge, the site and Console. This is a scoped extension and audit brief, not working account sync or a new active study. Bridge Season HYROX-004 records the brief; HYROX-005 queues implementation audit after FORGE-002. Adrian remains the active delivery priority. FORM-iOS PR18 is draft at `d7556e8d` at inspection, targeting `forge/ship`; 56-test/unsigned Release evidence belongs to `0e0abce4`. Unlinked-account recovery, server deletion status, email/privacy, history/Console and installed acceptance remain open. Do not infer Adrian readiness from public HYROX publication.

**September 18 deployment retry:** production hosting was still serving the pre-doctrine Netlify deploy after the September 17 homepage/Method merge. This documentation-only main push intentionally retriggers the existing Netlify Git integration; it does not change the homepage, offer, intake, measurement, or campaign configuration. Production status must be verified from the resulting Netlify deploy record before calling the new landing experience live.

## Adrian Nutrition 01 v1.1 · final September 22 intake

Weekend restaurant meals replace meals rather than duplicate them. Five workday pasta portions and three freezer backups. Final liked foods and identity exclusions filed; unrelated same-name private details omitted. Product protein and exact NSF listing rechecked. No run/strength/native assignment change. Browser acceptance is attached to the completion branch run; final production verification follows release. Prior v1.0 was production-verified at commit 7ffdd90c129712ee8d300d3923672d27f46412f7 / deploy 6ab30e0f057a0a000874fe67. Physical-device check and actual nutrition response remain open.

### Nutrition 01 v1.2 copy refinement

Owner-directed edit: remove top navigation links and repeated coach-contact explanations. Use direct photo instructions. Preserve meal portions, dietary exclusions, food-safety and medical warnings; move supplement detail into a collapsed footer. Updated browser checks use the disclosure itself. This source note is not a production verification.


## September 23: Miami community-page functional repair

Bounded source repair: the shared Thursday schedule renders again; the Instagram note no longer overlaps; unbuilt email promises, the hidden email CTA and its readiness request are removed; body text is larger and the desktop sheet is wider; the existing coaching price and organization identity are represented consistently. Recurring event metadata reads the same schedule object.

Source acceptance is recorded in `docs/audits/MIAMI-FUNCTIONAL-V2-RECEIPT-20260923.json` and `tests/miami-community-schedule.cjs`. The release is not a new copy pass. Miami now has its dedicated `RUN MIAMI.` 1200×630 share card wired into page metadata and the share-preserve registry. HYROX keeps its current working share card; Speed That Endures and the homepage are unchanged. The personal Miami copy pass remains held for Brice's five answers. A successful branch check is not proof of a production deployment; verify the production commit before calling this live.

Acceptance note: the dedicated Miami regression and 71-page reading checks pass. The broad share suite fails on the same pre-existing Library snapshot mismatch on both base `84eed912` and the candidate. The Library file and original share test remain unchanged. This release does not claim the entire sitewide share suite passed.


### 23 September 2026 · Adrian nutrition delivery hold
- Nutrition companion v1.5.2: previous instructions withdrawn pending clinician review. See [release hold](../studies/ADRIAN-NUTRITION-HOLD-20260923.md). No private medical details published. Training app and imported reminders are not changed by this release.
- Gate: explicit coach-authorized replacement after individualized guidance. Use `python tests/adrian-nutrition-hold.py`; verify production before calling this live.

## Rebuilt Athlete body goal · 2026-09-23

Owner-approved aspiration revision: 185 lb target; 180–185 lb preferred range; 8–10% body fat aspirational. Visible study and embedded body record updated together. Measurements, completed work and native assignments unchanged. See `docs/studies/REBUILT-ATHLETE-BODY-GOAL-20260923.md`. Automated source/JSON/JavaScript checks run in the goal-update workflow; production and device verification remain separate release checks.


## October 4 · Commercial journeys and FORM morning

- Analysis, Strength, Contact, FORM House/partner Contact and the Plans shelf
  received a coherent real-photography/black-bone pass and clearer personal next steps.
- RPD confirmation, recovery, storage resilience and print delivery are covered
  by source/state/privacy checks and isolated browser purchase fixtures. See
  `docs/audits/COMMERCIAL-JOURNEYS-20261004.md` for release evidence.
- Stripe product name and Checkout appearance were aligned and read back; $79
  one-time price and entitlement identity are unchanged.
- `/form-house/mornings/` is a shareable single-Saturday concept: 5:50–10,
  easy 10K or longer routes, considered food/refreshments and comfortable time
  afterward. Venue/date/access/capacity are to be agreed, with no recurring promise.
- Purchase-access email source and private outbox are prepared, explicitly
  default-off until hosted credentials and controlled mail acceptance. Activation
  requirements are in `docs/publishing/RPD-PURCHASE-ACCESS-EMAIL.md`.
- October commercial actions and proposed ad tests remain in the private Console
  and action plan. No new budget, outreach, application or venue commitment was made.
- The existing result follow-up now includes permissioned Hope/José race photos
  and athlete-approved concise copy after verified results. Public results stay awaiting.
- PR206 and PR207 are published. All relevant managed browser workflows passed;
  tested SHA, deploy IDs, live route observations and remaining email/measurement
  gates are recorded in the commercial audit. A fresh public preview now starts
  at Week 1, and all four inquiry forms render without entrance-animation delay.


<!-- FORM-OBSERVATION-CONTINUITY-20261006 -->
## October 6: continuity and progress, owner approved

- Canonical José future sessions revised before public projection. October 8 remains recovery; October 13 is five continuous work miles, October 15 twenty controlled minutes if recovered, October 17 thirteen easy, October 20 eight continuous if ready. Completed evidence stays pinned.
- Method and athlete-report notes saved for José, Hope, Elijah, Simon, Anthony and Tinius. Other athletes' prescriptions were not mass-edited. Anthony's application is in the existing private coach record; no invented public study.
- Original Durability & Compression 20+8 and 20+12 found; 45 continuous belongs to separate Sustained Pressure. Archived options are not automatically assigned.
- Public study, canonical doctrine and existing related study pages aligned; preview source hash reviewed.
- App delivery requires normal coach-preview feed readback. Native physical-device appearance remains a separate check. Template weekly totals are not new mileage quotas; dated session instructions control.
- Record tested commit, production receipt and actual visual verification in the PR. No competing native implementation or device installation.

### October 20 · Homepage cinematic finish

PR 326 is merged and production-verified at 8b900b6b. Follow-up batch reduces competing headline scale, preserves brighter photographic detail, joins the black/bone track materials, matches the side-pocket image width to the carousel, introduces circular-arrow invitations, compacts the footer, and starts silent film earlier with live reduced-motion support. Corrects the canonical Study generator so SVG arrows survive production builds. Full configured build passed locally; browser preview and CI verification pending before the authorized release. No private athlete records or native app changes.

October 21 owner steering: homepage features José alone at eight continuous miles (53:54.5, 6:44/mi, October 20). Keep the paired six-mile archive intact. Freeze this homepage milestone until the December 5 Orlando result is verified; do not automatically replace it after intervening training sessions. Final public build/browser review and authorized production release remain the current batch.
