import type { Feature, FeatureCollection, LineGeometry, PointGeometry, PolygonGeometry } from '../../types';
import { makeLine, makePolygon, pointCollection, ringAround, type PointSpec } from '../mockGenerators';

/* --------------------------- Conflict zones (2026) --------------------------- */

const conflictZones: Array<[string, number, number, number, 'high' | 'critical', string]> = [
  ['Eastern Ukraine', 37.5, 48.3, 3.4, 'critical', 'Active frontline combat operations.'],
  ['Gaza Strip', 34.4, 31.4, 0.5, 'critical', 'Urban conflict and humanitarian crisis.'],
  ['Yemen', 46.0, 15.5, 4.0, 'high', 'Multi-party civil conflict, Red Sea strikes.'],
  ['Somalia', 45.5, 4.0, 3.5, 'high', 'Insurgency and counter-terror operations.'],
  ['Myanmar', 96.5, 21.0, 3.8, 'high', 'Civil war between junta and resistance forces.'],
  ['Sahel Region', 0.0, 15.0, 5.5, 'high', 'Jihadist insurgency across tri-border area.'],
  ['South China Sea (disputed)', 114.0, 12.0, 4.5, 'high', 'Contested maritime claims and standoffs.'],
  ['Taiwan Strait', 119.8, 24.2, 1.8, 'high', 'Military pressure and exercise activity.'],
  ['Sudan', 30.2, 15.0, 4.2, 'critical', 'RSF-SAF civil war, mass displacement.'],
  ['Eastern DRC', 29.2, -1.7, 2.2, 'high', 'M23 offensive and militia violence.'],
  ['Haiti', -72.3, 18.8, 1.4, 'high', 'Gang control of capital region.'],
];

/* ------------------------------ Event points ------------------------------ */

const PROTESTS: PointSpec[] = [
  ['Pension reform march', 'France', 2.35, 48.86, 'medium'],
  ['Farmers blockade', 'Germany', 13.4, 52.52, 'medium'],
  ['Anti-corruption rally', 'Serbia', 20.46, 44.8, 'medium'],
  ['Student demonstrations', 'Bangladesh', 90.4, 23.8, 'high'],
  ['Fuel price protests', 'Nigeria', 3.4, 6.45, 'high'],
  ['Water rights march', 'Chile', -70.65, -33.45, 'low'],
  ['Labor strike wave', 'Argentina', -58.38, -34.6, 'medium'],
  ['Election protest', 'Georgia', 44.8, 41.7, 'high'],
  ['Anti-junta resistance', 'Myanmar', 96.15, 16.8, 'critical'],
  ['Land rights protest', 'India', 77.2, 28.61, 'medium'],
  ['Cost-of-living rally', 'UK', -0.12, 51.5, 'low'],
  ['Indigenous rights march', 'Brazil', -47.9, -15.8, 'medium'],
  ['Anti-government rally', 'Kenya', 36.82, -1.29, 'high'],
  ['University sit-ins', 'USA', -73.96, 40.81, 'low'],
  ['Port workers strike', 'Australia', 151.2, -33.86, 'low'],
  ['Judicial reform protest', 'Israel', 34.78, 32.08, 'medium'],
  ['Mining protest', 'Peru', -75.0, -12.05, 'medium'],
  ['Draft protest', 'Ukraine', 24.03, 49.84, 'medium'],
];

const ARMED_CONFLICT_EVENTS: PointSpec[] = [
  ['Drone strike — Kharkiv oblast', 'Ukraine', 36.9, 49.6, 'critical'],
  ['Artillery exchange — Avdiivka axis', 'Ukraine', 37.75, 48.14, 'critical'],
  ['Missile intercept — Eilat', 'Israel', 34.95, 29.55, 'high'],
  ['IED attack — Mogadishu', 'Somalia', 45.32, 2.04, 'high'],
  ['Ambush — Ménaka region', 'Mali', 2.4, 15.9, 'high'],
  ['Clash — Rakhine State', 'Myanmar', 92.9, 20.15, 'high'],
  ['Raid — North Kivu', 'DR Congo', 29.2, -1.3, 'high'],
  ['Shelling — Blue Line', 'Lebanon', 35.45, 33.1, 'high'],
  ['UAV attack — Red Sea vessel', 'Yemen', 42.5, 14.0, 'critical'],
  ['Gang assault — Port-au-Prince', 'Haiti', -72.34, 18.54, 'high'],
  ['Skirmish — Kashmir LoC', 'India', 74.3, 34.0, 'medium'],
  ['Firefight — Cabo Delgado', 'Mozambique', 40.0, -12.3, 'medium'],
  ['Airstrike — Idlib', 'Syria', 36.6, 35.9, 'high'],
  ['Border clash — Kyrgyz-Tajik', 'Kyrgyzstan', 70.9, 40.05, 'medium'],
  ['Cartel violence — Sinaloa', 'Mexico', -107.4, 24.8, 'high'],
  ['Militia raid — Abyei', 'Sudan', 28.4, 9.6, 'high'],
  ['ELN attack — Arauca', 'Colombia', -70.75, 7.08, 'medium'],
  ['Piracy incident — Gulf of Guinea', 'Nigeria', 3.0, 3.8, 'medium'],
];

/* --------------------------- Displacement arrows --------------------------- */

const displacementFlows: Array<[string, [number, number][], number, string]> = [
  ['Sudan → Chad', [[30.0, 14.5], [25.0, 14.2], [21.5, 13.5]], 620_000, 'Refugees fleeing Darfur fighting.'],
  ['Sudan → South Sudan', [[30.5, 13.0], [31.0, 10.5], [31.6, 7.9]], 480_000, 'Returnees and refugees southbound.'],
  ['Ukraine → Poland', [[30.5, 50.4], [25.5, 51.0], [21.0, 52.2]], 950_000, 'War displacement to EU.'],
  ['Myanmar → Bangladesh', [[93.5, 20.5], [92.5, 21.0], [92.15, 21.2]], 750_000, 'Rohingya displacement corridor.'],
  ['Venezuela → Colombia', [[-66.9, 10.5], [-70.0, 8.5], [-74.1, 4.7]], 1_800_000, 'Economic migration flow.'],
  ['Haiti → Dominican Republic', [[-72.3, 18.55], [-71.1, 18.5], [-69.9, 18.5]], 200_000, 'Violence-driven displacement.'],
  ['Sahel → Coastal West Africa', [[-1.5, 14.5], [-1.0, 10.5], [-0.2, 6.7]], 350_000, 'Insurgency displacement southward.'],
  ['DRC → Uganda', [[29.3, -1.5], [29.9, 0.0], [30.6, 0.6]], 520_000, 'Kivu conflict displacement.'],
  ['Gaza internal displacement', [[34.47, 31.5], [34.35, 31.35], [34.25, 31.22]], 1_500_000, 'Repeated internal displacement.'],
  ['Afghanistan → Pakistan', [[68.9, 34.4], [70.5, 33.5], [71.5, 33.0]], 600_000, 'Return and refugee flows.'],
  ['Somalia → Kenya', [[42.5, 0.5], [41.0, -0.5], [40.3, -1.1]], 300_000, 'Drought and conflict displacement.'],
  ['Nicaragua → Costa Rica', [[-86.2, 12.1], [-85.5, 11.0], [-84.1, 9.9]], 150_000, 'Political exodus.'],
];

/* ------------------------- Climate & weather polygons ------------------------- */

const climateAnomalies: Array<[string, number, number, number, 'low' | 'medium' | 'high', string]> = [
  ['Amazon drought anomaly', -62.0, -4.0, 6.0, 'high', 'Rainfall 45% below seasonal norm.'],
  ['Horn of Africa drought', 44.0, 6.0, 5.0, 'high', 'Fifth consecutive failed rainy season.'],
  ['Mediterranean heat anomaly', 15.0, 38.0, 5.5, 'medium', 'SST +3.1°C above baseline.'],
  ['Indian heatwave belt', 78.0, 24.0, 5.0, 'high', 'Wet-bulb temperatures approaching limits.'],
  ['Australian marine heatwave', 155.0, -30.0, 5.0, 'medium', 'Coral bleaching alert level 2.'],
  ['Arctic sea-ice anomaly', 0.0, 80.0, 8.0, 'high', 'Extent at record seasonal low.'],
  ['Sahel rainfall deficit', 5.0, 14.0, 5.5, 'medium', 'Crop stress developing.'],
  ['Andean glacier retreat', -70.0, -15.0, 3.0, 'medium', 'Accelerated mass loss measured.'],
  ['US Southwest megadrought', -111.0, 36.0, 4.5, 'high', 'Reservoir levels critical.'],
  ['Siberian permafrost thaw', 110.0, 66.0, 7.0, 'medium', 'Methane emission hotspots.'],
  ['El Niño Pacific warm pool', -140.0, 0.0, 9.0, 'medium', 'ONI +1.8 strong event.'],
];

const weatherAlerts: Array<[string, number, number, number, 'medium' | 'high' | 'critical', string]> = [
  ['Typhoon warning — Luzon', 122.0, 16.5, 3.0, 'critical', 'Category 4 landfall expected 36h.'],
  ['Hurricane watch — Gulf Coast', -90.0, 27.5, 3.5, 'high', 'Rapid intensification forecast.'],
  ['Cyclone alert — Bay of Bengal', 88.0, 18.0, 3.2, 'high', 'Storm surge risk for delta.'],
  ['Severe flooding — Rhine basin', 7.5, 50.0, 2.2, 'high', 'River levels above danger mark.'],
  ['Blizzard warning — Great Plains', -100.0, 44.0, 3.5, 'medium', 'Whiteout conditions expected.'],
  ['Dust storm — Arabian Peninsula', 45.0, 24.0, 4.0, 'medium', 'Visibility below 500m.'],
  ['Wildfire emergency — SE Australia', 148.0, -36.5, 2.8, 'critical', 'Catastrophic fire danger rating.'],
  ['Monsoon flooding — Pakistan', 68.5, 26.5, 3.0, 'high', 'Indus flood warning issued.'],
  ['Atmospheric river — California', -122.0, 38.5, 2.5, 'medium', 'Heavy precipitation event.'],
  ['Heat dome — Southern Europe', 3.0, 40.0, 4.0, 'high', 'Temperatures exceeding 45°C.'],
];

/* ------------------------------- Assembly ------------------------------- */

const conflictZoneFeatures: Feature<PolygonGeometry>[] = conflictZones.map(([name, lon, lat, radius, severity, description]) =>
  makePolygon('conflict', name, severity, description, ringAround(lon, lat, radius), 24 * 30),
);

export const crisisPointLayers: Record<string, FeatureCollection<PointGeometry>> = {
  protests: pointCollection('protest', PROTESTS),
  armedConflict: pointCollection('ace', ARMED_CONFLICT_EVENTS),
};

export const crisisPolygonLayers: Record<string, FeatureCollection<PolygonGeometry>> = {
  conflictZones: { type: 'FeatureCollection', features: conflictZoneFeatures },
  climateAnomalies: {
    type: 'FeatureCollection',
    features: climateAnomalies.map(([name, lon, lat, r, sev, desc]) =>
      makePolygon('climate', name, sev, desc, ringAround(lon, lat, r), 24 * 14),
    ),
  },
  weatherAlerts: {
    type: 'FeatureCollection',
    features: weatherAlerts.map(([name, lon, lat, r, sev, desc]) =>
      makePolygon('wx', name, sev, desc, ringAround(lon, lat, r), 72),
    ),
  },
};

export const crisisArrowLayers: Record<string, FeatureCollection<LineGeometry>> = {
  displacementFlows: {
    type: 'FeatureCollection',
    features: displacementFlows.map(([name, coords, people, desc]) => {
      const feature = makeLine('flow', name, 'displacement', coords, 0);
      feature.properties.description = `${desc} Estimated ${people.toLocaleString('en-US')} people.`;
      feature.properties.severity = people > 700_000 ? 'critical' : people > 300_000 ? 'high' : 'medium';
      return feature;
    }),
  },
};
