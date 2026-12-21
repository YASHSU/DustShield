/**
 * Researched context shown on the Learn page. Each fact carries its source so the
 * page can cite it. Last reviewed December 2026.
 */

export interface Fact {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix: string;
  label: string;
  source: string;
  url: string;
}

const SOGA = 'https://www.stateofglobalair.org/sites/default/files/documents/2025-10/soga-2025-annual-report-executive-summary-infographic.pdf';
const DTE_SOGA = 'https://www.downtoearth.org.in/air/air-pollution-damaging-brain-health-worsening-disease-burden-in-india-soga-2025';
const CREA = 'https://energyandcleanair.org/publication/2026-progress-report-on-national-clean-air-programme/';
const PIB_NCAP = 'https://pib.gov.in/PressReleasePage.aspx?PRID=2307388';

export const HEALTH_FACTS: Fact[] = [
  { value: 2, suffix: ' million+', label: 'deaths in India linked to air pollution in 2023', source: 'State of Global Air 2025', url: SOGA },
  { value: 186, suffix: ' per 100k', label: 'India’s air pollution death rate, against 17 in high-income countries', source: 'State of Global Air 2025', url: DTE_SOGA },
  { value: 75, suffix: '%', label: 'of Indians live where annual PM2.5 is above the WHO interim target of 35 µg/m³', source: 'State of Global Air 2025', url: DTE_SOGA },
  { value: 89, suffix: '%', label: 'of those deaths were from heart and lung disease, diabetes, dementia and other NCDs', source: 'State of Global Air 2025', url: DTE_SOGA },
];

export const NCAP_FACTS: Fact[] = [
  { value: 40, suffix: '%', label: 'PM10 cut targeted by 2025–26 (vs 2017–18), or meeting the national standard', source: 'NCAP, revised 2022', url: CREA },
  { value: 23, suffix: ' cities', label: 'reached the 40% target, by CREA’s independent count (government reports 26)', source: 'CREA, Jan 2026', url: CREA },
  { value: 117, suffix: ' of 130', label: 'NCAP cities still exceeded the PM10 standard in 2025–26', source: 'CREA, Jan 2026', url: CREA },
  { value: 16423.56, decimals: 2, prefix: '₹', suffix: ' cr', label: 'performance grants released to NCAP cities, FY 2019–20 to 2025–26', source: 'Ministry of Environment, Jul 2026', url: PIB_NCAP },
];

export interface GrapRow {
  stage: string;
  band: string;
  aqi: string;
  color: string;
  text: string;
  examples: string;
}

/** Thresholds from the CAQM schedule. Example actions summarise typical measures; check caqm.nic.in for the live order. */
export const GRAP_STAGES: GrapRow[] = [
  { stage: 'Stage I', band: 'Poor', aqi: '201–300', color: '#FF7A00', text: '#1F0F00', examples: 'Dust-control rules enforced at construction sites, mechanised sweeping and water sprinkling on roads, curbs on open burning and polluting vehicles.' },
  { stage: 'Stage II', band: 'Very Poor', aqi: '301–400', color: '#E5262B', text: '#FFFFFF', examples: 'Daily sweeping and watering of major roads, anti-smog guns at hotspots, limits on diesel generator use, higher parking fees to cut private trips.' },
  { stage: 'Stage III', band: 'Severe', aqi: '401–450', color: '#8E0F14', text: '#FFFFFF', examples: 'Most construction and demolition halted, restrictions on older diesel and petrol vehicles, hybrid classes for younger students.' },
  { stage: 'Stage IV', band: 'Severe+', aqi: 'Above 450', color: '#4A0608', text: '#FFFFFF', examples: 'Entry of non-essential trucks stopped, all C&D work halted including linear projects, options for work from home and school closures.' },
];

export const GRAP_NOTES = [
  'Stages II to IV are invoked in advance, when IMD / IITM forecasts project the AQI will reach that stage.',
  'The September 2026 revision lists 25 actions under Stage I, 8 under Stage II, 10 under Stage III and 5 under Stage IV.',
  'Actions are cumulative: each stage adds to the ones below it.',
];

export interface Method {
  name: string;
  what: string;
  rule?: string;
  tag: 'Mandatory' | 'Proven' | 'Emerging';
}

export const DUST_METHODS: Method[] = [
  { name: 'Anti-smog guns (mist cannons)', what: 'Spray a fine water mist that captures airborne dust at the source.', rule: 'CPCB directs their use at construction sites over 20,000 m² built-up area; CAQM requires at least one for 5,000–10,000 m² in NCR.', tag: 'Mandatory' },
  { name: 'Wind-breaking screens and nets', what: 'Tall barriers and green nets around sites and stockpiles cut wind speed and dust escape.', rule: 'Delhi requires 100 GSM nets at construction and demolition sites.', tag: 'Mandatory' },
  { name: 'Water sprinkling', what: 'Regular wetting of exposed soil, haul roads and stockpiles.', rule: 'A CEEW study found sprinkling can significantly cut PM2.5 at construction sites.', tag: 'Proven' },
  { name: 'Covered transport', what: 'Tarpaulin covers and sealed tailgates on every truck moving fine material.', rule: 'Required under CPCB’s 2017 dust mitigation guidelines for construction material and C&D waste.', tag: 'Mandatory' },
  { name: 'Mechanised road sweeping', what: 'Vacuum sweepers lift deposited dust before traffic grinds and resuspends it.', rule: 'A standing GRAP Stage I measure in Delhi-NCR.', tag: 'Proven' },
  { name: 'Dust self-audit portals', what: 'Sites register and upload dust-control evidence for inspectors.', rule: 'Delhi links dust-portal registration to building plan approval.', tag: 'Emerging' },
  { name: 'Chemical dust suppressants', what: 'Salts such as calcium or magnesium chloride and binders hold road surfaces together for longer than water.', rule: 'Covered in US EPA AP-42 for unpaved roads; check SPCB approval before use in India.', tag: 'Emerging' },
  { name: 'Greening and paving road shoulders', what: 'Paving or planting bare verges removes a major, constant dust source.', rule: 'Funded through many NCAP city action plans.', tag: 'Proven' },
];

export const LEARN_SOURCES = [
  { name: 'State of Global Air 2025 (HEI / IHME)', use: 'Health burden of air pollution in India', url: SOGA },
  { name: 'Down To Earth on SoGA 2025', use: 'India figures from the report', url: DTE_SOGA },
  { name: 'CREA: Tracing the Hazy Air 2026', use: 'Independent NCAP progress assessment', url: CREA },
  { name: 'PIB: NCAP funding and progress', use: 'Government figures on NCAP', url: PIB_NCAP },
  { name: 'CAQM (Commission for Air Quality Management)', use: 'GRAP schedule and live orders', url: 'https://caqm.nic.in/' },
  { name: 'News On AIR: revised GRAP, Sep 2026', use: 'Action counts per stage', url: 'https://newsonair.gov.in/caqm-approves-revised-grap-schedule-for-national-capital-region/' },
  { name: 'PIB: CPCB dust mitigation directions', use: 'Anti-smog guns and site measures', url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2086127' },
  { name: 'The Statesman: Delhi C&D dust norms', use: '100 GSM nets and dust portal', url: 'https://www.thestatesman.com/cities/dppcc-crackdown-on-cd-sites-dust-portal-registration-now-mandatory-for-building-plan-approval-1503436578.html' },
  { name: 'CEEW on construction dust', use: 'Effect of sprinkling on PM2.5', url: 'https://www.ceew.in/node/4792' },
];
