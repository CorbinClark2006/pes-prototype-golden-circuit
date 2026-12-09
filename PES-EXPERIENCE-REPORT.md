# PES electricity journey: implementation and validation

Updated: December 9, 2026

## Current homepage animation and mobile scrolling

The homepage now opens with a real, silent, looping 2D video rather than the
seven-card HTML diagram. “From Plant to Plug,” the mission-critical subtitle
and both CTAs remain. A flat-fill, thin-line isometric data center assembles
block by block: slab, cutaway shell, utility switchgear, transformer, standby
generator/ATS, switchboard, UPS/batteries, rack rows, busway tap-offs, aisle
containment and cooling. Gold power traces illuminate the rack LEDs before a
hold and black-to-black dissolve. The generator is a separate standby branch;
batteries connect to the UPS DC side. This remains a conceptual topology.

The deterministic canvas scene is in `animation/datacenter/index.html`.
Re-render using `node animation/datacenter/render.mjs`; set `FFMPEG_PATH` for
a different ffmpeg install. Outputs in `site/assets/animation/` are 16 seconds,
1920 × 1080, 30 fps: H.264 MP4 (~1.1 MB), VP9 WebM (~1.2 MB), plus a completed-state
JPEG poster. No paid generation service or external artwork was used.

The responsive player is right of the copy on desktop, below it on tablets and
phones. It uses autoplay/muted/loop/playsinline and no controls. Reduced-motion
preferences pause the video and reveal the completed-state poster, including
when changed live. Section/video use `touch-action: pan-y`; the film cannot
capture pointer gestures. The normal-flow boundary still exactly meets the
following homepage content. The retained Three.js route is `/?experience=3d`.

Validation passed: homepage 76/76, retained journey 36/36 and copied-site
192/192 browser tests across Chrome, Firefox, WebKit and mobile WebKit;
27/27 journey unit tests; ESLint; all three production builds; and the
project-prefix Pages verifier (73 documents, including all three video assets). Updated
assertions cover video sources, poster decode, muted inline looping, actual
playback advancement, reduced-motion pause, mobile scrolling and legacy 3D.
Eight timeline frames and 1440/820/390px screenshots were reviewed; frame zero
and the final frames are identical black for a seamless reset.

## Status

### Supplied equipment catalog and on-page Components products

Integrated all 26 supplied equipment records into a new `/equipment-packages/`
hub and individual crawlable detail pages. Preserved supplied descriptions,
configurations, RFQ requirements and related-product relationships. Overview
cards use source-derived opening sentences rather than full text blocks.
Imported all 27 supplied WebP images without upscaling the source files.
Public data excludes internal sourcing/approval worksheets and unverified OEM
candidates. Supplied equipment imagery is representative; production requires
approved model selection and image permissions.

Components now displays ten individual product cards directly on the page,
with exact original names, technical tags, descriptions and product artwork:
six protection/safety products and four cabling/connectivity products. The
earlier category-summary layout is superseded. Both catalogs retain styled,
disabled brochure controls until real PDFs are supplied.

Updated homepage, header/mobile navigation and footer Equipment Packages links.
The original PES Line Sheet, original anchors and manufacturer directory remain
available. Search includes 45 public destinations; export covers 72 documents.
No journey source or compiled 3D asset was modified.

Validation includes exact source-content comparison for all ten Components
products, all 26 supplied equipment descriptions/configurations/RFQ lists and
related links, desktop/tablet/390px/320px layouts, product image loading, email
quote actions, search navigation, original route/content preservation and
project-prefix export checks. Focused catalog checks pass across Chrome, Firefox,
desktop WebKit and mobile WebKit. Export verification reports no missing local
assets or uncaught browser errors across all 72 documents.
Final focused run: 32 catalog checks across four browser profiles, 16 original-site
Chrome integration checks, and six homepage division checks passed. Shared builder
lint and diff whitespace checks passed. An independent visual review led to tighter
native-resolution Components image frames, compact mobile equipment listings and
a sticky category menu. Its overlap with the returning header was fixed and is
covered by actual header/menu/target-heading bounding-box assertions in all four
browser profiles.

### Components destination correction

Added `/components/` as a dedicated division landing page, separate from the
manufacturer directory. Updated both homepage entry links, secondary navigation,
desktop mega-menu, mobile menu and footer. The page reuses existing source
protection/safety and cabling/connectivity product categories and descriptions;
its detail links resolve to the original line-sheet groups. Manufacturers
remains independently accessible. Search indexes the new Components page.

Verification: 12 focused checks passed across all four browser profiles, plus
24 Chrome site regression checks and six homepage checks. The project-path
export now verifies all 45 documents, including 3D startup, search and navigation,
without missing local assets or uncaught errors. The builder excludes `_site/`
so generated exports cannot be mistaken for additional source routes.
An independent visual review identified a CTA blending into the black
connectivity section. Its button now uses white/black with gold hover/focus
feedback; the readable surface colors are covered by the focused tests.

### GitHub repository and live prototype

- Published the complete website source to
  <https://github.com/CorbinClark2006/pes-prototype-golden-circuit>.
- Hosted prototype:
  <https://corbinclark2006.github.io/pes-prototype-golden-circuit/>.
  The Pages workflow republishes the public artifact on pushes to `main`.
- Source includes the static routes, shared builders/styles/scripts, journey
  source and compiled renderer, tests, licensing and handoff documentation.
  Employee data, spreadsheets, environment files, dependencies and generated
  test artifacts are excluded. The initial 575-file source staging check found
  no prohibited paths or known credential patterns.
- The allowlisted Pages exporter handles the project URL prefix and copied
  query-version filenames, localizes original-host runtime assets, bundles seven
  missing public runtime chunks plus the original legacy background video, and
  omits the copied form-analytics script. It does not modify the working
  scene renderer or pretend WordPress services exist.
- The deployed artifact contains 422 public files, including all 44 documents.
  Live browser checks visited all documents and verified 3D startup, search,
  internal navigation, and no uncaught errors or missing local assets.
  Additional live checks at 1440px and 390px confirmed moving 3D playback,
  removed pause control, no horizontal overflow and no PDF-preview notes.
- Retained WordPress AJAX requests remain an explicit static-host limitation.
  Authentication, pricing, form delivery and brochure PDFs still require the
  developer's production integration; no fake successful responses were added.

### Developer handoff: remove visitor-facing preview notices

- Removed the PDF-not-connected notes from hero, equipment-item and collection
  brochure controls. Kept their existing design and deliberately disabled state;
  no fake download or destination was added.
- Removed automatically inserted static-site banners from all POST forms.
  Their original controls/actions and local submission guard remain. Attempting
  to submit now shows a normal failure message with PES contact details rather
  than developer-facing implementation language or a false success.
- Replaced the logout page's static-preview explanation with neutral browsing
  copy. Its one intentionally changed paragraph is explicitly accounted for in
  the source-preservation test; the historical baseline was not regenerated.
- Scanned the homepage and all 42 copied documents for visible preview notices.
  Product/business text, legal image attribution, ordinary login requirements,
  search, calculator behavior and protected 3D presentation remain unchanged.
- Developers must connect brochure PDFs, authentication and form delivery
  before launch. These requirements remain documented here, not displayed
  as annotations on the initial visitor-facing layouts.

### Latest authorized change: From Plant to Plug loop and Data Center diagram

- The journey now opens on the transformation stage and loops transformation ->
  data center at 2.25x speed. One fixed bottom-left headline, "From Plant to
  Plug", with the POWER logo replaces per-stage titles. Renderer, models, camera
  rail and lighting are unchanged. The earlier protected-file hash baseline is
  intentionally superseded for the wrapper and timeline files.
- The Data Center power-path diagram is moved directly below the hero at runtime.
- Homepage polish: black navigation strip, framed featured products (phone
  carousel), white manufacturer tiles, entrance reveals; no content removed.
- Manufacturer logos: six featured tiles plus a looping 14-logo marquee (right
  to left, pauses on hover/focus, static under reduced motion); sources listed
  in the README.
- Verified: 27 unit tests, lint, typecheck, 32 journey browser checks, 68
  homepage browser checks and the full site suite across Chrome, Firefox,
  WebKit and mobile WebKit.

### Latest authorized change: remove pause button and open up the header

- Removed the visible pause/resume button and its DOM references/styles from
  the journey wrapper. The scene engine, camera, geometry, lighting, materials,
  electricity animation and caption timing are unchanged. Reduced-motion
  behavior, Space-key playback and arrow-key navigation remain.
- Inspected the supplied RS digital-procurement reference in the browser.
  Increased desktop search to 48px within a taller 80px main row, with a separate
  55px navigation row and the existing gold strip. Header heights are now
  144px desktop, 104px tablet and 136px phone.
- On phones, logo/menu occupy the first row and search gets a full-width second
  row, rather than being squeezed between the logo and menu.
- Added only the extra header height to the homepage opening, preserving the
  3D canvas's original dimensions. Its position moves below the taller header;
  no camera aspect-ratio or viewport-size change is introduced.
- Header scroll-reveal, focus, menu and search behavior remains. A shorter
  phone line-sheet hero image keeps the first product-group heading visible
  in the original 320x740 first-screen check.
- This explicitly authorized wrapper adjustment changes five previously
  protected hashes: main/view/style sources and compiled wrapper JS/CSS.
  The remaining 21 protected files, including all renderer sources and its
  compiled chunk, still match the prior baseline. The baseline was not replaced.
- Verification: all 144 site checks, 64 homepage checks and eight targeted
  journey checks passed across Chrome, Firefox and desktop/mobile WebKit.
  The journey checks verify the button is absent, autoplay still advances,
  reduced motion is honored, and keyboard playback/navigation still work.
  All 27 unit tests, lint, TypeScript, shared-script lint and production build
  passed. The existing renderer-chunk size warning remains.
- Both builders remain idempotent across 46 documents/inventories. Scene-style
  comparisons ignore only the two new header-layout custom properties and
  normalize the intentionally changed vertical page position; actual canvas
  dimensions and all rendered scene styles must remain identical.
- A fresh independent visual review inspected both the homepage and line sheet
  at 1440, 1101, 768, 390 and 320px, including open navigation and populated
  search panels. It found no blocking spacing, clipping, overlap or overflow
  issues. Desktop search-panel width was noted only as a minor preference.

### Contrast, full-bleed sections and scroll-reveal navigation

- Corrected the actual screenshot failures: nested copper fabrication headings
  and services now read white on black, while the data-center CTA's emphasized
  phrase reads black on gold. Source technical accents and standards labels
  also use readable colors. The regression audit opens retained disclosures
  and checks rendered text/background contrast on all 42 copied routes.
- Black/gold sections now extend to both viewport edges, with content aligned
  to the existing grid. Browser tests inspect actual left/right screenshot
  pixels at desktop, tablet and phone widths, as well as horizontal overflow.
- Replaced the branded data-center hero with a logo-free crop of
  Acirmandello's `GIP Servers.jpg`, licensed CC BY-SA 4.0. Original source,
  exact crop coordinates, author, license and same-license WebP derivatives
  remain recorded and publicly credited. The image is illustrative, not PES.
- Added native disabled **Download product brochure** previews to Copper,
  RMU and each line-sheet product, plus a collection preview near the footer.
  Every control says **Preview only - PDF not connected.** No PDF or fake
  download is invented, and existing working source resources are retained.
- Added a gold top strip and more spacing to copied-page navigation:
  112px desktop, 86px phone. Navigation hides after 16px of downward travel
  and returns after 6px upward; open menus/search, focus and the top of the
  page reveal it. Reduced motion disables the transition.
- The authorized homepage header uses the same scroll behavior but keeps
  its original 86px/70px layout space. Protected scene source, models,
  compiled assets, camera, animation and viewport remain unchanged.

**Verification of this revision**

- All 144 copied-site browser checks and 64 homepage checks passed across
  Chrome, Firefox, desktop WebKit and mobile-sized WebKit. New checks cover
  expanded-content contrast at 1440/320px, full-bleed screenshot edge pixels
  at 1440/768/390/320px, explicitly disabled brochure behavior, and scroll
  direction, search, menu and keyboard-focus interactions.
- All 32 protected-journey browser checks and 27 unit tests passed, as did
  lint, TypeScript, shared-script lint and the production build. The existing
  612KB renderer-chunk warning remains; no protected renderer code was refactored.
- All 26 protected source/compiled-file hashes remain unchanged. The site
  integration suite also compares actual scene styles and viewport geometry.
- All 44 rendered documents returned HTTP 200 and initialized without uncaught
  errors. Both builders were idempotent across 46 documents/inventories.
- A fresh independent visual critique reviewed the requested desktop/phone
  surfaces and reported no blocking design flaws. It noted that original small
  embedded line-sheet images, including the 168x130 UL 891 thumbnail, remain
  visibly source-limited. They are capped at native dimensions, not upscaled
  or replaced with unverified product photographs.
- The animated 220ms header transition and reduced-motion behavior also passed
  a focused follow-up in all four browser profiles.
- This is desktop/emulated-browser validation, not physical-device certification.
  Brochure PDFs are intentionally not connected; original backend restrictions
  and source-resolution limits remain unchanged.

The RS redesign review below records the preceding pass; its always-sticky
header and Frontier-photo descriptions are superseded by this revision.

### RS-inspired catalog redesign

The latest direction supersedes the earlier warm-paper treatment. The design
now uses black, white and PowerBar gold UI, local Anton/Barlow typography, an
always-visible search field and a minimal logo-only header. The desktop
"All products" disclosure has three product columns and a restrained sales
panel, with hover, click and native keyboard support. Mobile search remains
visible beside the logo and native menu; header heights are still 86px/70px.

Nine information pages have new photo-led opening compositions: Copper Bus Bar,
Manufacturers, PES Line Sheet, Data Center, RMU Line Card, Company Profile,
Contact, Careers and Locations. Descriptions come from retained PES content.
Black contextual navigation and alternating product sections establish hierarchy
without decorative arrows or repeated rounded cards. The company profile also
pairs original text with existing industrial photography.

Research used RS's rendered services page and navigation for structural
inspiration, the original PES header for its prominent search, and PowerBar for
typography and brand treatment. No RS product claims, copy or proprietary
photographs were imported.

Openly licensed contextual imagery is distinguished from existing PES product
photography. The new server-aisle image depicts ORNL's Frontier supercomputer,
not a PES installation; the substation and copper panel are also illustrative.
Licenses and author/source links are published through visible credits links
and `/image-credits.html`, including same-license downloadable WebP derivatives.
Source files and provenance are retained under `site/assets/`.

All original content hashes, routes, forms, scripts and product facts remain
protected. Technical article details, manufacturer filtering and calculator
behavior remain available. No live inventory, authentication, pricing or form
delivery is simulated.

**Independent design review and corrections**

A separate design-focused agent reviewed real desktop/phone renderings, rather
than just the source. Its concrete findings were addressed:

- The copied-page search/navigation now remains available while scrolling.
  Corrected the inherited fixed body height/overflow that initially prevented
  sticky positioning. The protected homepage header remains in its original
  position and retains its exact height.
- Phone line-sheet images sit above full-width descriptions. Original embedded
  low-resolution product artwork is capped at native dimensions, not enlarged
  or misrepresented as new high-resolution product photography.
- Manufacturer names use a single column on narrow phones and wrap at words,
  avoiding mid-word breaks such as "Transform / er".
- Mobile heroes use shorter source-derived copy, more compact spacing/photos
  and less jump-navigation text. The full first distribution heading is checked
  in a 320x740 viewport; data-center statistics begin in that viewport too.
- The complete original data-center introduction/byline is retained in an
  "About this article" disclosure, alongside all original technical sections.

The same reviewer then checked the corrected live pages at 1440, 390 and
320px and reported no remaining blockers within that scope. At 320x740 the
complete Power Distribution heading ends at y717, and the data-center
statistics begin before the viewport ends.

**Final verification**

- 128 site/catalog browser checks passed across Chrome, Firefox, desktop
  WebKit and mobile-sized WebKit, including every copied route at 1440, 768,
  390 and 320px and original content/link/image/form/script hashes.
- All 64 homepage browser checks and 32 protected-journey browser checks passed.
- All 27 journey unit tests, lint, TypeScript and the production build passed.
  Shared interaction-script lint and builder/module syntax checks also passed.
  The pre-existing renderer-chunk size warning remains.
- All 26 protected source/compiled scene hashes match. Browser comparison of
  all scene styles/pseudo-elements/bounds with the three new site stylesheets
  disabled/enabled confirms the scene geometry and appearance are unaffected.
- An all-route Chrome scan covered 44 documents (42 copies, homepage and image
  credits) with no uncaught runtime errors. Actual animated homepage rendering
  was checked in the integrated browser.
- Both builders remain idempotent across 46 generated HTML/inventory files.
  Licensed photographs load, credit/license links are visible and downloadable
  derivatives retain their original licenses.
- These are desktop/emulated browser checks, not certification on physical
  devices. Original small embedded line-sheet artwork remains source-limited;
  it is displayed without upscaling rather than replaced by misleading imagery.
  Static backend restrictions remain explicit and unchanged.

### Responsive design simplification

The earlier follow-up review compared the actual rendered pages with PowerBar Copper,
not just overflow assertions. The shared paper/black/gold palette and local
Anton/Barlow fonts remain, with fewer competing headings, borders and oversized
frames. No new business information or product specifications were added.

**Corrections**

- Fixed nested source spans overriding the intended heading typography.
  Removed redundant copied page titles where the content already supplies a
  primary title, while restoring the missing Datasheets and NPI page labels.
- Corrected duplicate current-page navigation states for Components and
  Manufacturers, which intentionally share the retained directory route.
  Mobile menu feedback uses a simple plus/minus, not an arrow.
- Reworked phone featured products and line-sheet items into separate image
  and copy columns. Tests check actual image bounds against heading bounds
  and require at least 170px of description width even at 320px.
- Composed contact and careers pages into desktop columns rather than long
  stacks of generic cards. Kept every source location, field, benefit and
  preview limitation. Phone name fields stack independently; the existing
  international phone selector still has its reserved space.
- Separated contact photo captions from their images and kept membership
  artwork uncropped. Corrected inherited white text backgrounds, muted labels,
  gold-on-gold callout copy and other measured contrast problems.
- Compacted calculator setup into plating/units and three distinct shape
  references. Removed the inherited 200px minimum widths that broke narrow
  layouts. The original table and add/remove behavior remain; a horizontal
  scroll instruction and keyboard focus make its wider columns discoverable.
- Grouped seven long data-center technical sections into keyboard-operable
  native disclosures. Every original heading and paragraph remains, and
  no-JavaScript visitors see the fully expanded source content. The original
  interactive power-path controls remain visible and functional.
- Moved secondary manufacturer/resource introductions into disclosures,
  leaving filters and catalogs easier to reach. Manufacturer entries remain
  exactly 185.
- Made the phone footer more compact without squeezing the email address into
  a narrow column. Retained copied-homepage carousels use Previous/Next labels;
  their headings and controls wrap rather than overflowing at 320px.

**Scope and remaining limits**

All changes are in the shared site layer, isolated homepage content/styles,
builders, related tests and documentation. No protected scene source, compiled
asset, model, animation, lighting, camera or viewport was changed. The 26
protected file hashes remain identical after the production build.

Static-preview backend restrictions and original-image resolution limits
remain as documented below. This review does not certify native Safari or
physical mobile devices.

**Verification**

- Expanded site coverage to 100 unique integration/design cases across Chrome,
  Firefox, desktop WebKit and iPhone-sized WebKit. The complete run found three
  320px carousel-header overflow failures; after fixing wrapping, all 20
  route/viewport/carousel cases were rerun successfully across all four profiles.
  The remaining 97 cases had passed in the full run.
- After the last caption-background correction, all 16 focused content,
  form-layout, contrast and scene-isolation checks passed again.
- All 64 homepage browser checks and all 32 protected-journey browser checks
  passed. All 27 unit tests, lint, TypeScript and the production build passed.
  The existing large-renderer-chunk build warning remains.
- Every copied route was checked at 1440, 768, 390 and 320px, with no horizontal
  overflow. Public pages were rendered for desktop/mobile visual review,
  including loaded product photography, menus, forms and disclosures.
- The final all-route Chrome inspection recorded no uncaught runtime errors.
  The actual animated homepage was confirmed running with no camera collision.
- Both builders were rerun and confirmed idempotent for all 43 HTML pages and
  both generated inventories. All 26 protected file hashes still match.

### Complete copied-site integration

The existing homepage style is now shared by all 42 copied pages and the
homepage: local Anton/Barlow typography, warm paper, black, restrained gold,
square product/form surfaces, consistent navigation and a unified footer.
No product SKUs, prices, manufacturers, specifications or new destination
routes were invented.

**Completed**

- Shared header with Copper, Components, Equipment Packages, Manufacturers,
  Data Center, Resources and Contact; responsive menu with additional useful
  calculator, RMU, locations, careers and account destinations.
- Local, on-demand search across 17 public destinations, built from real page
  text. Empty and network-failure states are explicit and retry was tested.
  Private/restricted administrative routes are excluded.
- Product, manufacturer, data-center, resource, careers/application, contact,
  location, account and original-home-copy pages share the homepage language.
- Original copied markup and scripts are retained. RMU's fixed-size artwork
  is reflowed into readable responsive sections. Manufacturer filtering is
  immediately accessible rather than delayed behind repeated introduction.
- Company Profile's ten source slides are re-typeset as semantic editorial
  sections. All original topics and service/market/manufacturer lists remain,
  along with the original artwork in a disclosure. Original historical and
  marketing claims are retained, not newly audited or independently certified.
- Image-only location details are re-typeset using original contact addresses
  and phone numbers. Dallas's facility photo is cropped from its real source.
- Five broken source links are corrected to existing equivalent destinations,
  with their original URLs retained as source-reference attributes.
- The homepage body and prior product imagery/transitions remain; Company
  Profile is now accessible in the existing footer's company navigation.

**Protected experience and authorized header exception**

The user explicitly requested that the homepage header match the other pages,
including search, while leaving the 3D experience alone. The integration replaces
only the header DOM/style, preserving its original 86px desktop/70px mobile
height. All 26 protected source/compiled files remain byte-for-byte identical.
Browser tests compare every computed style, pseudo-element and bound inside
the scene with the site stylesheet enabled/disabled; they remain identical.
The earlier "do not change the header" rule has this explicit user exception.

**Validation**

- 60 site-integration browser checks passed across Chrome, Firefox, desktop
  WebKit and iPhone-sized WebKit. These cover every copied route at 1440, 390
  and 320px; original content/links/images/forms/scripts; readable headings;
  navigation/search; no-JavaScript menus; manufacturer filtering; calculator
  rows; static form safeguards; source-link repairs; company artwork; original
  data-center controls/explanations and scene isolation.
- 64 existing homepage browser checks and 32 existing journey browser checks
  passed across the same four profiles. 27 unit tests passed.
- Lint, TypeScript, production build and new site-script lint/syntax checks
  passed. The pre-existing large-renderer-chunk warning remains.
- Every copied page was captured for visual review. Public layouts were also
  checked at tablet width (768px), with desktop/mobile forms, profile, locations,
  manufacturer directory and data-center controls inspected after corrections.
- The all-route Chrome runtime inspection recorded no uncaught page errors.
  This does not claim that external mail apps, phone calls or server-backed
  authentication/submissions were completed.

**Integration and remaining limits**

Run `node homepage/build.mjs`, then `node site/build.mjs`. The latter uses the
existing local Playwright/Chrome installation at build time only; the browser
receives static HTML/CSS and a small dependency-free navigation/search module.
The builder preserves original content and inserts marked shell blocks.

This is still a static preview, not a recreated WordPress server. Login,
registration, uploads, form delivery, live inventory/pricing and quote downloads
need their original server services. Their existing requirements and preview
notices remain; no success is simulated. Restricted/empty copied pages keep
their original states rather than showing invented customer or admin data.
Some original line-sheet/gallery images remain limited by their source
resolution. Larger approved imagery is desirable; fake upscaling was not used.
The Safari application and physical mobile hardware were not tested; WebKit
automation is explicitly not a substitute for those release checks.

Earlier status sections below document the previous design phases.

### Heading, transitions and product photography refinement

- Removed "What powers your project?" and retained the compact three-division
  overview immediately below the protected experience.
- Added a small dependency-free progressive transition module: once-only
  fade/lift entrances, light stagger, restrained photo zoom and link feedback.
  Content is visible without JavaScript or IntersectionObserver. Reduced
  motion disables animation, and focused controls become immediately visible.
- Replaced compressed photos with larger originals and responsive local WebP
  copies up to 1600px. Product frames are consistently 4:3, with full-bleed
  photography and uncropped equipment silhouettes.
- Replaced the small RMU image with an official Eaton category master, cropping
  only excess whitespace. Its delivered source is 500x700; the retained
  switchboard source is 585x700. These are size-limited, not upscaled or falsely
  advertised as 1600px. Larger approved equipment originals remain desirable
  if these images are ever enlarged. Detailed provenance is in the content map.
- All 64 homepage browser checks and all 32 protected-journey browser checks
  passed across Chrome, Firefox, desktop WebKit and iPhone-sized WebKit.
  New checks cover once-only motion, keyboard focus, dynamic reduced motion,
  unavailable observer, consistent framing and actual 2x native source density
  at 1440, 1024, 390 and 320px widths.
- Desktop and mobile product renders were visually reviewed. The final Chrome
  inspection reported no uncaught page errors. Existing lint, TypeScript,
  production build and new module/test syntax checks passed.
- All 26 protected source/compiled files remain byte-for-byte identical.
  The existing renderer chunk-size warning remains. Physical devices and the
  Safari application were not tested; WebKit coverage is not a substitute.

The following sections record earlier revisions, not the current runtime-script
or introductory-heading state.

### PowerBar Copper design alignment

The latest visual revision replaces the earlier asymmetric editorial treatment
below the experience. The design reference, <https://powerbarcopper.com/>, was
inspected in a real browser, including computed typography, palette and layouts.

The homepage now uses locally hosted **Anton** for uppercase condensed headings
and **Barlow** for body text, matching PowerBar Copper. Warm paper `#F4F2ED`,
near-black `#0E0E0F` and gold `#D4AF37` replace the previous palette and type.
The fonts have isolated family names and include their original OFL licenses.
Only the three required font files are loaded locally; no dependency or runtime
JavaScript was added.

All three divisions are visible together immediately below the protected hero:
three parallel image/description/link columns on desktop, compact thumbnail
rows on mobile. Secondary navigation follows, rather than delaying discovery.
The prior very long individual division sections, oversized decorative numbers,
micro-overlines, image captions, repeated slogans and all decorative arrows
were removed. Remaining paragraphs and links are at least 16px.

The rest of the homepage follows the same simpler direction: straightforward
product information, a compact manufacturer section, mission-critical support,
three-step process, resource list, gold sales section and dark footer. Confirmed
product ratings, original BOM email fields, regional contacts and existing
destination pages remain. Detailed product content stays on its existing pages.

Measured division-overview heights in Chrome:

| Viewport width | Overview height |
|---|---:|
| 1440px | 569px |
| 390px | 632px |
| 320px | 706px |

These are measured from the bottom of the unchanged full-height experience.
No hero-height or camera change was made to achieve the shorter content.
Browser regressions explicitly require every division heading and primary
link to fit within the first viewport after the hero at 1440x900, 1024x800,
768x900, 390x844 and 320x740.

Validation for this revision:

- All 52 homepage browser checks passed in Chrome, Firefox, desktop WebKit and
  iPhone-sized WebKit, including loaded local fonts, arrow-free content, a
  minimum 16px paragraph/link size and the measurable first-screen requirement.
- All 32 existing journey browser checks passed without modifying their source.
- Existing lint, TypeScript, production build and new JavaScript syntax checks
  passed. The pre-existing large-renderer-chunk build warning remains.
- All 26 protected source/compiled files remain byte-for-byte unchanged.
  Computed styles, pseudo-elements and element geometry inside the experience
  are unchanged when the new stylesheet is toggled, in all four profiles.
- Actual desktop/mobile renders were visually reviewed. No horizontal overflow
  at 320, 390, 768, 1024, 1440 or 1920px. All three primary destinations and
  original sales/BOM/resource links are covered by browser checks.
- The generated homepage build is current and idempotent. Local font payload
  is approximately 43 KB total; no new runtime script or dependency was added.

The earlier implementation/validation history below documents the previous
design, not the current division layout.

### Complete homepage content integration

The complete new homepage is implemented below the protected experience.
The three Phase 1 division partials are byte-for-byte unchanged.
No new runtime JavaScript, framework or dependency was added.

**Sections completed, in order:**

1. Below-experience navigation and the existing three editorial divisions.
2. Featured Solutions: Copper Bus Bar, GIS/RMU Solutions, UL 891 Switchboards
   and Custom Cable Whips, with original-site product imagery.
3. Manufacturer Network: directory navigation, three genuine manufacturer
   logos and grouped examples from the retained directory.
4. Mission-critical positioning: engineering, procurement and operations
   support; industrial photography; OEM, data-center and large-project links.
5. Scope Review, Quote and Validation, Fulfillment Coordination.
6. Tools and Resources: PES Line Sheet, Copper Calculator, Manufacturer
   Directory and RMU Line Card.
7. Customer Support and Sales: BOM, sales support, sales engineering, phone,
   email, regional addresses and nationwide-shipping information.
8. Branded footer: divisions, products/resources, company, careers, locations,
   account portal and the preserved original homepage.

**Original information preserved:** bare/tin/silver copper and fabrication;
PowerBar Copper and COMEX-based pricing set at purchase; compact/modular GIS/RMU;
switchboards up to 5000A / 600V; cable whips up to 125A with IP67/IP69K options;
mission-critical positioning, procurement and fulfillment support; the original
process; Dallas/Houston/San Antonio contact information; and nationwide shipping.
No placeholder transformer ratings, fabricated SKUs, stock commitments or prices
were promoted into the new design. The original pages retain their detailed
content and remain linked.

**Accuracy correction:** the live original homepage says "[200+]" manufacturers.
The source directory and retained local directory contain 185 named entries.
The new homepage therefore says **185 listed manufacturers**, not an unverified
200+ network claim. This describes directory entries, not independently
certified supplier agreements. A browser regression checks the count.

**Sales and existing functionality:** the BOM action preserves the original
`BOM for Quote` subject and exact body, including Project name, Required date
and Ship-to location. It opens the visitor's email client; the visitor must
attach the BOM. Call and email links use the original phone/email. No email,
phone call, application or contact form was actually submitted during testing.

Testing exposed a pre-existing malformed form-construction line in the copied
calculator's inline JavaScript. That single line was repaired without changing
the calculation logic, product data, access checks or original page design.
Adding and removing rows now passes browser tests. Login, inventory/pricing
lookups, quote generation/downloads and WordPress form processing still need
the original backend and are not represented as working static-preview services.
Existing POST-form preview notices and submission safeguards remain in place.

**Final validation:**

- 44 homepage browser tests passed across installed desktop Chrome, Firefox,
  desktop WebKit and iPhone-sized WebKit.
- All 32 existing journey browser tests passed, with no edits to those tests.
- All 27 journey unit tests, existing ESLint, TypeScript and production build
  passed. The new builder/test JavaScript also passed syntax checks.
- Responsive bounds and image loading checked at 320, 390, 768, 1024, 1440
  and 1920 pixels. No horizontal overflow or overlapping division titles.
- Actual desktop and mobile screenshots were visually inspected, including
  product photographs, logos, mission-critical section, process, resources,
  support, footer and the transition below the black experience.
- All new local destination paths and deep-link anchors return existing pages;
  resources, division links, navigation, keyboard focus and no-JavaScript
  content were tested. CableWhips.com returned HTTP 200.
- New homepage tests reported no uncaught homepage JavaScript errors.
- The exact BOM recipient/subject/body and regional phone links are tested.
  The calculator's login notice and row add/remove controls are tested.
- All 26 protected source/compiled files match their pre-phase SHA-256 hashes
  after the production build. Camera, models, materials, controls, lighting,
  animation and viewport files are unchanged.
- In all four browser profiles, every computed CSS property (including pseudo
  elements) and element rectangle inside the protected experience is identical
  with the isolated homepage stylesheet enabled or disabled.

**Assets and remaining release checks:** product images come from the original
site, with local WebP delivery; new GIS/RMU, switchboard and cable-whip images
total approximately 55 KB. The mission image reuses the already available
1600-pixel lineup. Manufacturer marks are documented in the content/route map.
No asset is missing for the implemented composition. Higher-resolution original
equipment photography and a PES-approved expanded logo pack would improve
future art direction. Supplier relationships and any future 200+ claim should
be confirmed by PES. External supplier websites may restrict automated access.
Actual Safari application and physical-device testing remain release checks;
WebKit emulation is not a claim of either. The existing renderer's nonblocking
Vite chunk-size warning remains, intentionally untouched.

**Integration:** edit `homepage/partials/` and the scoped
`homepage/divisions.css`, then run `node homepage/build.mjs`. It validates local
paths and anchors and writes only the marked homepage block in `index.html`.
The original header inside the experience is unchanged; the new navigation
is a static sibling below it. The complete static deployment requires the
generated homepage, homepage CSS/assets, existing journey build, preserved
page routes, their existing WordPress assets and `local-preview.js`. Publish
an explicit site-only allowlist, not the entire workspace. Never rebuild or
edit the finalized scene as part of ordinary homepage content updates.

### Phase 1 validation history

### Homepage divisions below the protected experience

The new homepage now introduces **Copper, Components and Equipment Packages**
immediately beneath the existing experience. Its headline is "WHAT POWERS YOUR
PROJECT?" with the requested supporting copy and a three-destination index.
Copper uses an asymmetric macro/detail composition on off-white; Components
uses a white editorial spread, category list and product details; Equipment
Packages uses charcoal, oversized type, a wide lineup image and equipment links.

The implementation is separate static HTML assembled from
`homepage/partials/` by `node homepage/build.mjs`, plus scoped
`homepage/divisions.css`. There is no new runtime JavaScript, framework or
dependency. Only the empty placeholder outside the protected experience is
hidden. The existing header, renderer, models, camera, lighting, pulse, labels,
controls and viewport are not edited.

Primary destinations are `/copper-bus-bar/`, `/manufacturers/` and
`/pes-line-sheet/`. Supporting links include the existing calculator, GIS/RMU,
distribution and critical-power line-sheet anchors, data-center information
and Contact Sales. No placeholder routes, fabricated technical ratings,
availability promises or manufacturer endorsements are introduced.
The calculator link notes its existing login and quote-validation requirements.
Existing local imagery is reused through responsive, lazy-loaded WebP copies.
The content works without JavaScript or WebGL.

**Validation for this homepage addition:**

- All 24 isolated homepage browser checks pass in Chrome, Firefox, desktop
  WebKit and iPhone-sized WebKit.
- All 32 existing journey browser checks pass without changing their source.
  This includes autoplay, title fades, controls, navigation and failure states.
- Responsive bounds and image loading checked at 320, 390, 768, 1024 and
  1440 pixels; no horizontal overflow or overlapping division headings/numbers.
- All new destination paths and deep-link anchors return existing local pages.
  Index links, keyboard focus, destination navigation and no-JavaScript content
  are tested.
- All 27 existing unit tests, lint, TypeScript and the Vite production build pass.
- SHA-256 comparison confirms all 26 protected source/compiled files remain
  byte-for-byte unchanged after the production build.
- All computed style properties for all 39 elements inside the protected
  experience are identical with the new stylesheet enabled or disabled.
- Desktop and portrait before/after hero dimensions and canvas resolution are
  identical. Captured frames differ only by a one-level RGB value at 50 desktop
  pixels and 22 mobile pixels; no layout or appearance changes were observed.
- Actual desktop and mobile division renders were visually inspected, including
  the transition from black to off-white.

The existing renderer's nonblocking Vite chunk-size warning remains. Safari
application and physical-device testing are still separate release checks;
WebKit coverage is not a claim of testing those devices.

The content/route inventory and image provenance are documented in
`homepage/CONTENT-ROUTE-MAP.md`. Original page snapshots and preview safeguards
remain untouched.

### Retained cinematic presentation

The current home uses a minimal cinematic presentation: only the current
stage name appears over the animation in large, bold lower-left typography.
The existing gold POWER wordmark sits above the title. Both fade together
using journey time: 0.65 seconds out before a connection handoff and 0.65
seconds in afterward. The text changes while invisible, not during the
outgoing fade. Reduced motion skips the fades; pause freezes them.
An icon-only pause/resume control remains for accessibility and reduced-motion
visitors. Site navigation stays above the scene. The new isolated homepage
divisions replace the formerly blank area underneath. Product overlays,
introductory copy, chapter controls, technical
notes and the product library are no longer rendered. Original product pages,
centralized product data and the reusable scene inspection API are preserved.

Title ownership follows the actual pulse route. Destination sections include
their incoming connecting feeders; this removes the old delay between leaving
GIS and showing Transformation, leaving the transformer and showing LV,
leaving LV and showing Critical power, and leaving UPS and showing Power
distribution. Data center starts when the pulse crosses the front portal
(85.447 seconds), not when the following camera enters or at the 87-second
chapter boundary. Other cue starts are 0, 13, 26, 32.753, 41.985, 51.235 and
71.147 seconds. Route geometry and inverse timeline sampling derive these
values. Caption updates run on the rendered frame rather than the former
80 ms diagnostic notification interval.

Current validation: **27 unit tests and all 32 browser checks pass**. Four added regressions cover
connection-based handoffs, the physical portal crossing, all 12,120 frames
of a 120 Hz cycle, fade values on both sides of each handoff, exact chapter
seeks, pause/seek stability and reduced motion.
The browser suite covers Chrome, Firefox, desktop WebKit and iPhone-sized WebKit: all eight
stage names, lower-left placement and responsive bounds, no other visible
scene text, empty white space below, reduced motion, pause/resume, automatic
chapter progression, original-page navigation and explicit failure states.
It also samples rendered opacity during a normal-speed transmission handoff
in every browser, verifies nonzero intermediate values on both sides and
near-zero visibility at the change, and confirms the loaded logo and title
share the same fade wrapper.
A separate normal-speed 101-second browser capture recorded all eight title
handoffs and the return to Wind generation after the final black reset.
Desktop and portrait title/logo arrangements were visually inspected.
Lint and the type-checked production build pass. Desktop and portrait views
were rendered and visually inspected. The lazy renderer retains the existing
nonblocking Vite chunk-size warning.

The following product-discovery validation describes the earlier UI, not
controls exposed by the current minimal presentation.

The earlier branded product-discovery experience was implemented and tested at
<http://localhost:8000/>. It has been exercised in real headless Google Chrome
158, Firefox 159, WebKit 27.2 and the VS Code Chromium browser, including desktop
and emulated mobile layouts. All **36 browser checks** have passing results,
nine each in Chrome, Firefox, desktop WebKit and iPhone-sized WebKit. For the
latest enclosure revision, 32 passed in the full run; four new exact interior
inspection-pose assertions exposed an orbit-limit adjustment. After fixing
the view, all four equipment suites passed again. A further normal-motion
entry issue was fixed as described below, followed by passing reruns of all
four expanded equipment suites and all four playback/control suites.

**Visitors need no developer settings, extensions or automation permissions.**
Safari's "Allow remote automation" setting controls Safari WebDriver testing,
not website use. That testing route was unavailable, so compatibility was
tested with an independent WebKit browser instead, without changing Safari
settings. WebKit is Safari's engine; this is engine-level coverage, not a claim
that the actual Safari app or physical iOS devices have been tested.
No website can guarantee 3D on every browser version or unsupported GPU;
links to the original website and Contact Sales are available when 3D cannot run.

The original snapshot home remains at `/original-home.html`. This work changes
the new home application, its built assets and documentation, not the preserved
WordPress page snapshots or their preview safeguards.

## Airy infrastructure and enclosed data-center entry (retained)

The broad shared foundation, all zone pads/edge markings, the receiving-yard
slab and the data-hall floor slab/grid lines are removed. The transformer's
oversized base slab is replaced by two narrow support rails. Equipment feet,
cabinet plinths, turbine mounting flange and structural skids remain intrinsic
equipment details, not display platforms.

The data hall now has side and rear walls, a ceiling, structural ribs,
overhead linear light details and a wide framed front opening. The camera
physically crosses that threshold into the rack aisle. The incoming busway
routes around the outside wall and through the opening instead of piercing
the building skin. The same building envelope is included at both LODs.
No replacement ground/floor platform is added.

Building geometry participates in the existing pulse-centered black fade and
collision envelopes. Camera clearance and external-feeder sightlines pass
against the actual walls, header and ceiling. Selecting the data hall now
routes to an interior aisle pose, rather than a distant view of an opaque wall.

The unit suite now has **23 tests**. The added regression scans rendered
triangles for broad low ground faces, verifies both side walls, rear wall
and ceiling, checks open camera/busway passage through the portal, and
confirms outside-to-inside camera travel. The existing five-aspect 60 Hz
camera sweep remains collision-free. Desktop entrance/interior and portrait
entrance views were rendered and visually inspected. These are conceptual
architectural cues, not building-code or electrical-clearance certification.

A separate normal-speed capture followed the entrance from 83 to 94 seconds:
the camera moved from outside the portal to inside the aisle with no collision
diagnostics. Switching to manual exploration from the upward-looking busway
view then exposed the old below-horizon orbit restriction: it pushed the
camera upward into the overhead equipment. Manual orbit now accepts that
existing upward pitch rather than moving the camera on entry. The interior
inspection target also respects the orbit range. All four equipment suites
now include a non-reduced-motion transition from the running-camera hall pose
into the interior inspection view; these and all four control suites pass
without browser errors. Final unit tests, lint and type-checked build passed.

## Close-following camera, local lighting and direct loop (retained behavior)

The current cycle lasts **101 seconds**. The requested full-site reveal and
aerial return are removed. After the final rack connection the scene fades
through black directly into a new pulse at generation. The image fades over
0.8 seconds on each side of the reset; the timeline does not pause. The hidden
camera reset is intentional, not a spatial flight or an electrical return
connection.

The camera rail is drawn 25% towards the moving pulse before temporal
filtering. Its data-hall height blends back to the authored low aisle rail
so it cannot rise into overhead distribution. The last rack approach now
continues forward instead of holding a duplicate endpoint. Typical
camera-to-pulse distances in the LV/critical/distribution chapters are
approximately 5.3-8.2 scene units; the data hall reaches about 2.7 units.
Large turbine framing still needs more room than cabinet views.

The fog-like effect is a per-fragment visibility field centered on the pulse,
not grey volumetric fog or a camera-distance fog plane. It affects equipment,
pads, foundations, cables, busway, the luminous route, particles, glow and
transformer field. Surfaces within 3 units retain their local lighting, then
smoothly disappear into black by 9 units. Connections ahead emerge smoothly
and equipment behind recedes; there is no abrupt object-visibility toggle.
Neutral ambient/key/rim light is reduced, a white camera-following fill
reveals equipment faces, and the gold point light is less intense.

Manual inspection retains a larger 8-20-unit visibility pool centered on the
selected equipment or orbit target and is exempt from the loop fade. This
preserves readable close-ups without reintroducing an automatic site reveal.
Pause, reduced motion, explicit seeks and offscreen suspension remain.

Current verification:

- All **22 unit tests** passed, including 30,305 sampled camera poses across
  five aspect ratios. Swept clearance, minimum camera motion, acceleration,
  angular speed, pulse framing, topology and positive/matched pulse speed pass.
- All **36 browser tests passed in one run**, covering Chrome, Firefox,
  desktop WebKit and mobile-sized WebKit. New GPU pixel checks verify real
  geometry is rendered at sampled stages and both reset endpoints are
  completely black. The visibility center is checked against the actual
  electrical route, not merely the equipment label.
- Full automatic playback at 4x visits all eight stages and wraps directly
  from the data center to generation, with no reveal stage and no browser
  errors. A separate 1x seam capture recorded the final data-center frames,
  black reset, generation fade-in and continued motion without collision
  diagnostics or console errors.
- Rendered transmission, GIS, critical-power and mobile data-hall views were
  visually inspected. The portrait layout had no horizontal overflow.
- Final scene disposal returned zero canvases, geometries and textures, with
  no scene errors. No extra render target or volumetric postprocessing pass
  is introduced by the visibility effect.
- Lint and the type-checked production build passed. The existing nonblocking
  renderer chunk-size warning remains.

The earlier sections below preserve revision history; their former overview,
return-sweep and stationary-hold timing claims do not describe current playback.

## Endless continuous-motion revision (previous validation)

The current experience replaces all automatic inspection holds with a
**130-second repeating cycle**. The pulse always advances towards the load:
monotone cubic interpolation preserves positive speed and matches physical
route speed across chapter boundaries. The last rack-feed section continues
during the overview and return. At the cycle boundary a fresh pulse begins
at generation; the return is a camera move, not a fictional electrical
connection or reverse flow from the servers.

The camera banks slightly within the clear data-hall aisle, retreats out
through its entrance, makes a moving wide overview and sweeps back towards
the turbine. The return rail is distance-parameterized. Position/target
filtering wraps periodically, so there is no final hold, automatic camera
cut, or stop/restart at the seam. The introduction stays dismissed after the
first pass. Pause, explicit restart/seek, manual inspection, reduced motion
and hidden/offscreen suspension remain intentional user/accessibility controls.

Continuous sampling exposed a feeder sightline through a hall brace. The
busway now turns into the hall before that brace, with perpendicular support
posts outside the walking/camera aisle. The LV camera moves around the other
side of the lineup to retain its outgoing-feeder view.

Current regression gates:

- 22 unit tests, including 39,005 camera samples across five aspect ratios,
  swept camera clearance, camera speed greater than 0.1 scene units/second
  during 1x playback, bounded turning, outbound pulse framing, exact camera
  loop closure, positive pulse speed and matched chapter-boundary speeds.
- Pulse framing applies to the outbound story. During the overview/return,
  the camera intentionally reframes the campus and generation rather than
  keeping the distant rack-feed pulse centered.
- The complete browser suite now tests automatic wrap into the next cycle
  without pausing or restoring the intro, instead of expecting completion.
- Chrome, Firefox and desktop WebKit each passed all eight checks. The full
  mobile-WebKit rerun passed all eight after the initial intermittent
  failures described above; a separate instrumented mobile button check
  observed one trusted click event per activation and correct pause/speed
  states. The intermittent first-run behavior was not reproduced in those
  follow-ups and is not claimed to be a diagnosed application defect.
- The rendered hall approach, moving overview and portrait return were
  visually reviewed. A normal-speed portrait seam check recorded continuously
  changing camera positions from 127.57 through 129.98 seconds and then
  0.65 through 1.82 seconds, no collision diagnostics, playback still active
  and the introduction still dismissed. Lint and the type-checked production
  build passed.
- Earlier 112-second runs and stationary-hold measurements below describe
  previous revisions, not current playback behavior.

## Folded campus and continuous camera revision (previous validation)

The latest revision addresses the request for a realistic spatial arrangement,
a less pushy third-person-style light-following camera and clear travel paths.
It supersedes the earlier linear-corridor layout and equipment-offset camera.

### Arrangement

- The outdoor receiving yard terminates the incoming overhead circuit.
- The transformer sits in a separate court around the corner from GIS.
- The LV lineup turns 90 degrees into the facility, with its front facing the
  service aisle rather than continuing the utility-yard display line.
- ATS and UPS cabinets face the power-room aisle; generator and battery
  equipment occupy a separate rear service bay.
- PDU, alternate RPP branch and supported busway turn back toward a data hall
  alongside the power rooms, producing a folded campus rather than an
  end-to-end equipment parade.
- A restrained charcoal foundation joins the facility rooms; equipment pads
  distinguish functional areas. Opaque walls are omitted to keep the route
  visible. This remains an architectural cutaway, not a finished building model.
- Every main/branch connection, phase conductor, support and transformer field
  cue was updated for the new locations and rotations. Local terminals and
  rendered transforms are checked against one another.

### Camera design and safety

The camera uses one authored, continuous rail referenced to electrical-route
distance. It trails the elevated circuit, arcs alongside switching and
transformation equipment, tracks through the power-room service aisle, and
aligns with the data-hall entrance before following the light down the aisle.
It does not blindly copy tiny cable bends or enter electrical enclosures.

Positions and look targets are temporally filtered ahead and behind each
timeline sample. This removes the old catch-up shove and instant look-at
changes at equipment boundaries. There is no random shake, automated roll or
per-equipment camera teleport during continuous playback. Seeks intentionally
cut directly to the requested safe pose; pause and playback speed do not
introduce a camera-settling lag.

The camera retreats through the clear aisle before the reveal crane move. The
wide shot stays on the same side of its target, avoiding an overhead yaw flip.
Portrait uses a wider lens, not an unsafe lateral move into racks.

Collision envelopes come from the rendered equipment and connection/support
geometry before batching. Closed cabinets use conservative envelopes; racks
and data-hall structure are separate volumes so the center aisle remains
available. A 0.45-scene-unit camera buffer also protects the near plane.
Inspection transitions use collision-free waypoint routing, and manual
movement checks the swept segment so a large input cannot tunnel through
equipment. View directions respect cabinet rotation.

The light inside the enclosed aisle busway is explicitly a dashed schematic
cutaway, not hidden behind the casing. The final whip exits the tap box's
underside. No duplicate factory cable is layered over the route-owned cable.

### Regression gates

- **21 unit tests** passed, including 33,605 sampled cinematic poses across
  aspect ratios 0.55, 0.65, 1, 16:9 and 2.1.
- No camera-envelope intersections or swept-path collisions in those samples.
  Camera turning remains below 50 degrees/second at 1x; before the reveal,
  translation remains below 9 scene units/second and acceleration below
  25 scene units/second squared.
- The pulse remains within the tested frame margin. External-route
  sightline checks exclude only connected endpoint equipment, the selected
  busway itself and its conductors; unrelated equipment cannot obscure it.
  Internal paths are intentionally shown as schematic cutaways.
- The full 32-test browser suite passed in Chrome, Firefox, desktop WebKit and
  iPhone-sized WebKit, including completed inspection transitions and camera
  collision diagnostics. After final settling, resize-lens and title-contrast
  refinements, all 16 Chrome/mobile-WebKit browser checks were rerun and passed.
- TypeScript, lint and the production build passed. Rendered intermediate
  turns as well as equipment holds were reviewed, not just endpoint images.
- A separate **normal-speed 112-second Chrome run** visited every stage and
  the reveal, recorded 6,720 animation frames and reported no camera collisions
  or browser errors. Median/p95 frame intervals were both approximately
  16.7 ms on the local test machine. Six additional non-reduced-motion
  inspection moves between widely separated objects completed without
  reported collisions. This is a bounded local measurement, not a physical
  mobile-device performance guarantee.
- The final reveal has an explicit at-rest regression rather than freezing
  the camera while the temporal filter is still moving. The final campus
  disposal check returned zero canvases, geometries and textures, with no
  scene error callbacks.

The bounds and motion thresholds above are visualization checks, not
electrical-code clearances, a physics simulation or engineering approval.
Actual Safari-app and physical-device limitations below still apply.

## Infrastructure fidelity revision

The scene has been reworked in response to the request for an intentional
installation, more credible models and faster travel between longer
inspections.

### Spatial layout and timing

- Receiving bay, GIS, transformer and main distribution form a utility-side
  sequence. The critical feeder then turns into a separate service corridor,
  reaches ATS/UPS equipment and continues to final distribution and the hall.
- Named equipment origins and local terminal coordinates replace the old
  mostly straight display lineup. Cable risers, busduct supports, functional
  equipment pads and data-hall hangers give connections physical destinations.
- Each chapter devotes **76% of its duration to inspection holds and 24% to
  transfers**, with travel allocated by distance. The full sequence remains
  112 seconds including its final reveal. These are storytelling times, not
  electrical propagation or equipment-operating times.
- The current camera is the continuous rail described above. It enters the
  central aisle, retreats through the entrance, then rises for the site
  reveal. Desktop and portrait route/core framing are sampled by tests.

### Model and topology corrections

- Turbine: tapered curved blades, hub, nacelle ventilation, yaw/base details and
  an internal tower downlead.
- Overhead circuit: braced lattice towers with three insulated attachment
  points; all three phases continue to the receiving gantry.
- Receiving bay: braced gantry, three closed disconnector blades, three
  dead-tank breaker poles, separate terminal bushings, current-transformer
  rings, cable terminations, shunt arresters and operating cabinet.
- Removed a misleading straight conductor across the breaker terminals.
  The selected path now enters the tank through one bushing and exits the
  other; this internal portion is explicitly schematic.
- GIS: distinct control mimic/operating details and lower cable compartments;
  the selected feed enters at the bottom and follows the shared internal bus.
- Transformer: separate primary/secondary bushing banks, radiator fins and
  headers, conservator, gauge, supports, base and lifting details. Primary
  and secondary are **not joined by a rendered wire**. A schematic field cue
  marks magnetic transfer instead of sending a luminous ball through the tank.
- LV equipment: separated instrument, breaker and cable compartments. The
  selected outgoing path drops through the breaker compartment rather than
  bypassing it along the top bus. The
  auxiliary panelboard is a branch rather than a series load on the entire
  critical-power feed.
- ATS: normal-source mimic closed, alternate-source mimic open. The
  generator's alternate-source cable no longer shares an external node with
  the load-output cable.
- UPS: input/rectifier and inverter/output cabinets represent one conceptual
  double-conversion system. Contextual batteries join its DC link rather than
  the incoming AC circuit.
- PDU and RPP now have different cabinet arrangements. The main selected
  PDU feeder supplies busway; a separate RPP branch illustrates a different
  final-distribution route rather than implying all busway must be fed by RPPs.
- Bus bars have insulating supports and bolted joints; busway includes joints,
  tap boxes, support frames and a supported connection into the hall.
- Racks have rails, repeated server faces, handles and rear distribution
  details. The final path follows an overhead tap-off and cable whip to a
  specific rack inlet.

Solid gold is a selected external connection; dashed gold is a schematic
internal cutaway. The transformer field is also schematic. Grey equipment and
open-sided bus assemblies are not depictions of safe exposed live operation.
Three visible overhead phases do not constitute a complete phase/neutral/
grounding model or an engineered site.

### Fidelity revision verification

- Visually inspected all 23 selectable equipment views, the automatic-route
  inspection poses and the complete site reveal in rendered Chrome output.
- Unit tests measure the 76/24 timing split, stationary stops, route ordering,
  exact terminal joins, non-conductive transformer handoff, breaker-tank entry,
  auxiliary-branch exclusion, camera continuity and desktop/portrait framing.
- Full automatic playback, controls, all equipment selections, category links,
  reduced motion and failure fallbacks are exercised by the browser suite.
- All 32 cross-browser checks passed after the RPP branch correction. After
  the final LV breaker-compartment path refinement, all 11 unit tests, lint,
  the type-checked production build and all eight Chrome browser checks were
  rerun successfully.
- Manufacturer-specific asset validation, physical-device testing and
  qualified electrical-engineering approval remain release requirements.

Technical context was checked against public
[Eaton unit-substation fundamentals](https://documents.eaton.com/us/en-us/products/medium-voltage-power-distribution-control-systems/integrated-power-systems-/unit-substation-fundamentals.html),
[Hitachi Energy AIS equipment descriptions](https://www.hitachienergy.com/me/en/products-and-solutions/high-voltage-switchgear-and-breakers/air-insulated-switchgear)
and [Eaton RPP documentation](https://www.eaton.com/us/en-us/catalog/backup-power-ups-surge-it-power-distribution/eaton-remote-power-panel.resources.html).
These sources inform general equipment functions only; they do not establish
PES manufacturer relationships, certify these models or validate this site's
voltage interfaces. Generation step-up and utility conversion remain outside
the compressed story. No real transmission voltage is claimed to connect
directly to an RMU.

## Completed experience

- One connected eight-stage journey in a repeating 101-second cycle, with
  pulse-centered black falloff, close pursuit and a direct fade-through-black
  rack-to-generation reset; no site reveal or automatic equipment holds.
- Start, pause/resume, restart, previous/next, timeline seeking and 1x/2x/4x speed.
- Automatic playback, with reduced-motion visitors starting paused.
- Manual orbit, pan, zoom, touch orbit/pinch and equipment inspection.
- Gold equipment selection and smoothly framed close-ups; reduced motion uses
  immediate positioning instead of a camera transition.
- Equipment purpose, technical context, related category links, verification
  labeling, conceptual-model references and Contact Sales.
- A responsive product library outside the scene, without requiring WebGL.
- A static HTML product gateway if JavaScript is disabled, unsupported or the
  application entry cannot load, with functional product/contact navigation.
- Black, neutral-grey and PES-gold visual treatment, with the original PES logo.
- Explicit loading, renderer-download failure, unavailable-WebGL and
  graphics-context-loss states.

### Product architecture and accuracy

[The centralized catalog](./journey/src/products.ts) defines 26 named category
entries covering the supplied list, eight stage records and 23 selectable
equipment records. Each record includes:

1. Stage ID.
2. Equipment name.
3. Short description.
4. Technical explanation.
5. Associated PES category IDs.
6. Offering status: confirmed category or contextual infrastructure.
7. Procedural-model references.
8. Relevant website URL.

Confirmation is based on the category list supplied for this task, with
destinations cross-checked against the preserved PES pages. It is not a new
manufacturer endorsement, stock check or engineering certification.

Destinations are the existing RMU line card, PES line sheet, copper bus bar,
data-center and contact pages. Categories without a dedicated page link to the
line sheet rather than a fabricated product page. No SKUs, manufacturers,
prices, ratings or project specifications were added.

Generators and batteries remain context-only, with no associated PES categories
or equipment sales action. Generator docking stations are explicitly separate
from generators. The turbine, transmission structures, receiving yard and
server racks are contextual. Data-hall links describe supported power-delivery
categories, not server hardware.

## Runtime and performance work

- The page shell and product library are separate from the lazily imported
  renderer. Scene initialization is triggered by viewport visibility.
- Loading status is accessible; playback is disabled until the first scene
  update. Product-library links remain usable while loading.
- Static equipment surfaces are batched by material and indexed to remove
  duplicate vertices while retaining independent equipment groups.
- The data hall has high/low detail levels with distance hysteresis.
- Mobile starts with 10 energy particles instead of 22, 1,000 route segments
  instead of 2,000, and a pixel-ratio cap of 1.25 instead of 1.75.
- Resizing updates camera projection, render resolution and particle count.
- Hidden tabs and an offscreen scene suspend scene updates and timeline advance.
- Disposal releases geometry, materials, glow texture, environment render
  target, instanced resources, controls, observers, rendering context and canvas.
- Scene data attributes expose elapsed time, selection, draw calls, triangle
  count, geometry/texture counts and mean CPU render-submission time for checks.

There are **no downloaded GLB/GLTF assets** in this version. Geometry is
procedural. Consequently no Draco/Meshopt model compression or KTX2 texture
pipeline is claimed. These are requirements for future approved external
assets, not features silently simulated by this build.

### Measurements

The following table records the **pre-fidelity-revision baseline**, not a
benchmark of the rebuilt models. These are bounded local measurements, not
guarantees for other hardware:

| Check | Observed result |
|---|---|
| Real browser | Headless Google Chrome 158.0.8127.89 |
| Desktop viewport | 1440 x 960 |
| Frame cadence | 179 measured intervals; approximately 60.00 fps; median 16.7 ms, p95 16.8 ms |
| Repeated equipment selections | 92 selections in a bounded memory exercise |
| JS heap after forced GC | 5,864,388 bytes before the final 69 selections; 5,880,300 bytes after, about 15.5 KiB growth |
| Warm renderer resource counts | Stable at 87 geometries and 2 textures during that exercise |
| Final disposal regression | 0 canvas elements, 0 renderer geometries and 0 renderer textures |
| Normal Chrome runtime errors | None in the final normal-operation capture |

Resource counts are Three.js renderer counters, not a byte-accurate GPU memory
measurement. JS heap figures do not account for every native allocation.
Mean CPU render-submission readings were below 1 ms after warm-up in the
measured run; they exclude GPU completion and initial geometry generation.
The short frame-cadence sample is not a full-sequence worst-case benchmark.

In the fidelity revision's isolated Chrome resource exercise, 92 equipment
selections warmed and revisited the rebuilt models. Renderer counts remained
at 95 geometries and two textures across the measured rounds; post-GC JS heap
was 5,454,612 bytes before the final 69 selections and 5,632,988 bytes afterward
(about 174 KiB growth). Disposal removed the test canvas and reduced both
renderer counters to zero, with no scene error callbacks. This is a bounded
stability/disposal check, not proof of zero leaks or a new FPS benchmark.
Counts vary with the mounted scene and LODs actually rendered.

Build output:

- Page JavaScript: approximately 30.74 kB minified / 9.81 kB gzip estimate.
- Lazy renderer: approximately 600.79 kB minified / 155.83 kB gzip estimate.
- Styles: approximately 14.17 kB / 3.98 kB gzip estimate.

Vite still reports its non-blocking 500 kB chunk-size warning for the lazy
renderer. The local Python server does not enable HTTP gzip/Brotli; build gzip
numbers are estimates, not measured local transfer sizes. Production hosting
should enable compression.

## Verification performed

| Area | Result and scope |
|---|---|
| Unit tests | 23 passed: platform removal, passable building envelope and entry, geometry-derived camera clearance/sweeps, positive motion and pulse speed, smooth chapter speeds, black reset, external-feeder sightlines, transformed terminals, safe inspection routing, equipment coverage, magnetic transfer/branch topology, looping/restart, exact route joins, camera/core framing, catalog completeness, local URLs and mobile quality |
| Repeatable cross-browser tests | All 36 have passing results: 32 in the enclosure run, then all four expanded equipment suites and all four control suites rerun after final manual-camera fixes |
| TypeScript | `npm --prefix journey run typecheck` passed |
| Lint | `npm --prefix journey run lint` passed |
| Production build | `npm --prefix journey run build` passed, with the renderer-size warning above |
| Full journey | Automatic playback at 4x visits all eight stages, then wraps directly from the data center into generation with playback still active and the introduction still dismissed; separate 1x reset capture passed |
| Local visibility | GPU pixel checks confirm visible equipment at sampled chapters and fully black reset endpoints; focus center matches the route position |
| Equipment records | All 23 selected in Chrome, Firefox, desktop/mobile WebKit and integrated Chromium; matching headings, selection state, panels, camera changes and emissive highlighting verified |
| Mesh selection | Transformer selected by a real pointer/raycast test; camera movement and gold emissive selection verified |
| Product links | 57 rendered product/library/context/sales links checked by HTTP, no failures; all five unique destinations also passed the preserved-route sweep |
| Controls | Pause/resume, restart, previous/next, speed, seek, manual mode and return to cinematic verified |
| Product library | Accordion expansion, category lists, View in 3D, return to scene and navigation menu verified |
| Mobile | 390 x 844 emulation, no horizontal page overflow, responsive scrollable product card and visible sales action |
| Touch | Emulated touch drag changed camera position; two-finger pinch changed zoom |
| Reduced motion | Starts paused, with a matching explanatory note |
| Loading | Delayed renderer request showed loading status and disabled playback; normal rendering resumed after release |
| Failure handling | Missing WebGL, failed renderer download and forced context loss showed explicit fallback; product links remained available; reload restored rendering |
| Offscreen behavior | Elapsed time remained unchanged while the scene was scrolled outside the viewport |
| Existing pages | All 43 checked local entry routes, including new/preserved homes, returned HTTP 200 |
| Safari engine | All nine WebKit tests passed on desktop and in an iPhone-sized configuration; actual Safari-app WebDriver testing was unavailable |
| Without JavaScript | Static product and contact navigation remained available in all four browser targets; destination pages returned HTTP 200 |

Expected errors appeared during deliberate failure injection. They are distinct
from the final normal-operation Chrome capture, which contained no errors.
Mobile tests used browser emulation, not physical iOS/Android hardware.

## Senior engineering / visualization review

Issues found and fixed during this phase:

- Product status had been embedded in scene metadata and was incomplete for
  supported categories. Centralized it and made contextual exclusions explicit.
- Selection previously changed information without consistent click-to-focus.
  Pointer and dropdown selection now share the highlight/focus pathway.
- Initial close-ups could crop equipment. Increased bounds-based framing and
  applied portrait-specific distance.
- Long transformer category lists pushed sales actions below the panel fold.
  Moved product and sales actions above technical details and category links.
- Context/model labels were too small. Increased their size and contrast.
- Detailed distant racks were unnecessarily expensive. Added a simplified,
  recognizable distant representation and indexed batched geometry.
- Renderer initialization had no useful download state. Split the shell from
  the renderer and added usable loading/error states.
- Error states could retain a playback-looking status. They now say that 3D is
  unavailable and direct visitors to product discovery.
- A glow sprite's shared geometry remained in the renderer count after cleanup.
  Included it in geometry disposal; the final regression reaches zero.
- Browser requested a missing default favicon. Added an existing PES image
  explicitly; the final normal Chrome capture has no resource errors.
- Native accordion keyboard focus used a blue browser outline. Applied the
  same accessible gold focus treatment as the rest of the interface.
- The initial HTML mount was empty if the application could not execute.
  Added a branded static product gateway, tested with JavaScript disabled.

The route remains an illustrative single-line story, not a construction
schematic. Generator and storage branches are not series loads; the main pulse
follows the illustrated normal-supply path. Exact phase connections, neutral/
grounding arrangements, protection settings, transformer connections, transfer
interlocking, UPS topology and electrical clearances are not modeled or
certified. A qualified electrical reviewer must approve any future claim of
engineering accuracy.

## Remaining limitations and asset requirements

1. **Physical devices and Safari app:** desktop/mobile WebKit compatibility
   checks passed without Safari configuration changes. Manual QA in the actual
   Safari app, physical iPhone/iPad and representative Android devices remains
   recommended before public launch. Emulation is not physical-device testing.
2. **Approved assets:** equipment is recognizable procedural geometry. Some
   cabinet types share a conceptual enclosure. Manufacturer-specific GIS,
   RMU, PDU, UPS and transformer details require approved models, usage rights
   and technical review. Not every related category has a separate 3D model.
3. **External asset pipeline:** supply GLB assets with documented units,
   orientation, connection anchors, material palette and LODs. Optimize and
   compress them with Meshopt or Draco, and use KTX2 only if textured assets
   are necessary. Wire and test the corresponding loaders when assets exist.
4. **Infrastructure approval:** route continuity and camera framing are tested;
   this does not establish an electrically buildable or code-compliant design.
5. **Backend:** this workspace is a static preview. Existing safeguards still
   block POST form submissions. Authentication, private portal content, live
   pricing and sales-form delivery require the original WordPress backend.
   Contact Sales navigates to the existing contact page; no working form
   submission or new sales backend is claimed.
6. **Production environment:** the live Hostinger/WordPress site has not been
   modified. CDN caching, compression, theme compatibility, analytics, real
   traffic behavior and deployment rollback have not been tested there.
7. **Network dependencies:** fonts are currently requested from Google Fonts,
   with system fallbacks. For offline/privacy-sensitive hosting, supply
   appropriately licensed local font files and update the font declaration.
8. **Performance:** initial procedural generation still does synchronous work.
   Desktop results are encouraging, but a low-end-device performance budget
   needs physical-device profiling. Full Three.js remains the largest chunk.

## Integration instructions

### Local development and static preview

Use Node.js 22.18+ (verified locally on Node 26):

```sh
npm --prefix journey ci
npm --prefix journey test
npm --prefix journey run lint
npm --prefix journey run typecheck
npm --prefix journey run build
python3 -m http.server 8000 --bind 127.0.0.1
```

For browser regression tests, install test-only engines and run:

```sh
cd journey
npx playwright install webkit firefox
npm run test:browser
```

The Chrome project uses an installed Google Chrome browser. The browser test
runner starts or reuses the local server and runs one worker to avoid
unnecessary GPU contention. These installation steps are for developers only;
normal site visitors do not install Playwright or change Safari settings.

The build produces a complete `journey-build/` directory, including hashed lazy
chunks under `assets/`. The root `index.html` references its fixed entry files.
The PES logo is loaded from its existing `wp-content/uploads/...` path.

### Existing WordPress site

1. Work on staging first and keep a rollback copy of the current front page.
2. Use a homepage-only, full-page template containing the application mount and
   the entry script/stylesheet references from this project's root HTML.
   Do not overwrite WordPress `index.php` or replace other page templates.
3. Upload the **entire** built directory, including lazy chunks, to
   `/journey-build/`. If changing that path, update Vite's `base`, rebuild and
   update the template's entry references together.
4. Load this experience's CSS/JS only on that homepage template. It owns the
   full-page layout and includes base styles; do not enqueue it globally or
   assume it is safe inside an arbitrary theme content block. Check theme CSS,
   plugin scripts, CSP and the application's `#app` mount for conflicts.
5. Keep the existing PES product/contact URLs authoritative. Update only
   [the centralized catalog](./journey/src/products.ts) if production slugs
   change, then rebuild and retest every destination.
6. On the local preview, the preserved-home link points to
   `/original-home.html`. In WordPress, provide an intentional archive page or
   change that link to the agreed existing-home destination before launch.
7. Enable HTTPS and server gzip/Brotli. Revalidate fixed entry files on deploy;
   cache hashed chunks immutably. Deploy atomically and retain prior hashed
   chunks long enough to serve already-open pages.
8. Do not upload the workspace wholesale: it includes source, dependencies,
   development files and an unrelated employee spreadsheet. Deploy only the
   intended public build/template/media files.
9. Complete the Safari/device and real backend checks above on staging.
   Verify navigation, Contact Sales delivery, portal behavior and rollback
   before assigning the production front page.

### Updating or replacing equipment

Edit product facts and URLs in the catalog rather than the scene or UI.
Maintain the equipment IDs used by the infrastructure registry. Replace the
corresponding procedural factory with an approved asset while preserving the
group, bounds/center, connection positions and per-equipment selection material.
Do not silently reclassify contextual equipment as confirmed PES products.
