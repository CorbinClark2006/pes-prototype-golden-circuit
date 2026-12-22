const assets = '/site/assets/';
const homepage = '/homepage/assets/';
const productRoutes = new Set(['rmu-line-card']);

export function renderBrochurePreview() {
  return '<div class="pes-brochure-preview"><button type="button" disabled>Download product brochure</button></div>';
}

export const pageHeroes = {
  'equipment-packages': {
    title: 'Equipment packages',
    copy: 'Source electrical distribution, backup power, factory-built modules and data hall equipment through Power Electric Supply.',
    image: `${assets}equipment/electrical-gallery.webp`,
    alt: 'Electrical switchgear lineup in a distribution facility',
    action: ['Explore equipment', '#pes-product-details'],
    links: [['Electrical distribution', '#equipment-distribution'], ['Modular power', '#equipment-modular'], ['Backup power', '#equipment-backup'], ['Data hall & cooling', '#equipment-cooling']],
  },
  'components': {
    title: 'Components',
    copy: 'Cabling, circuit breakers, distribution, critical power and protection products, backed by preparation and delivery services.',
    image: `${homepage}components-detail-1536.webp`,
    small: `${homepage}components-detail-800.webp`,
    alt: 'Electrical components and connections',
    action: ['Explore components', '#pes-product-details'],
    links: componentGroups.map(({ title, id }) => [title, `#${id}`]),
  },
  'copper-bus-bar': {
    title: 'Copper Bus Bar & Fabrication Services',
    copy: 'Through PowerBar Copper, PES supplies bare, plated and custom-fabricated copper bus bar. Visit PowerBar Copper for detailed product information and planning tools.',
    image: `${homepage}plated-copper-1600.webp`,
    small: `${homepage}plated-copper-800.webp`,
    alt: 'Plated copper bus bar components',
    action: ['Visit PowerBar Copper ↗', powerBar.home],
    links: [['Material & finishes', '#pes-product-details'], ['Fabrication services', '#copper-fabrication'], ['Copper calculator', powerBar.calculator], ['Line Cards', '/line-cards/#copper']],
  },
  'pes-line-sheet': {
    title: 'PES line sheet',
    copy: 'Distribution, critical power, protection and cabling for mission-critical facilities, sourced and coordinated by one U.S.-based team.',
    image: `${homepage}equipment-lineup-1600.webp`,
    small: `${homepage}equipment-lineup-800.webp`,
    alt: 'Electrical switchgear lineup',
    action: ['Request a quote', '/contact/'],
    links: [['Distribution', '#dc-distribution'], ['Critical power', '#dc-critical'], ['Protection', '#dc-protection'], ['Cabling', '#dc-cabling'], ['Line Cards', '/line-cards/#pes']],
  },
  'manufacturers': {
    title: 'Manufacturers',
    copy: 'We work with leading manufacturers across the electrical industry',
    image: `${homepage}components-detail-1536.webp`,
    small: `${homepage}components-detail-800.webp`,
    alt: 'Electrical components and connections',
    action: ['Find a manufacturer', '#pes-product-details'],
    links: [['Manufacturer directory', '#pes-product-details'], ['PES line sheet', '/pes-line-sheet/'], ['Contact sales', '/contact/']],
  },
  'data-center': {
    title: 'Powering the AI data hall. From the high side to the rack.',
    copy: 'Rack power is climbing from tens of kilowatts toward a full megawatt.',
    image: `${assets}datacenter-unbranded-racks-1600w.webp`,
    small: `${assets}datacenter-unbranded-racks-800w.webp`,
    alt: 'Unbranded server cabinets in a bright data-center interior; illustrative, not a PES facility',
    credit: 'datacenter-unbranded-racks',
    action: ['Explore the power path', '#pes-product-details'],
    links: [['PES line sheet', '/pes-line-sheet/'], ['GIS / RMU solutions', '/rmu-line-card/'], ['Line Cards', '/line-cards/#data-center'], ['Contact sales engineering', '/contact/']],
  },
  'rmu-line-card': {
    title: 'GIS / RMU solutions',
    strap: 'Compact. Reliable. Scalable. Built for what’s next.',
    copy: 'Power Electric Supply provides complete GIS/RMU solutions by connecting you with global manufacturing capacity and delivering US-based engineering, procurement, project management, installation and support.',
    image: `${homepage}equipment-room-1600.webp`,
    small: `${homepage}equipment-room-1000.webp`,
    alt: 'Medium-voltage electrical distribution equipment',
    action: ['Request a quote', '/contact/'],
    links: [['Why GIS / RMU?', '#pes-product-details'], ['Equipment packages', '/equipment-packages/'], ['Data center', '/data-center/'], ['Line Cards', '/line-cards/#rmu']],
  },
  'company-profile': {
    title: 'Where innovation meets power.',
    copy: 'Power Electric Supply (PES) is your down-to-earth, dependable partner in electrical supply distribution. Beyond our specialized product lines, we strive to provide excellent, value-added services and become a trusted extension of your team.',
    image: `${assets}substation-switchgear-750kv-1600w.webp`,
    small: `${assets}substation-switchgear-750kv-800w.webp`,
    alt: 'Illustrative high-voltage switchgear at a transmission substation',
    credit: 'substation-switchgear-750kv',
    action: ['Work with PES', '/contact/'],
    links: [['Our products & services', '#pes-product-details'], ['Manufacturers', '/manufacturers/'], ['Our locations', '/locations/']],
  },
  'our-team': {
    title: 'Our Team',
    copy: 'A new name with deep roots in the industry. Founded by an industry veteran with 20+ years of experience.',
    image: '/wp-content/uploads/2026/10/Beige-Brown-Simple-Minimalist-My-Birthday-Vlog-Youtube-Thubnail-2-2048x1152-1-e1793277537630.png',
    alt: 'Power Electric Supply building in Irving, Texas',
    action: ['Contact sales', '/contact/'],
    links: [['Our Story', '/company-profile/'], ['Careers', '/careers/'], ['Locations', '/locations/']],
  },
  'contact': {
    title: 'Contact and locations',
    copy: 'Connect with Power Electric Supply for account questions, project sourcing, and quote validation.',
    image: '/wp-content/uploads/2026/10/Beige-Brown-Simple-Minimalist-My-Birthday-Vlog-Youtube-Thubnail-2-2048x1152-1-e1793277537630.png',
    alt: 'Power Electric Supply building in Irving, Texas',
    action: ['972-620-2600', 'tel:9726202600'],
    links: [['Email sales', 'mailto:sales@powerelectricsupply.com'], ['Send a request', '#pes-product-details'], ['All locations', '/locations/']],
  },
  'careers': {
    title: 'Build your career with PES',
    copy: 'Join the team. Send us your resume and we’ll be in touch.',
    image: `${homepage}equipment-room-1600.webp`,
    small: `${homepage}equipment-room-1000.webp`,
    alt: 'Electrical distribution equipment in an industrial environment',
    action: ['Apply to PES', '#pes-product-details'],
    links: [['Real industry work', '#pes-product-details'], ['Open positions', '/hiring/'], ['About PES', '/company-profile/']],
  },
  'locations': {
    title: 'Locations',
    copy: 'Dallas / Houston / San Antonio',
    image: '/wp-content/uploads/2026/10/Beige-Brown-Simple-Minimalist-My-Birthday-Vlog-Youtube-Thubnail-2-2048x1152-1-e1793277537630.png',
    alt: 'Power Electric Supply building in Irving, Texas',
    action: ['Contact sales', '/contact/'],
    links: [['Dallas', '/dallas/'], ['Houston', '/dallas-2/'], ['San Antonio', '/san-antonio/']],
  },
};

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export function renderPageHero(route) {
  const hero = pageHeroes[route];
  if (!hero) return '';
  return `<section class="pes-page-hero" aria-labelledby="pes-hero-title">
    <div class="pes-hero-layout"><div class="pes-hero-copy"><h1 id="pes-hero-title">${escape(hero.title)}</h1>${hero.strap ? `<p><strong>${escape(hero.strap)}</strong></p>` : ''}<p>${escape(hero.copy)}</p><a class="pes-primary-action" href="${hero.action[1]}">${escape(hero.action[0])}</a>${route === 'copper-bus-bar' ? lineCardDownload('copper') : productRoutes.has(route) ? renderBrochurePreview() : ''}</div>
    <figure class="pes-hero-visual"><img src="${hero.image}"${hero.small ? ` srcset="${hero.small} 800w, ${hero.image} 1600w" sizes="(max-width: 700px) 100vw, 58vw"` : ''} width="1600" height="1200" fetchpriority="high" decoding="async" alt="${escape(hero.alt)}"></figure></div>
    <nav class="pes-hero-links" aria-label="On this page">${hero.links.map(([text, href]) => `<a href="${href}">${escape(text)}</a>`).join('')}</nav>
  </section>`;
}
import { componentGroups } from './components.mjs';
import { lineCardDownload, powerBar } from './line-cards.mjs';
