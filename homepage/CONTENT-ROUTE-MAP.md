# Homepage content and route map

## Current product destinations

- Copper: `/copper-bus-bar/` (unchanged).
- Components: `/components/`, showing six protection/safety products and four
  cabling/connectivity products individually, with original photos, specifications
  and descriptions. Category navigation stays on this page.
- Equipment Packages: `/equipment-packages/`, showing the 26 supplied products
  across electrical distribution, modular power, backup power and resilience,
  and data hall and cooling. Detail routes follow
  `/equipment-packages/{supplied-product-slug}/`.
- PES Line Sheet: `/pes-line-sheet/` remains a separate resource. Existing
  `#dc-distribution`, `#dc-critical`, `#dc-protection` and `#dc-cabling` anchors
  and all original source content are preserved.

The shared navigation, homepage photo/CTA, secondary navigation and footer use
the new Equipment Packages destination. Search covers 45 public destinations,
including all 26 detail pages. These mappings supersede the earlier category-only
Components page and use of the line sheet as the Equipment Packages landing page.
Only public equipment editorial fields and representative supplied images were
imported; internal sourcing notes and worksheets are not published.

## Components route correction

Components now leads to the dedicated `/components/` page from the homepage
image/CTA, shared header/mobile menu, secondary navigation and footer.
Manufacturers remains `/manufacturers/`. The new landing page reuses confirmed
line-sheet protection/safety and cabling/connectivity categories and descriptions,
with links to `/pes-line-sheet/#dc-protection` and `#dc-cabling`. No product
specifications were invented. Search now indexes 18 public destinations.
This supersedes earlier mappings of Components to Manufacturers.

## Developer handoff presentation

Visitor-facing preview annotations and PDF-not-connected notes are removed.
Forms no longer show an implementation banner before interaction; the local
guard still blocks unsupported submissions and displays an ordinary failure
message if attempted. Brochure controls retain their design and disabled state
until real PDFs are supplied. The logout page now uses neutral browsing copy.
No new business information or working backend is implied by these copy changes.
This supersedes earlier descriptions of visible preview notes below.

## Latest authorized header/control adjustment

The visible journey pause/resume button is removed at the user's request.
The journey now loops transformation -> data center at 2.25x with a single fixed
"From Plant to Plug" headline (user-authorized change to the 3D opening).
Reduced-motion behavior, keyboard playback and chapter navigation remain.
Scene renderer, camera, lighting and models are unchanged.

The header now uses 144px desktop, 104px tablet and 136px phone with a separate
full-width phone search row. The opening's total height increases by the extra
header space while the 3D canvas retains its original dimensions. The three
divisions still immediately follow the experience. These measurements supersede
the earlier header dimensions recorded below.

## Current catalog layout: RS structure / PowerBar identity

This revision supersedes warm-paper colors below with white, black and gold
`#D4AF37`. Local Anton/Barlow fonts remain. The header now uses the POWER logo
without an extra company-name label, persistent page search and an All products
mega-menu organized around the same three destinations.

The existing Copper, Manufacturers, Line Sheet, Data Center, RMU, Company
Profile, Contact, Careers and Locations routes now have photo-led split heroes,
source-derived text and working contextual links. The original source documents,
technical content, forms, manufacturer entries and scripts remain intact.
`site/page-heroes.mjs` stores those compositions; `site/catalog.css` is the
scoped page layer and `site/header.css` styles only the authorized header.
The gold-topped header hides on downward scroll and returns after a small upward
scroll, with open menus/search and focused controls kept visible. Copied pages
use a roomier 112px/86px header; the homepage keeps its original 86px/70px layout
space and unchanged scene geometry. Mobile line-sheet descriptions now use
the full available width below their native-size product images; narrow
manufacturer directories avoid mid-word wrapping.
No new product or business claims were introduced.

Black/gold section backgrounds now extend to both viewport edges without
expanding their aligned content. Copper fabrication text, technical accents
and emphasized gold-section headings use readable surface colors. The data-center
hero uses a logo-free crop of Acirmandello's CC BY-SA 4.0 server photograph, with
visible credit and licensed derivative downloads.

Disabled brochure previews appear on Copper and RMU, every line-sheet equipment
item, and the collection's document area near the footer. Their visible note
states that the PDF is not connected; no new working document link is invented.

The only new public document is `/image-credits.html`, generated from
`site/assets/image-credits.json`. It records the authors, source pages, licenses
and image modifications and offers same-license derivatives for the new open
photography. Context images do not depict PES installations. Existing source
product images remain the authoritative visual product references.

## Complete site integration (December 7, 2026)

The design now covers all 42 copied documents plus the existing homepage.
The route inventory and original page headings/form metadata are generated
in `../site/routes.json`. No new destination routes were invented.

- Shared header, local search, mobile menu and homepage-derived footer across
  the site; original useful destinations remain accessible.
- User-approved exception: replace the homepage header's DOM content/styles
  without changing its height, scene viewport or protected source/build files.
- Copied-page styles are isolated under `body.pes-page`. Header selectors are
  isolated to `#pes-site-header`; the scene receives no new style rules.
- Original copied content, image references, form attributes/actions and
  scripts remain. Hash-based tests compare them against the pre-redesign source.
- RMU's fixed 724x1024 brochure is reflowed into responsive web sections.
- Company Profile's ten image-based slides are transcribed into semantic text,
  retaining their topics, market/service lists, manufacturer names, historical
  acquisition information and source claims. Original artwork is also available.
  This preserves source information; it is not a new verification of supplier
  contracts, historical experience figures or guaranteed-stock assertions.
- Locations, Dallas, Houston and San Antonio now use readable text instead of
  transparent white-letter posters. Addresses/phones match the original contact
  page and location artwork. Dallas's photo is a native-pixel crop of the
  original facility poster (512x280 delivery), not an invented facility image.
- Search indexes 17 public destinations from their actual text; restricted
  account/admin routes retain their original states and are not indexed.
- Five original broken links are normalized to real retained pages:
  calculator WordPress login -> `/login/?redirect_to=%2Fcalculator%2F`;
  data-center `/products/` -> `/pes-line-sheet/`;
  three `/pesredesigned/datasheets/` links -> `/datasheets/`.
  Original references remain in `data-pes-original-href`.
- The homepage body, its three immediate divisions, product facts, resources,
  BOM fields and sales contacts are retained. Company Profile is added to the
  existing footer's company navigation.

Build `site/build.mjs` then `homepage/build.mjs` when shared or homepage partials change.
The separate site builder inserts marked shell blocks; existing page content
is not extracted into a guessed replacement catalog. The runtime shared-header
enhancement touches only the authorized homepage header.

The sections below retain the earlier homepage design history; references
to an unchanged header describe that earlier phase, not the authorized exception.

## Current design: PowerBar Copper alignment (December 4, 2026)

The later design revision supersedes the original Phase 1 visual treatment
described below. The protected 3D experience remains unchanged.

- Reference inspected in a real browser: <https://powerbarcopper.com/>.
- Matched its Anton uppercase headings and Barlow body type; local Latin WOFF2
  files and original SIL Open Font Licenses are in `assets/`.
- Homepage-scoped font aliases (`PES Anton`, `PES Barlow`) avoid affecting the
  renderer or original site pages. No external runtime font requests.
- Reference palette: warm paper `#F4F2ED`, near-black `#0E0E0F`, ink `#121212`
  and gold `#D4AF37`.
- The first content is now one compact overview showing all three division
  photos, names, concise descriptions and direct links together. It replaces
  the three full-height editorial divisions. Secondary navigation follows it.
- Removed decorative arrow glyphs, oversized division numbering, miniature
  overlines, repeated image captions and unnecessary introductory slogans.
- Consolidated rather than duplicated detailed information. Existing product,
  manufacturer and resource pages remain the destinations for full details.
  Confirmed product ratings, original BOM fields, regional contacts, resources
  and the source directory count remain on the homepage.
- Visible paragraphs and links use at least 16px text. Compact layout is
  verified against actual viewport bounds, not only CSS breakpoints.
- The introductory "What powers your project?" heading is removed; the three
  division names and links are now the first content below the protected hero.
- A small progressive `transitions.js` module adds once-only fade/lift entrances.
  Content is never hidden awaiting JavaScript. Reduced motion disables entrances
  and hover motion; keyboard focus immediately cancels an entrance.

## Architecture and protected boundary

The site is a static HTML snapshot of the original WordPress/Astra/Elementor
website, not a running WordPress installation. The replacement homepage mounts
a standalone TypeScript/Three.js application through `journey-build/journey.js`.
Vite builds that application from `journey/src/`. There is no React application.

The complete `#experience` element, including its navigation, viewport,
typography, controls, renderer and assets, is protected. No changes were
made to `journey/src/`, `journey-build/` or their configuration.
Checksums and a deterministic desktop rendering were captured before this work.
The sole original-page repair in the content-integration phase fixes one
malformed JavaScript form-construction line in the copied calculator; no
calculation logic, access controls, original content or styling was changed.

The new homepage is static semantic HTML immediately after `#app`, with styles
scoped to `#pes-home-content`. The old empty `.blank-section` is outside the
experience; a narrowly targeted rule hides only that placeholder. The new
content remains available without WebGL or JavaScript; the optional transition
module enhances presentation only. Reusable HTML partials are composed by a
separate Node build.

## Original content hierarchy and retained destinations

1. Existing protected 3D experience.
2. The original introductory heading and supporting copy were removed during
   the requested visual simplification; division discovery now comes first.
3. **01 / COPPER** — custom copper bus bars, fabrication, bare/tin/silver
   finishes, drawing-led dimensions, Copper Calculator.
4. **02 / COMPONENTS** — protection, breakers/fuses, panels, conductors,
   grounding, automation/control and manufacturer discovery.
5. **03 / EQUIPMENT PACKAGES** — GIS/RMU, transformers, LV switchgear,
   UL 891 switchboards, critical power and data-center infrastructure.
6. Featured Solutions.
7. Manufacturer Network.
8. Built for Mission-Critical Projects, including original audience pathways.
9. How PES Supports Your Project.
10. Tools and Resources.
11. Customer Support and Sales.
12. Branded footer.

No About, manufacturer list, generic intro or featured-product section will
precede the three divisions. No new destination routes are necessary.
A compact secondary navigation sits after the three-division overview;
it is not part of the existing header.

## Complete-homepage content map

Source of truth: the live original homepage and the Manufacturers, Data Center,
PES Line Sheet, RMU Line Card, Copper Bus Bar, Calculator, Contact and Careers
pages at <https://mediumturquoise-dragonfly-218317.hostingersite.com/>.
These were also compared to the retained local snapshots.

| Section | Retained content | Destinations |
|---|---|---|
| Featured Solutions | Original four products, categories and photography; bare/tin/silver copper, PowerBar Copper, COMEX pricing set when buying; compact/modular GIS/RMU; switchboards up to 5000A/600V; whips up to 125A with IP67/IP69K options | `/copper-bus-bar/`, `/rmu-line-card/`, `/pes-line-sheet/#dc-distribution`, `https://cablewhips.com` |
| Manufacturer Network | 185 named entries counted in the live/local directory; selected real names, grouped by product area; three genuine logos | `/manufacturers/`; original official 3M, Eaton and Leviton websites |
| Mission-critical support | Engineering, procurement, operations, sourcing, lead-time visibility, quote support, engineering coordination, substitutions and fulfillment; original OEM/data-center/large-project audiences | `/contact/`, `/manufacturers/`, `/data-center/` |
| Process | Scope Review, Quote and Validation, Fulfillment Coordination | Sales section follows |
| Tools and Resources | Existing line sheet, calculator, manufacturer directory and RMU line card; calculator login and sales-validation notice | `/pes-line-sheet/`, `/calculator/`, `/manufacturers/`, `/rmu-line-card/` |
| Sales | Original exact BOM email fields, sales email, phone, engineering contact, regional locations, local fulfillment and nationwide shipping | `mailto:sales@powerelectricsupply.com`, `tel:9726202600`, `/contact/`; Houston/San Antonio phone links |
| Footer | PES branding, divisions, resources, manufacturers, data center, careers, locations, account portal and original home | Existing routes only |

The original "[200+]" manufacturer copy is bracketed and not established by
the source directory. Use "185 listed manufacturers", not a verified 200+
supplier-network assertion. Entries include separately listed brands/lines;
this is not an audit of current contractual supplier relationships.

The BOM recipient is `sales@powerelectricsupply.com`, subject `BOM for Quote`.
The original decoded body is preserved exactly:

```text
Hi PES team,

Attached is our BOM for a quote.

Project name:
Required date:
Ship-to location:

Thanks,
```

Email/telephone links are client handoffs, not completed submissions. The new
page explicitly asks users to attach their file. Existing forms, login and
quote/inventory services still require the WordPress backend.

## Division destinations and source evidence

| Division | Primary destination | Supporting destinations | Source content retained |
|---|---|---|---|
| Copper | `/copper-bus-bar/` | `/calculator/`, `/contact/` | Existing copper page: bulk or fabricated to drawings; bare, tin and silver finishes; cutting/fabrication; heat shrink, brazing, tapping, part etching and hardware. No additional fabrication capabilities or specifications claimed. |
| Components | `/manufacturers/` | `/pes-line-sheet/#dc-protection`, `/pes-line-sheet/#dc-cabling`, `/contact/` | Original home: protection, breakers/fuses, panels/enclosures, conductors/lugs/terminals, grounding. Existing manufacturer directory includes controls and connection suppliers. Manufacturer directory is the broadest existing discovery destination; no invented components route. |
| Equipment Packages | `/pes-line-sheet/` | `/rmu-line-card/`, `/pes-line-sheet/#dc-distribution`, `/pes-line-sheet/#dc-critical`, `/data-center/` | Original home and line sheet: UL 891 switchboards, LV distribution, transformers, UPS, ATS and other power distribution. GIS/RMU has a dedicated existing page. Do not claim generators or battery storage as confirmed PES offerings. |

Calculator notice: the existing calculator requires login for use/downloads,
and quote validation by PES. Link to it without suggesting an anonymous live
quote or replacing its existing behavior.

Original home content was inspected both locally (`original-home.html`) and
on the source website. The new composition reorganizes its offering hierarchy;
it does not repeat unverified bracketed claims, stock figures, prices, SKUs or
technical ratings found in some legacy/demo-style content.

## Photography

Reuse original photography and verified manufacturer imagery, not invented
product renders. All delivery files are local WebP, lazy loaded and dimensioned.

- Copper division: original `wp-content/uploads/2026/11/image-1.png`,
  decoded at 1536x1024; responsive copies at 800 and 1536px wide.
- Featured plated copper: original `wp-content/uploads/2026/11/download.jpg`,
  decoded at 1600x1065; copies at 800 and 1600px wide.
- Components: full original `wp-content/uploads/2026/10/image.png`,
  1536x1024; copies at 800 and 1536px wide, replacing the small detail crop.
- Equipment: original `wp-content/uploads/2026/11/image-1-1.png`,
  decoded at 1600x600 despite larger WordPress metadata; copies at 1000/1600px.
- Cable connectors: original `wp-content/uploads/2026/10/Image-scaled.jpg`,
  2560x1920; copies at 800 and 1600px wide.
- GIS/RMU: Eaton's official SF6/RVAC category image, 750x750 master,
  cropped only to remove white margin (500x700 delivery, no upscaling).
  [Official source](https://www.eaton.com/content/dam/eaton/products/medium-voltage-power-distribution-control-systems/sf6-gas-insulated-switchgear/eaton-sf6-gas-insulated-switchgear-image-cn.jpg).
  It illustrates the category, not a new model-availability claim.
- UL 891: existing 585x700 original-homepage image retained; the accessible
  manufacturer master was smaller. A higher-resolution approved source is
  still desirable for any future enlargement.
- Mission-critical: existing 1600-pixel equipment-lineup WebP retained.

Featured frames are consistently 4:3. Photos use `cover`, equipment uses
`contain` and limited dimensions. Browser tests at 2x device scale verify
native source density of at least two pixels per painted CSS pixel at
1440, 1024, 390 and 320px widths. This is not a claim that the two equipment
originals are 1600px. No source was artificially upscaled.

Manufacturer logos are authentic public-domain text/geometric marks distributed
through Wikimedia Commons, not newly designed substitute wordmarks:

- [3M wordmark](https://commons.wikimedia.org/wiki/File:3M_wordmark.svg)
- [Eaton Corporation logo](https://commons.wikimedia.org/wiki/File:Eaton_Corporation_logo.svg)
- [Leviton logo](https://commons.wikimedia.org/wiki/File:Leviton_logo.svg)

The files are unmodified; scoped grayscale presentation is applied in CSS.
All three manufacturers are named in the original PES directory. Their names
and marks remain their owners' trademarks; this presentation does not imply
a new endorsement or independently verified supplier agreement.

Images illustrate product categories, not a specific supplied project or
manufacturer endorsement. Preserve descriptive alternative text. Extract and
optimize copies into `homepage/assets/`; never rewrite original assets.

## Existing public routes

All existing top-level page routes were inventoried before implementation.
They remain unchanged.

| Purpose | Existing routes |
|---|---|
| Home and preserved duplicate homes | `/`, `/original-home.html`, `/form/`, `/user/` |
| Product and technical discovery | `/copper-bus-bar/`, `/calculator/`, `/pes-line-sheet/`, `/rmu-line-card/`, `/data-center/`, `/manufacturers/`, `/datasheets/`, `/new-product-introduction/`, `/size-selection/` |
| Contact and locations | `/contact/`, `/locations/`, `/dallas/`, `/dallas-2/` (Houston page), `/san-antonio/`, `/elementor-2246/` (QR contact form) |
| Careers and applications | `/careers/`, `/hiring/`, `/f/` |
| Account and access | `/account/`, `/account-portal/`, `/login/`, `/logout/`, `/register/`, `/registration/`, `/password-reset/`, `/reset-password/`, `/members/`, `/members-2/`, `/portal-invitation/` |
| Company/admin/pricing | `/companies/`, `/company-profile/`, `/copper-prices/`, `/logistic-prices/`, `/pending-approvals/`, `/price-management/`, `/signup-requests/`, `/stocks/`, `/test-lme-price/`, `/user-quotes/` |

The existing navigation above the 3D experience links Manufacturers, Data
center, Products (line sheet), RMU solutions and Contact, with additional
mobile links to Careers and the original home. It remains unchanged.

## Functionality to retain

- Original navigation, contact routes, calculator and product destinations.
- Existing static-preview form submission safeguards in `local-preview.js`.
- Authentication and server-driven features remain static-preview limitations.
- Local loading/lazy rendering, reduced motion, fallback, resource cleanup and
  offscreen suspension of the protected experience.
- Full source and compiled-asset identity of the protected experience, checked
  after implementation, plus unchanged viewport dimensions and rendering.
