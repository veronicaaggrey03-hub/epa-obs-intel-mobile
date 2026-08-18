export type SectorTheme = {
  key: string;
  label: string;
  accent: string;
  accentDark: string;
  accentSoft: string;
  accentBorder: string;
  highlight: string;
  textOnAccent: string;
  icon?: string;
};

export const TOP_LEVEL_SCREENING_SECTORS = [
  { label: 'Healthcare', value: 'healthcare' },
  { label: 'Hospitality', value: 'hospitality' },
  { label: 'Fuel Service Station', value: 'fuel_service_station' },
  { label: 'LPG', value: 'lpg' },
  { label: 'Mine Support Services', value: 'mining_support' },
  { label: 'Mining / Extractive', value: 'actual_mining' },
  { label: 'Manufacturing / Processing', value: 'manufacturing' },
  { label: 'Infrastructure / General Development', value: 'infrastructure' },
  { label: 'Agrochemical / Pesticides', value: 'agrochemical' },
  { label: 'Gold Buying / Precious Minerals', value: 'gold_buying' },
  { label: 'Telecommunications / Mast', value: 'mast' },
  { label: 'Car Wash', value: 'car_wash' },
  { label: 'Agriculture / Agro-based', value: 'agriculture' },
] as const;

export const SECTOR_THEMES: Record<string, SectorTheme> = {
  healthcare: {
    key: 'healthcare',
    label: 'Healthcare',
    accent: '#0891B2',
    accentDark: '#164E63',
    accentSoft: '#ECFEFF',
    accentBorder: '#A5F3FC',
    highlight: '#67E8F9',
    textOnAccent: '#FFFFFF',
  },
  hospitality: {
    key: 'hospitality',
    label: 'Hospitality',
    accent: '#6B1F3A',
    accentDark: '#4A1027',
    accentSoft: '#FFF7ED',
    accentBorder: '#F5C2CF',
    highlight: '#F5B51B',
    textOnAccent: '#FFFFFF',
  },
  fuel_service_station: {
    key: 'fuel_service_station',
    label: 'Fuel Service Station',
    accent: '#123B5D',
    accentDark: '#0B2740',
    accentSoft: '#EFF6FF',
    accentBorder: '#93C5FD',
    highlight: '#F4C430',
    textOnAccent: '#FFFFFF',
  },
  lpg: {
    key: 'lpg',
    label: 'LPG',
    accent: '#C2410C',
    accentDark: '#7C2D12',
    accentSoft: '#FFF7ED',
    accentBorder: '#FDBA74',
    highlight: '#F59E0B',
    textOnAccent: '#FFFFFF',
  },
  mining_support: {
    key: 'mining_support',
    label: 'Mine Support Services',
    accent: '#475569',
    accentDark: '#1E293B',
    accentSoft: '#F8FAFC',
    accentBorder: '#CBD5E1',
    highlight: '#F59E0B',
    textOnAccent: '#FFFFFF',
  },
  actual_mining: {
    key: 'actual_mining',
    label: 'Mining / Extractive',
    accent: '#9A3412',
    accentDark: '#431407',
    accentSoft: '#FFF7ED',
    accentBorder: '#FED7AA',
    highlight: '#FDBA74',
    textOnAccent: '#FFFFFF',
    icon: 'hammer-outline'
  },

manufacturing: {
  key: 'manufacturing',
  label: 'Manufacturing / Processing',

  accent: '#1E40AF',
  accentDark: '#172554',
  accentSoft: '#EFF6FF',
  accentBorder: '#93C5FD',

  // safety orange makes it clearly different from Infrastructure
  highlight: '#F97316',

  textOnAccent: '#FFFFFF',

  icon: 'cog-outline',
},

  infrastructure: {
    key: 'infrastructure',
    label: 'Infrastructure / General Development',
    accent: '#4338CA',
    accentDark: '#312E81',
    accentSoft: '#EEF2FF',
    accentBorder: '#C7D2FE',
    highlight: '#38BDF8',
    textOnAccent: '#FFFFFF',
  },

  agrochemical: {
    key: 'agrochemical',
    label: 'Agrochemical / Pesticides',
    accent: '#5B3A1E',
    accentDark: '#3A2412',
    accentSoft: '#FEFCE8',
    accentBorder: '#D9F99D',
    highlight: '#A3E635',
    textOnAccent: '#FFFFFF',
  },

  gold_buying: {
    key: 'gold_buying',
    label: 'Gold Buying / Precious Minerals',
    accent: '#A16207',
    accentDark: '#422006',
    accentSoft: '#FFFBEB',
    accentBorder: '#FDE68A',
    highlight: '#FACC15',
    textOnAccent: '#FFFFFF',
    icon: 'diamond-outline'
  },

  mast: {
    key: 'mast',
    label: 'Telecommunications / Mast',
    accent: '#7E22CE',
    accentDark: '#3B0764',
    accentSoft: '#FAF5FF',
    accentBorder: '#E9D5FF',
    highlight: '#D8B4FE',
    textOnAccent: '#FFFFFF',
  },
  car_wash: {
    key: 'car_wash',
    label: 'Car Wash',
    accent: '#0F6B78',
    accentDark: '#0B3F49',
    accentSoft: '#ECFEFF',
    accentBorder: '#99F6E4',
    highlight: '#2DD4BF',
    textOnAccent: '#FFFFFF',
  },
  agriculture: {
    key: 'agriculture',
    label: 'Agriculture / Agro-based',
    accent: '#3F6212',
    accentDark: '#1A2E05',
    accentSoft: '#F7FEE7',
    accentBorder: '#BEF264',
    highlight: '#84CC16',
    textOnAccent: '#FFFFFF',
    icon: 'earth-outline'
  },
};

const FALLBACK_THEME: SectorTheme = {
  key: 'default',
  label: 'Undertaking',
  accent: '#047857',
  accentDark: '#065F46',
  accentSoft: '#ECFDF5',
  accentBorder: '#A7F3D0',
  highlight: '#22D3EE',
  textOnAccent: '#FFFFFF',
};

export function getSectorTheme(sector?: string | null): SectorTheme {
  if (!sector) return FALLBACK_THEME;
  return SECTOR_THEMES[sector] || FALLBACK_THEME;
}