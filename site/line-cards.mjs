import { access, readFile } from 'node:fs/promises';
import path from 'node:path';

export const powerBar = {
  home: 'https://powerbarcopper.com/',
  calculator: 'https://powerbarcopper.com/#pb-estimate',
};

export const lineCards = [
  { id: 'pes', title: 'PES Product Line Sheet', description: 'Browse electrical distribution, critical power, protection and connectivity products.', page: '/pes-line-sheet/' },
  { id: 'data-center', title: 'Data Center Resources', downloadTitle: 'Data Center Line Card', description: 'Explore the data center power path and related equipment.', page: '/data-center/' },
  { id: 'copper', title: 'Copper Bus Bar & Fabrication', downloadTitle: 'Copper Line Card', description: 'Explore copper materials, finishes and custom fabrication.', page: '/copper-bus-bar/' },
  { id: 'e-house', title: 'E-House Solutions', downloadTitle: 'E-House Line Card', description: 'Explore prefabricated electrical enclosures and project requirements.', page: '/equipment-packages/e-houses/' },
  { id: 'rmu', title: 'GIS / RMU Line Card', description: 'View the existing guide to gas-insulated ring main units.', page: '/rmu-line-card/' },
];

export async function validateLineCards(root) {
  for (const { id, pdf, preview } of lineCards) {
    if (pdf) {
      if (!/^\/site\/assets\/.+\.pdf$/i.test(pdf)) throw new Error(`Invalid Line Cards PDF path: ${id}`);
      const contents = await readFile(path.join(root, pdf));
      if (contents.subarray(0, 5).toString() !== '%PDF-') throw new Error(`Invalid Line Cards PDF contents: ${id}`);
    }
    if (preview) await access(path.join(root, preview));
  }
}

export const lineCardDownload = (id) => {
  const entry = lineCards.find((card) => card.id === id);
  if (!entry) throw new Error(`Unknown Line Cards entry: ${id}`);
  return entry.pdf
    ? `<a class="pes-primary-action" href="${entry.pdf}" download>Download ${entry.downloadTitle ?? entry.title}</a>` : '';
};
