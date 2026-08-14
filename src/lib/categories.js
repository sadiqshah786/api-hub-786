import {
  Bot, PawPrint, Palette, BookOpen, TrendingUp, MessageCircle, Bitcoin,
  ShoppingCart, Microscope, Clapperboard, Ticket, Landmark, UtensilsCrossed,
  Gamepad2, Building2, Stethoscope, Cpu, Briefcase, Map, Sparkles, Music,
  Newspaper, Quote, Wrench, ShieldCheck, Package, Globe, Dumbbell, CodeXml,
  Plane, CloudSun, PlugZap,
} from 'lucide-react'

// Per-category presentation: lucide glyph + a hue used for tints/badges.
export const CATEGORY_META = {
  'AI & Machine Learning':      { Icon: Bot,             hue: 268 },
  'Animals & Pets':             { Icon: PawPrint,        hue: 28 },
  'Art, Design & Photography':  { Icon: Palette,         hue: 330 },
  'Books & Libraries':          { Icon: BookOpen,        hue: 18 },
  'Business & Marketing':       { Icon: TrendingUp,      hue: 210 },
  'Communication & Messaging':  { Icon: MessageCircle,   hue: 200 },
  'Cryptocurrency & Blockchain':{ Icon: Bitcoin,         hue: 42 },
  'E-commerce & Shopping':      { Icon: ShoppingCart,    hue: 152 },
  'Education & Science':        { Icon: Microscope,      hue: 190 },
  'Entertainment & Movies':     { Icon: Clapperboard,    hue: 350 },
  'Events':                     { Icon: Ticket,          hue: 300 },
  'Finance & Banking':          { Icon: Landmark,        hue: 160 },
  'Food & Drink':               { Icon: UtensilsCrossed, hue: 12 },
  'Games & Comics':             { Icon: Gamepad2,        hue: 280 },
  'Government & Legal':         { Icon: Building2,       hue: 225 },
  'Health & Medical':           { Icon: Stethoscope,     hue: 172 },
  'IoT & Hardware':             { Icon: Cpu,             hue: 205 },
  'Jobs & Recruitment':         { Icon: Briefcase,       hue: 240 },
  'Maps & Geolocation':         { Icon: Map,             hue: 140 },
  'Miscellaneous':              { Icon: Sparkles,        hue: 255 },
  'Music & Audio':              { Icon: Music,           hue: 315 },
  'News & Media':               { Icon: Newspaper,       hue: 8 },
  'Personality & Quotes':       { Icon: Quote,           hue: 290 },
  'Productivity & Tools':       { Icon: Wrench,          hue: 250 },
  'Security & Authentication':  { Icon: ShieldCheck,     hue: 355 },
  'Shipping & Tracking':        { Icon: Package,         hue: 35 },
  'Social Media':               { Icon: Globe,           hue: 215 },
  'Sports & Fitness':           { Icon: Dumbbell,        hue: 100 },
  'Technology & Development':   { Icon: CodeXml,         hue: 235 },
  'Travel & Transportation':    { Icon: Plane,           hue: 195 },
  'Weather & Environment':      { Icon: CloudSun,        hue: 185 },
}

export const FALLBACK_META = { Icon: PlugZap, hue: 245 }

export const metaFor = (category) => CATEGORY_META[category] || FALLBACK_META

export const AUTH_LABELS = {
  none:    { label: 'No key needed', short: 'Open',    tone: 'green' },
  apiKey:  { label: 'API key',       short: 'API key', tone: 'amber' },
  oauth:   { label: 'OAuth',         short: 'OAuth',   tone: 'blue' },
  unknown: { label: 'Auth unknown',  short: 'Unknown', tone: 'slate' },
}
