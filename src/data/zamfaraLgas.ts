export interface ZamfaraLGA {
  name: string;
  zone: 'Central' | 'North' | 'West';
  headquarters: string;
  /** Schematic SVG map coordinates (viewBox 0 0 480 340) */
  x: number;
  y: number;
  isCapital?: boolean;
}

export const ZAMFARA_LGAS: ZamfaraLGA[] = [
  // Zamfara North
  { name: 'Shinkafi', zone: 'North', headquarters: 'Shinkafi', x: 300, y: 66 },
  { name: 'Zurmi', zone: 'North', headquarters: 'Zurmi', x: 368, y: 100 },
  { name: 'Kaura Namoda', zone: 'North', headquarters: 'Kaura Namoda', x: 314, y: 118 },
  { name: 'Birnin Magaji/Kiyaw', zone: 'North', headquarters: 'Birnin Magaji', x: 355, y: 146 },

  // Zamfara Central
  { name: 'Bungudu', zone: 'Central', headquarters: 'Bungudu', x: 256, y: 162 },
  { name: 'Gusau', zone: 'Central', headquarters: 'Gusau', x: 308, y: 204, isCapital: true },
  { name: 'Tsafe', zone: 'Central', headquarters: 'Tsafe', x: 364, y: 238 },
  { name: 'Maru', zone: 'Central', headquarters: 'Maru', x: 238, y: 228 },

  // Zamfara West
  { name: 'Bakura', zone: 'West', headquarters: 'Bakura', x: 160, y: 120 },
  { name: 'Talata Mafara', zone: 'West', headquarters: 'Talata Mafara', x: 202, y: 138 },
  { name: 'Maradun', zone: 'West', headquarters: 'Maradun', x: 212, y: 184 },
  { name: 'Anka', zone: 'West', headquarters: 'Anka', x: 158, y: 214 },
  { name: 'Bukkuyum', zone: 'West', headquarters: 'Bukkuyum', x: 108, y: 224 },
  { name: 'Gummi', zone: 'West', headquarters: 'Gummi', x: 76, y: 192 },
];

export const ZAMFARA_LGA_NAMES = ZAMFARA_LGAS.map((l) => l.name);
