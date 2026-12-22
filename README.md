# Power Electric Supply site preview

## GitHub prototype deployment

- Live prototype: <https://corbinclark2006.github.io/pes-prototype-golden-circuit/>
- Source repository: <https://github.com/CorbinClark2006/pes-prototype-golden-circuit>

The complete source is maintained separately from the public Pages export.
The deployment workflow publishes only the website's route inventory, compiled
journey, page styles/scripts, local fonts and copied public assets. Employee
spreadsheets, environment files, dependencies, tests, reports and original
photo source files are not included in the deployed artifact. Private workspace
data and generated test output are also excluded from Git.

Push to `main` to publish through the GitHub Pages Actions workflow. To reproduce
the project-path export and verify it locally:

```sh
PAGES_BASE_PATH=/pes-prototype-golden-circuit/ node site/export-pages.mjs
PAGES_BASE_PATH=/pes-prototype-golden-circuit/ node site/verify-pages.mjs
```

The exporter recreates only `_site/`. It adjusts root-relative paths for GitHub's
project URL, normalizes copied query-version asset names and includes missing
public WordPress runtime chunks and the retained original background video.
The export disables the copied WPForms analytics script rather than sending
prototype viewing events to an unavailable WordPress endpoint. No analytics
service is added. Source artwork licensing/attribution remains published.

The public prototype is a static design handoff, not a WordPress backend.
Navigation, search, manufacturer filtering and the 2D animation run in the
browser; the legacy 3D journey remains available by query parameter.
Live accounts, pricing, form delivery and brochure PDFs still require developer
integration. Original backend requests may fail normally; no fake account,
quote, submission or download success is generated.

The home page opens with an animated 2D data-center power-path overview. The
earlier Three.js journey remains intact and can be opened at
`/?experience=3d`; the original public-site content remains available at
`/original-home.html`, alongside the original page routes, styles, scripts, and
accessible assets.

## Unified copied-site design

### Product catalogs

`/equipment-packages/` presents the 26 equipment types supplied in the
PES Equipment Packages materials, grouped into electrical distribution, modular
power, backup power and resilience, and data hall and cooling. Each product has
a crawlable detail page with its supplied description, configurations, RFQ inputs,
related equipment and a sales email action. Overview cards use the first sentence
of the supplied descriptions; full wording remains on each detail page.

`site/equipment.json` contains public editorial fields only. Internal sourcing
worksheets, unverified manufacturer candidates and purchasing notes were not
imported or published. The 27 supplied WebP images live in
`site/assets/equipment/`; they are representative supplied artwork, not newly
licensed stock or evidence of installed PES projects. OEM/image permissions and
final model selection remain production-handoff responsibilities.

`site/product-pages.mjs`, called by `node site/build.mjs`, rebuilds the equipment
pages, Components, and Line Cards. Components combines the original line-sheet
items with circuit breakers, cross-listed equipment, and Value-Added Services.
Cross-listed equipment resolves against `site/equipment.json`, so details and
routes don't need to be maintained twice. Product groups and service copy are
defined in `site/components.mjs`. The original `/pes-line-sheet/` and its
four anchors remain intact.
Components also covers the critical-power, filtering, surge-protection,
energy-management and distribution categories in the supplied two-page
Data Center Product Card. Manufacturer lines are grouped using the categories
in the approved Active Vendors workbook; individual product-to-brand
associations are not inferred where the card does not provide them.
`site/component-images.json` maps the ten inherited component thumbnails and
three breaker families to local, product-specific manufacturer photos. The same
replacements are applied to the original line sheet during builds. Source URLs,
copyright owners, extraction details and actual output dimensions are recorded
there. These are representative category photos, not confirmed PES SKUs or new
manufacturer-directory entries. Manufacturer reuse permissions remain a
production-handoff requirement; these photos are not openly licensed stock.
The images are trimmed and downsampled, never upscaled or AI-enhanced. The
manufacturer logos on selected component photos have been retouched or cropped.
The line sheet also uses representative equipment images and original
illustrations for harmonic filters, surge protection and energy meters.
Their displayed height is capped to preserve at least 2x source resolution.
Homepage, header, mobile navigation and footer link Equipment Packages to the
new hub while PES Line Sheet resource links retain the original destination.
`site/vendors.json` is the canonical vendor list, transcribed from the
**Active Vendors** sheet in `PES Active Vendors 121626 (1).xlsx` (December 16,
2026). Only the 52 non-red brands are included. The seven red-highlighted
entries are excluded; the broader PES Vendors sheet and internal matched PO
vendor names are not published. `site/vendors.mjs` builds the directory and
validates homepage logo selections against this list. The homepage count,
featured logos, marquee, brand highlights and company-profile list share that
source. Run `node site/build.mjs` then `node homepage/build.mjs` to regenerate
the directory, search and homepage. PowerBar's dedicated Copper product
information and tools remain separate from the third-party vendor directory.
The homepage's 18-second source animation plays at 1.25x speed (a 14.4-second
loop); reduced-motion visitors still see the static poster.

`site/line-cards.mjs` maps the existing online resources to Line Cards.
To publish an approved PDF, add it under `site/assets/`, set the entry's `pdf`
path (and optional authentic `preview`), then rebuild. The site validates the
PDF signature and only renders download links for configured files. The Copper
page and E-House detail use the same registry. Copper calculator links lead to
the PES `/calculator/` holding page; it explicitly states that stock, pricing
and quotes are not connected. The Copper information page remains on PES, with
a separate button linking to PowerBar Copper.

### Future account portal administration

The intended location for internal tools is an Admin section within the account
portal, visible only to authenticated administrators. Planned areas are Price
Management (copper, fabrication, tariff and logistics), Stocks (dimensional
quantities), Size Selection, Companies (customer margins), User Quotes,
Signup Requests / Pending Approvals / Members, and Portal Invitation.
These are a future integration specification, not working tools in this static
site. The existing copied routes contain only logged-out snapshots; they do not
provide an admin portal or protect a real backend. Do not rely on hiding links
or client-side checks for authorization. The production integration must use
server-side authentication and role checks on every page, API and mutation,
and must connect the existing pricing, inventory and customer data services.
Sign-in and staff administration remain unavailable in the static preview.

### Components destination (earlier correction)

The Components division now has a dedicated `/components/` landing page instead
of linking to Manufacturers. Homepage photo/CTA, secondary navigation, desktop
mega-menu, mobile navigation and footer all use that destination. Manufacturers
remains a separate directory. The new page reuses existing protection/safety
and cabling/connectivity product names and descriptions from the line sheet,
with working links to its detailed groups. Search includes the new page.

### Developer handoff presentation

Visitor-facing development notices are removed: brochure buttons no longer
include "Preview only - PDF not connected," forms open without a static-site
banner, and the logout page uses neutral browsing copy. This supersedes older
notice descriptions below. Business information and source attribution remain.

The brochure buttons are still deliberately disabled; developers must connect
real PDFs before launch. POST forms retain their original fields/actions, but
the local guard prevents sending personal data to an unavailable backend. An
attempted submission displays a normal failure message with PES phone/email,
never a simulated success. Authentication, uploads and delivery still need the
production backend. These implementation limits belong in the handoff documents,
not in the initial page design.

The homepage design now extends to all 42 copied pages (including legacy
homepage aliases and restricted/account pages). A shared header, search,
mobile menu and footer use the same local Anton/Barlow fonts and
white/black/gold palette. All existing routes remain.

### Current homepage animation: From Plant to Plug®

The homepage plays an 18-second, 1920 × 1080, 30 fps 2D cutaway film.
The generation plant and its transmission feed appear first, followed by the
utility and backup yard, electrical room, and IT hall. A continuous gold
trace follows normal power to the racks; backup generation and UPS
batteries are shown as separate branches. The final state holds, then dissolves to an identical black
endpoint for a seamless loop. This is a conceptual arrangement, not a one-line
engineering design.

The player uses muted, inline autoplay with WebM and H.264 MP4 sources and a
completed-state JPEG poster. Reduced-motion preferences pause playback and
show the poster instead, including live preference changes. The headline and
CTAs stay left of the film on desktop and stack above it on smaller screens.
Touch scrolling remains enabled over the film. The Our Manufacturers CTA
scrolls to the logo marquee with clearance for the sticky header. Assets in
`site/assets/animation/` are copied and prefix-rewritten by the Pages export.

The original Three.js scene and its source are preserved at
`/?experience=3d`. It starts at the transformation stage and loops to the data
center at 2.25x, skipping the earlier generation, transmission and substation
chapters (`loopStart` = 38s of the 101s timeline; earlier route geometry stays
in the world). Per-stage titles remain replaced by one fixed "From Plant to
Plug" headline. The 3D canvas explicitly restores `touch-action: pan-y` after
OrbitControls initialization so a vertical page gesture is not captured.

The Data Center page moves its interactive "One partner for the entire power
path" diagram directly under the hero at runtime (`site/site.js`); the copied
HTML is unchanged. Homepage sections below the divisions gained a black
navigation strip, framed product imagery (a swipe carousel on phones), white
manufacturer tiles and restrained entrance reveals. Nothing was removed.

### Current header spacing and journey controls

The shared header now gives search and navigation more space: 144px desktop,
104px tablet and 136px phone, with the mobile search on its own full-width row.
The gold top strip and hide-down/reveal-up behavior remain. Copper, Components,
and Equipment Packages link directly to their landing pages. The **More**
disclosure lines up with them and contains Manufacturers, Data Center,
Services & Support, Resources, and About Us. The mobile menu lists the three
divisions first.
The 2D homepage section is in normal document flow, so users can continue
scrolling down from it on phones.

The 3D scene no longer runs by default. Its renderer, model, camera rail,
lighting, and controls remain available through the `?experience=3d` query
parameter. This mode is retained for comparison and rollback.

### About Us and Our Team

The **About Us** group under **More** in `site/header.html` links to Our Story
(`/company-profile/`), Our Team (`/our-team/`), and Careers (`/careers/`).
The phone menu shows the same three links under an About Us heading.

`/our-team/` is a new page (`our-team/index.html` shell plus
`site/partials/our-team.html`). Until team profiles exist, it repeats the
original company-profile highlights and a "Team profiles coming soon." band
with the sales phone number and email address. To add people later, replace
that band in the partial. Employee bio source files are never published.

### Copper bus bar specification layout

The copper page's specifications, Material & Finishes and Ideal For blocks
use CSS-only spec-sheet styling in `site/catalog.css` (`.pes-bb__*`). Values
sit in a ruled strip with gold markers, finishes form a label/value table, and
applications are gold-edged tiles. It collapses to three columns on tablets
and two on phones. The copy is unchanged.

### RS-inspired catalog redesign

The shared header now has a logo-only identity, a permanently visible search
field, a short desktop navigation and a **More** mega-menu. The menu
opens on mouse hover or native keyboard/click interaction; touch navigation
remains a native disclosure. A gold top strip separates the header from the
page. Navigation hides
after downward scrolling and returns after a small upward scroll; open menus,
search and focused controls keep it visible. The homepage retains its original
86px/70px layout space so the protected scene does not change size. Search uses the existing real-page index, with
explicit empty/error states, keyboard dismissal and an accessible results panel.

Nine public information pages now use image-led split heroes, gold copy panels,
black contextual navigation and source-derived descriptions. Product groups use
white/black section changes rather than identical bordered cards. The company
profile pairs its retained text with industrial photography. Contact, careers,
manufacturer filtering, resource tools and original technical details remain.
The three homepage divisions are still immediately below the protected scene.

The layout references are [RS services and solutions](https://us.rs-online.com/services-and-solutions/)
and [PowerBar Copper](https://powerbarcopper.com/). Only structure and brand
typography informed the redesign; no RS copy or proprietary images were used.
The UI palette is white, black and the existing PowerBar gold `#D4AF37`.
Photographs retain their natural colors, except the monochrome profile hero.

New openly licensed contextual photographs include an unbranded server-cabinet
crop, an electrical substation and a copper-busbar installation. They are illustrative,
not PES facilities, products or endorsements. Source, author, license, native
dimensions and derivative details are recorded in `site/assets/image-credits.json`.
Visible photo links and the footer lead to `/image-credits.html`, including
attribution and same-license derivative downloads. Existing PES product imagery
is retained separately; it is not represented as newly open-licensed material.

Black and gold content sections paint to both viewport edges while their text
stays aligned to the content grid. Nested service headings, technical labels
and emphasized CTA text inherit readable surface colors. Regression tests
measure text/background contrast and rendered left/right edge pixels.

Copper and RMU pages, plus every equipment item on the line sheet, show native
disabled **Download product brochure** buttons. The line sheet also has a
collection-level preview near the footer. Each explicitly states
**Preview only - PDF not connected.** These demonstrate the required document
placement; no PDF download, fake link or successful action is simulated.

The user explicitly authorized redesigning the homepage header too. Only that
header's DOM content and scoped styling are replaced; its original 86px/70px
height is retained. The scene, camera, effects, controls and viewport remain
unchanged, and all 26 protected source/build files match their prior hashes.

`site/site.css` applies page styling only under `body.pes-page`; shared header
rules target `#pes-site-header`. Original content, images, field values,
form actions and scripts remain in the copied documents. The RMU brochure
is reflowed rather than scaled as fixed artwork. Image-only company and
location information is re-typeset from the original slides/contact details;
the original company artwork remains available in a disclosure.

Five broken copied links now use existing equivalents: the calculator login
goes to `/login/`, the data-center products link to `/pes-line-sheet/`, and
three old-prefix datasheet links to `/datasheets/`. Their original URLs remain
recorded in `data-pes-original-href`.

Search lazily loads a local index of 17 public destinations, built from real
page content, not an invented catalog. Restricted/admin pages are not indexed.
Search reports unavailable/empty states explicitly. Mobile navigation and
all page content work without JavaScript; authentication, submissions,
uploads, stock/pricing and quote downloads still require the original backend.

After editing homepage partials or the shared shell, build in this order:

```sh
node site/build.mjs
node homepage/build.mjs
```

The site builder uses the existing Playwright/Chrome installation for DOM
parsing at build time; no browser library is shipped to site visitors.
Edit `site/header.html`, `site/header.css`, `site/catalog.css`,
`site/page-heroes.mjs`, `site/site.css`, `site/site.js` and the company-profile
partial rather than generated header/footer blocks. `site/routes.json` is the
generated complete inventory. Content-preservation hashes are test fixtures,
not page content.

```sh
node journey/node_modules/@playwright/test/cli.js test --config site/playwright.config.cjs
```

## Complete redesigned homepage

### Responsive design cleanup

The shared design layer now corrects nested source-font conflicts, repeated
page titles, low-contrast labels and text over photography. Contact and careers
use composed desktop columns and single-column phone layouts; original fields,
country selectors, notices and submission safeguards remain intact.

On phones, homepage featured products use image-and-copy rows; line-sheet
photographs sit above full-width product copy. Embedded source artwork is never
enlarged past its real pixel dimensions. Narrow manufacturer directories use
one column and word-boundary wrapping rather than broken names. The footer uses a
compact two-column reading order with full-width contact information. The
calculator's plating/units and three distinct shape references are grouped
compactly; its table has keyboard focus and a horizontal-scroll instruction.

Long technical data-center sections and secondary resource introductions use
native disclosures as a progressive JavaScript enhancement. All original
headings and paragraphs remain in the DOM; without JavaScript they are fully
expanded. Original data-center selection controls are unchanged. Retained
homepage-copy carousel controls use "Previous" and "Next" instead of arrows.
The shared header marks only one current destination per navigation when two
labels share the same source page.

Regression checks cover real image/copy bounds, readable column widths, form
placement, visible career descriptions, distinct calculator shapes, actual
text/surface contrast, keyboard disclosures and every copied route at desktop,
tablet and phone widths.

The 3D scene's renderer, models, camera rail and lighting are unchanged; the
authorized loop, speed and headline changes and the header exception are described above.
The new editorial content
is a static sibling below the application, not part of the Three.js renderer.
It introduces Copper, Components and Equipment Packages together immediately
after the experience. The compact photo/heading/link overview fits within one
viewport after the hero at tested desktop and mobile sizes, including 320px.
Each links directly to the existing PES page.
Featured solutions, the manufacturer network, mission-critical positioning,
project process, tools/resources, sales/BOM support and a complete footer
follow the divisions. A secondary navigation lives below the protected
experience and after the division overview. The shared header now matches the
rest of the site.

The current below-experience design follows PowerBar Copper: locally hosted
Anton headings, Barlow body text, white `#FFFFFF`, black `#000000`
and gold `#D4AF37`. Font-family names are isolated to the homepage, with OFL
licenses alongside the local WOFF2 assets. There are no decorative arrows,
micro-labels or long individual division introductions. Useful product facts,
resources and original contact/BOM pathways remain accessible.

The introductory "What powers your project?" heading is removed. A small,
dependency-free `homepage/transitions.js` module adds once-only fade/lift
entrances, with restrained image and link hover transitions in the scoped CSS.
Keyboard focus cancels an entrance immediately; reduced motion disables it.
Content is visible by default and remains available if JavaScript is unavailable.
Product frames use consistent 4:3 proportions: photographs fill the frame,
while equipment images remain uncropped. Larger original photos are delivered
with responsive sources up to 1600px. The verified RMU and switchboard sources
are smaller; their rendered size is limited rather than inventing detail by
upscaling. Featured-image tests verify at least 2x native-pixel density.

Edit the reusable HTML partials in `homepage/partials/` and scoped styles in
`homepage/divisions.css`. Build the static content into the root home page:

```sh
node homepage/build.mjs
```

This needs no installation or new runtime dependencies. The builder checks
local image/destination paths, same-page and destination anchors, and changes only the marked
homepage block. Do not edit the generated block directly. New CSS is scoped
to `#pes-home-content`; the sole outside rule hides the old empty placeholder
below, not inside, the protected experience.

The complete below-experience content remains usable without JavaScript or WebGL. Responsive WebP
copies of existing site images are local, lazy loaded and dimensioned.
The Copper Calculator link retains the original login/quote-validation
requirements. Forms and authentication retain the static-preview limitations.
The original BOM recipient, subject and project fields are retained; users
attach their BOM in their email app. No upload or delivery is simulated.
The copied calculator had one malformed inline form-construction statement;
that syntax was repaired and its row add/remove controls were browser-tested.
Server-backed stock/pricing, login and quote downloads still need WordPress.

The manufacturer section reports 185 named directory entries, rather than
repeating the original bracketed "[200+]" claim without confirmation.

Six featured white tiles keep the major brands on their own (Eaton, ABB, 3M,
Leviton, Danfoss, Amphenol). Below them, a full-width white band loops 14 grayscale
logos from right to left: Eaton, Service Wire, PowerBar Copper, Burndy, Amphenol,
ABB, Brady, Danfoss, IEWC, Kingspan, Sprecher + Schuh, WAGO, 3M and Leviton.

The band pauses on hover and keyboard focus. Its duplicate track is hidden from
assistive tech. With reduced motion, it becomes a static row that scrolls
horizontally.

Logo sources:

- **Wikimedia Commons (public domain):** ABB, Danfoss, Amphenol, Kingspan, Brady
  and WAGO.
- **Each company's own website:** Service Wire, Burndy, Sprecher + Schuh,
  PowerBar Copper and IEWC.

Service Wire and PowerBar ship white wordmarks, so they were recolored dark. The
IEWC mark is a cropped raster.

To remove a brand such as ABB, delete its tile and its two `<li>` entries in
`homepage/partials/network.html`, then run `node homepage/build.mjs`.

The [content and route map](./homepage/CONTENT-ROUTE-MAP.md) documents sources,
all existing routes, image provenance and integration boundaries.
Run the isolated homepage browser checks using the existing test dependency:

```sh
node journey/node_modules/@playwright/test/cli.js test --config homepage/playwright.config.cjs
```

## Run locally

From this directory, run:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open <http://localhost:8000/>. A web server is required; opening the HTML files
directly will not resolve root-relative links correctly. The command binds to
the local machine only; do not expose this directory publicly as it also
contains workspace files that are not part of the site.

## Develop the homepage animation

The film's editable deterministic canvas source is
`animation/datacenter/index.html`. Re-render it with
`node animation/datacenter/render.mjs` (Chrome and the project's Playwright
installation required). The renderer steps the scene at 30 fps and pipes frames
to ffmpeg, then writes MP4, WebM and a JPEG poster to
`site/assets/animation/`. Set `FFMPEG_PATH=/absolute/path/to/ffmpeg` to override
the renderer's local ffmpeg default. Rendering requires libx264 and libvpx-vp9;
no generation service, external artwork or runtime rendering library is used.
Then rebuild with `npm --prefix journey run build && node homepage/build.mjs &&
node site/build.mjs`. The player retains ordinary vertical page flow.


The source is in `journey/`. Install dependencies with `npm --prefix journey
install`, then run `npm --prefix journey run build` to type-check and generate
the static assets used by the home page in `journey-build/`. The 2D markup is
in `journey/src/experience-2d.ts`, its responsive motion and layout are in
`journey/src/style.css`, and the retained 3D implementation is in
`journey/src/scene/`. The `/?experience=3d` query selects the 3D comparison
mode. Run `npm --prefix journey run typecheck` for a standalone type check.

Run `npm --prefix journey test` with Node.js 22.18+ to test chapter timing,
pause/seek/restart, route continuity, camera movement, and portrait/desktop
framing, category coverage, product links and mobile quality settings. Run
`npm --prefix journey run lint` for ESLint. The scene uses Three.js, a
deterministic multi-stop timeline and a pulse-following camera director rather
than a separate animation dependency.

For repeatable Chrome, Firefox, WebKit and mobile-sized WebKit checks:

```sh
cd journey
npx playwright install webkit firefox
npm run test:browser
```

These are developer test dependencies, not visitor requirements. The Chrome
project uses an installed Google Chrome browser. Playwright starts a local
preview server if one is not already running. Ordinary Safari use does not
require remote automation, developer settings or browser extensions.

## Retained 3D cinematic journey

Open `/?experience=3d` to view the preserved 3D scene. It plays automatically
at 2.25x, looping the 63-second transformation
to data-center span (about 28 seconds), except when the device requests reduced
motion. The only overlay is the fixed "From Plant to Plug" headline with the
POWER logo, at the bottom left; it fades in once when the scene is ready.
(Historical: the full cycle was 1 minute 41 seconds with per-stage titles.)

Title cues follow the pulse's route rather than the camera chapter clock.
Connecting feeders belong to their destination section: the transformer
primary cable, secondary busduct, critical-room feeder and UPS output feeder
start their corresponding section labels. The data-center label starts at
the pulse's actual crossing of the framed entrance, not the later camera
crossing or chapter boundary. The eight cue starts are approximately
0, 13, 26, 32.753, 41.985, 51.235, 71.147 and 85.447 seconds.
`journey/src/scene/title-cues.ts` derives these from the electrical route and
its monotone timeline mapping; they are not hard-coded playback delays.

Space toggles
playback and the left/right arrow keys change chapters when no control has
focus. The navigation above the animation remains available. All introductory
copy, product overlays, disclaimers, chapter controls and the product library
are removed from this presentation. The three new divisions sit beneath it
in a separate, isolated homepage section.
Product data and the scene's reusable inspection API remain in the source.
After the final rack
connection, a brief fade through black returns directly to generation.
There is no full-site zoom-out or aerial return.

Manual exploration and product selection are not exposed in the minimal
presentation. Original product pages remain accessible from site navigation.
The timeline does not advance in a hidden browser tab or while the scene is
outside the viewport.

### Layout, pacing and electrical representation

The site is a folded campus rather than an equipment parade: an outdoor
receiving yard, a transformer court, a perpendicular LV lineup, a UPS/power
room, a separate generator/battery service bay, and a data hall alongside the
distribution room. Cabinet fronts face service aisles. Broad ground pads,
platforms, the shared foundation and the data-hall floor slab are omitted
to keep the installation airy. Equipment feet, cabinet plinths, mounting
flanges and narrow structural skids remain part of the equipment.
The data hall has side/rear walls, a ceiling, overhead light details and
a wide framed entrance. The busway turns around the outside wall and enters
through this opening; the camera crosses the threshold into the rack aisle.
There is no replacement floor platform. Inspection of the hall uses an
interior aisle view rather than looking at an opaque exterior wall.
The route's repeated hooked posts are replaced with fewer below-duct
supports, and the standalone busway frame stays below the conductor level.
The data-hall ceiling crossbars and hangers are retained.
Equipment positions, rotations and transformed connection anchors are
centralized in `journey/src/scene/layout.ts`; typed cable, bus, internal and
magnetic runs are defined in `route.ts`.

The 101-second cycle has no automatic equipment holds. Positive-speed
monotone interpolation matches pulse speed at chapter boundaries rather than
stopping at equipment or accelerating from rest on every connection. The camera
follows a continuous third-person-style rail: an elevated conductor chase,
side arcs around large equipment, a power-room tracking move and a low
center-aisle entry. Centered temporal filtering anticipates turns instead of
snapping the look-at target or chasing a new offset on each equipment change.
The rail is pulled 25% closer to the pulse; data-hall height remains below
overhead distribution. The camera keeps following through the rack connection,
then resets to generation while the 3D image fades through black (0.8 seconds
on each side). A fresh pulse begins on the next cycle. No reverse-flow or
load-to-turbine electrical connection is implied. Pause, manual inspection, reduced-motion
preferences and offscreen rendering suspension still take precedence over
automatic movement.

`focus-lighting.ts` applies a pulse-centered, per-fragment black falloff to
equipment, the data-center envelope, conductors and energy effects. Surfaces are fully
visible within 3 scene units and fade smoothly to black at 9. This creates a
moving visibility pool rather than camera-distance fog that would reveal
unrelated nearby equipment. Neutral key/rim lighting and a camera-mounted
white fill keep local grey equipment legible; the gold point light is
restrained. Manual inspection uses a larger pool centered on the selected
equipment or orbit target, and does not inherit the loop fade.

`camera-space.ts` builds collision envelopes from equipment and support
geometry before batching. The cinematic path is regression-tested at 60 Hz
across five aspect ratios, with a 0.45-scene-unit camera buffer, bounded
turning/acceleration, nonzero camera speed and pulse framing through the
complete outbound route. The loop reset is an intentional hidden cut, not
a camera flight through the infrastructure. Equipment selection routes around
obstacles; manual orbit/pan/zoom is constrained against solid volumes.
Explicit timeline seeks cut directly to a safe pose instead of interpolating
through unrelated equipment. These are visualization clearances, not
electrical working-space specifications.

- Three overhead phases attach to insulated supports and terminate at the
  receiving gantry; gold selects one illustrative phase.
- The receiving-bay route passes through the closed disconnector, down into
  the breaker tank and out through metering and cable terminations. It does
  not short across the breaker bushings.
- GIS uses bottom cable entry and a common internal switching bus.
- Transformer primary and secondary leads are separate. No conductor is
  rendered through the magnetic transfer; gold field rings are a schematic
  cutaway, not exposed windings.
- The auxiliary panelboard and RPP are separate branches. The main selected
  route is switchgear -> normal-source ATS -> UPS -> PDU -> busway -> rack.
- The UPS cabinets represent sections of one system. Batteries connect to
  the conceptual DC link; the generator's alternate-source terminal remains
  distinct from the ATS load terminal.
- The final route follows supported busway, a tap-off and a rack cable whip.
  The enclosed aisle busway and tap interior use dashed cutaway flow so the
  pulse stays visible from the aisle. The whip leaves the underside of the
  tap box. Exposed bus bars and open-sided busway are illustrative cutaways.

Solid gold denotes a selected external connection; dashed gold denotes a
schematic internal path. The pulse is an educational energy-flow marker, not
electron drift, propagation speed or a simulated switching study. Utility
transformation, voltage classes, neutral/grounding, bypass systems and actual
electrical clearances require a project-specific engineered design.

## PES product discovery

`journey/src/products.ts` is the centralized category, stage and equipment
catalog. Each stage and equipment record supplies its stage ID, equipment
name, short description, technical explanation, associated category IDs,
offering status, procedural-model references and website URL. Confirmation
refers to the user-supplied PES category research, not model certification.

The minimal home does not render product-discovery panels or a library.
The centralized catalog and `JourneyScene.inspect` API remain available for
future integration. Context-only generator and battery models have no PES
categories or equipment sales action. Related data-hall categories refer to
power delivery, not the contextual server racks.

The page shell loads separately from the Three.js renderer. Loading, download
failure, unavailable WebGL and context-loss states are explicit; fallback links
to the original website and Contact Sales remain available without a renderer.
An initial HTML product gateway also remains usable if JavaScript is disabled
or the application itself cannot download; visitors do not need to change
browser settings to reach products or contact PES.
Mobile rendering uses fewer particles and route segments, a lower pixel ratio,
and touch-friendly playback. The reusable scene retains orbit/pinch controls
for future manual exploration. The data hall has distance-based high/low
detail representations. Batched geometry is indexed to reduce duplication.

The procedural models are conceptual representations, not product-specific
models or technical specifications. Catalog metadata distinguishes contextual
infrastructure from PES categories. Generator and battery connections are
shown as separate branches, not as series-connected loads on the main route.
The single highlighted route is illustrative, not a phase-accurate electrical
schematic. No manufacturer approval, ratings, storage capacity, transfer
sequence, or engineering validation is implied.

Individual scene components, asset metadata, the cable route, camera director,
and playback timeline are isolated under `journey/src/scene/` for replacement
or refinement. Static surfaces are batched per equipment; geometries,
materials, glow textures, environment maps, controls, observers, and rendering
resources are released when the experience is disposed. This build uses local
procedural geometry, not an external AI generation service or approved
manufacturer CAD assets.

See [the final implementation and validation report](./PES-EXPERIENCE-REPORT.md)
for measured results, remaining release checks, asset requirements and
homepage-only production integration instructions. This local build is not
a deployment to the live WordPress site.

## Limitations

This is not a WordPress installation. Forms, account authentication, private
content, live pricing, and other features that require a server or database
cannot work in this static preview. POST form submissions are disabled to
avoid accidentally sending preview data to the live site. Some external
resources and links may still require an internet connection. Restoring those
features requires the original WordPress application, plugins, and database
or a replacement backend.
