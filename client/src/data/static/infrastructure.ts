import type { FeatureCollection, LineGeometry, PointGeometry } from '../../types';
import { makeLine, pointCollection, type PointSpec } from '../mockGenerators';

/* ---------------------------- Economic points ---------------------------- */

const AI_DATA_CENTERS: PointSpec[] = [
  ['Ashburn Data Center Alley', 'USA', -77.5, 39.0, 'high', 'Largest DC concentration on Earth.'],
  ['The Dalles (Google)', 'USA', -121.2, 45.6, 'medium'],
  ['Council Bluffs (Google)', 'USA', -95.9, 41.2, 'medium'],
  ['Abilene Stargate Campus', 'USA', -99.7, 32.4, 'high'],
  ['Phoenix Mesa Cluster', 'USA', -111.7, 33.4, 'medium'],
  ['Quebec Hydro Cluster', 'Canada', -71.2, 46.8, 'low'],
  ['Querétaro DC Hub', 'Mexico', -100.4, 20.6, 'low'],
  ['São Paulo DC Corridor', 'Brazil', -46.7, -23.55, 'medium'],
  ['Santiago Quilicura Hub', 'Chile', -70.7, -33.35, 'low'],
  ['Dublin Cloud Ring', 'Ireland', -6.4, 53.4, 'high', 'EU hyperscale hub; grid constrained.'],
  ['Amsterdam Schiphol Ring', 'Netherlands', 4.8, 52.3, 'medium'],
  ['Frankfurt DE-CIX Hub', 'Germany', 8.7, 50.1, 'high'],
  ['London Slough Estate', 'UK', -0.6, 51.5, 'medium'],
  ['Hamina (Google)', 'Finland', 27.2, 60.6, 'low'],
  ['Johannesburg Teraco', 'South Africa', 28.1, -26.2, 'medium'],
  ['Tel Aviv AI Cluster', 'Israel', 34.8, 32.05, 'medium'],
  ['Jebel Ali DC Park', 'UAE', 55.1, 25.0, 'medium'],
  ['Mumbai Navi DC Park', 'India', 73.0, 19.1, 'high'],
  ['Singapore Jurong Hub', 'Singapore', 103.7, 1.33, 'high'],
  ['Hohhot Cloud Valley', 'China', 111.7, 40.8, 'high'],
  ['Guizhou Gui-An Cluster', 'China', 106.6, 26.6, 'medium'],
  ['Tokyo Inzai Campus', 'Japan', 140.1, 35.8, 'medium'],
  ['Seoul Gasan Hub', 'South Korea', 126.9, 37.48, 'medium'],
  ['Sydney Eastern Creek', 'Australia', 150.85, -33.8, 'medium'],
  ['Melbourne West Footscray', 'Australia', 144.9, -37.8, 'low'],
];

const ECONOMIC_CENTERS: PointSpec[] = [
  ['New York — NYSE/NASDAQ', 'USA', -74.01, 40.71, 'high'],
  ['Chicago — CME', 'USA', -87.63, 41.88, 'medium'],
  ['San Francisco — VC Hub', 'USA', -122.4, 37.79, 'medium'],
  ['Toronto — TSX', 'Canada', -79.38, 43.65, 'low'],
  ['Mexico City — BMV', 'Mexico', -99.13, 19.43, 'low'],
  ['São Paulo — B3', 'Brazil', -46.63, -23.55, 'medium'],
  ['Buenos Aires — BYMA', 'Argentina', -58.37, -34.6, 'low'],
  ['London — LSE', 'UK', -0.09, 51.51, 'high'],
  ['Frankfurt — ECB/Börse', 'Germany', 8.68, 50.11, 'high'],
  ['Paris — Euronext', 'France', 2.34, 48.86, 'medium'],
  ['Zurich — SIX', 'Switzerland', 8.54, 47.37, 'medium'],
  ['Moscow — MOEX', 'Russia', 37.62, 55.75, 'medium'],
  ['Dubai — DIFC', 'UAE', 55.28, 25.21, 'medium'],
  ['Riyadh — Tadawul', 'Saudi Arabia', 46.68, 24.69, 'medium'],
  ['Johannesburg — JSE', 'South Africa', 28.05, -26.2, 'low'],
  ['Lagos — NGX', 'Nigeria', 3.42, 6.45, 'low'],
  ['Nairobi — NSE', 'Kenya', 36.82, -1.29, 'low'],
  ['Mumbai — BSE/NSE', 'India', 72.83, 18.93, 'high'],
  ['Shanghai — SSE', 'China', 121.5, 31.23, 'high'],
  ['Shenzhen — SZSE', 'China', 114.06, 22.54, 'medium'],
  ['Hong Kong — HKEX', 'China', 114.16, 22.28, 'high'],
  ['Singapore — SGX', 'Singapore', 103.85, 1.28, 'high'],
  ['Tokyo — JPX', 'Japan', 139.77, 35.68, 'high'],
  ['Seoul — KRX', 'South Korea', 126.98, 37.57, 'medium'],
  ['Sydney — ASX', 'Australia', 151.21, -33.87, 'medium'],
];

const CRITICAL_MINERALS: PointSpec[] = [
  ['Bayan Obo REE Mine', 'China', 109.97, 41.8, 'high', 'World’s largest rare-earth deposit.'],
  ['Ganzhou REE Cluster', 'China', 114.9, 25.8, 'high'],
  ['Mountain Pass REE', 'USA', -115.5, 35.5, 'medium'],
  ['Thacker Pass Lithium', 'USA', -118.1, 41.7, 'medium'],
  ['Salar de Atacama Lithium', 'Chile', -68.3, -23.5, 'high'],
  ['Salar de Uyuni Lithium', 'Bolivia', -67.5, -20.3, 'medium'],
  ['Lithium Triangle — Hombre Muerto', 'Argentina', -66.9, -25.4, 'medium'],
  ['Kolwezi Cobalt Belt', 'DR Congo', 25.5, -10.7, 'critical', '~70% of global cobalt supply.'],
  ['Tenke Fungurume', 'DR Congo', 26.2, -10.6, 'high'],
  ['Norilsk Nickel Complex', 'Russia', 88.2, 69.35, 'high'],
  ['Sudbury Nickel Basin', 'Canada', -81.0, 46.5, 'medium'],
  ['Greenbushes Lithium', 'Australia', 116.06, -33.85, 'high'],
  ['Pilbara Iron/Lithium', 'Australia', 118.6, -21.2, 'medium'],
  ['Mount Weld REE', 'Australia', 122.55, -28.86, 'medium'],
  ['Bushveld Platinum Complex', 'South Africa', 27.5, -25.0, 'high'],
  ['Grasberg Copper-Gold', 'Indonesia', 137.1, -4.05, 'high'],
  ['Morowali Nickel Park', 'Indonesia', 121.9, -2.7, 'high'],
  ['Cerro Verde Copper', 'Peru', -71.6, -16.5, 'medium'],
  ['Escondida Copper', 'Chile', -69.07, -24.27, 'high'],
  ['Kvanefjeld REE Project', 'Greenland', -46.0, 60.97, 'medium'],
  ['Jadar Lithium Project', 'Serbia', 19.2, 44.4, 'medium'],
  ['Kachin Jade/REE Zone', 'Myanmar', 96.3, 25.4, 'high'],
];

const CHOKEPOINTS: PointSpec[] = [
  ['Strait of Hormuz', 'Iran/Oman', 56.5, 26.6, 'critical', '~20% of global oil transits daily.'],
  ['Strait of Malacca', 'Malaysia/Indonesia', 100.7, 2.5, 'critical', 'Primary Asia-Europe shipping artery.'],
  ['Suez Canal', 'Egypt', 32.35, 30.5, 'critical', '~12% of global trade volume.'],
  ['Panama Canal', 'Panama', -79.7, 9.1, 'high', 'Drought-constrained transit capacity.'],
  ['Bab-el-Mandeb', 'Yemen/Djibouti', 43.4, 12.6, 'critical', 'Red Sea gateway under missile threat.'],
  ['Strait of Gibraltar', 'Spain/Morocco', -5.6, 35.97, 'medium'],
  ['Dardanelles', 'Turkey', 26.4, 40.2, 'high'],
  ['Bosphorus', 'Turkey', 29.05, 41.1, 'high', 'Black Sea grain corridor access.'],
  ['Cook Strait', 'New Zealand', 174.5, -41.2, 'low'],
  ['Taiwan Strait', 'Taiwan', 119.5, 24.5, 'high'],
  ['Luzon Strait', 'Philippines', 121.0, 20.5, 'medium'],
  ['Strait of Dover', 'UK/France', 1.4, 51.0, 'medium'],
  ['Danish Straits', 'Denmark', 12.6, 55.7, 'medium'],
  ['Kerch Strait', 'Crimea', 36.5, 45.3, 'high'],
  ['Mozambique Channel', 'Mozambique', 41.0, -17.0, 'low'],
  ['Cape of Good Hope', 'South Africa', 18.5, -34.4, 'medium', 'Red Sea diversion route.'],
  ['Strait of Magellan', 'Chile', -71.0, -53.5, 'low'],
  ['Sunda Strait', 'Indonesia', 105.9, -5.9, 'medium'],
  ['Lombok Strait', 'Indonesia', 115.7, -8.7, 'low'],
  ['Bering Strait', 'USA/Russia', -169.0, 65.8, 'low', 'Emerging Arctic route.'],
];

/* ------------------------------- Lines ------------------------------- */

const cables: Array<[string, [number, number][], number]> = [
  ['TAT-14', [[-74.0, 40.5], [-50.0, 45.0], [-20.0, 48.5], [-4.5, 50.0], [1.5, 50.9]], 15_428],
  ['MAREA', [[-75.9, 36.85], [-45.0, 38.0], [-20.0, 40.0], [-8.7, 43.4]], 6_605],
  ['Hibernia Express', [[-53.0, 47.5], [-30.0, 50.0], [-10.0, 51.5], [-4.5, 53.3]], 4_600],
  ['Pacific Light Cable', [[-118.4, 33.7], [-140.0, 30.0], [-170.0, 25.0], [151.0, 15.0], [121.0, 14.6]], 12_971],
  ['FASTER', [[-122.3, 37.0], [-150.0, 33.0], [-180.0, 30.0], [155.0, 36.0], [140.7, 35.3]], 11_629],
  ['SEA-ME-WE 4', [[5.4, 43.3], [10.0, 37.0], [32.3, 31.3], [43.5, 12.5], [58.0, 15.0], [72.8, 18.9], [80.2, 6.0], [100.3, 5.4], [103.8, 1.3]], 18_800],
  ['SEA-ME-WE 5', [[5.0, 43.2], [18.0, 35.5], [32.4, 31.2], [39.0, 15.0], [45.0, 12.0], [67.0, 24.8], [80.0, 5.8], [98.0, 7.0], [103.5, 1.4]], 20_000],
  ['WACS', [[-9.2, 38.7], [-15.0, 27.0], [-17.0, 14.7], [-4.0, 5.3], [3.4, 6.4], [9.7, 4.0], [13.2, -8.8], [18.4, -33.9]], 14_530],
  ['SAT-3', [[-9.4, 38.7], [-16.9, 14.7], [-4.0, 5.3], [3.4, 6.4], [11.8, -4.8], [18.4, -33.9]], 14_350],
  ['EAC-C2C', [[114.2, 22.3], [121.5, 25.0], [126.6, 37.4], [139.7, 35.5], [121.0, 14.6], [103.8, 1.35]], 36_800],
  ['APCN-2', [[103.8, 1.3], [114.2, 22.25], [121.5, 31.2], [126.6, 35.1], [139.7, 34.9]], 19_000],
  ['2Africa', [[-5.8, 35.8], [-17.0, 14.6], [3.4, 6.35], [18.4, -34.0], [39.7, -4.0], [43.3, 11.6], [32.3, 31.25], [28.9, 41.0]], 45_000],
  ['Polar Express (RU)', [[33.1, 69.0], [60.0, 73.0], [104.3, 77.7], [158.6, 53.0], [131.9, 43.1]], 12_650],
  ['Australia-Singapore Cable', [[115.86, -31.95], [110.0, -15.0], [104.0, -5.0], [103.85, 1.3]], 4_600],
];

const pipelines: Array<[string, string, [number, number][], number, 'active' | 'inactive' | 'planned']> = [
  ['Nord Stream 1', 'gas', [[30.6, 59.9], [24.0, 57.0], [18.0, 55.5], [13.6, 54.1]], 1_222, 'inactive'],
  ['TurkStream', 'gas', [[37.4, 44.9], [33.0, 43.0], [28.0, 41.6]], 930, 'active'],
  ['Druzhba Pipeline', 'oil', [[52.3, 54.9], [37.6, 54.2], [30.3, 53.9], [23.6, 52.1], [19.0, 51.0], [14.3, 51.0]], 4_000, 'active'],
  ['Power of Siberia', 'gas', [[113.5, 62.0], [126.6, 51.9], [127.5, 45.8], [126.6, 45.75]], 3_000, 'active'],
  ['Trans-Alaska Pipeline', 'oil', [[-148.6, 70.2], [-149.0, 66.0], [-146.4, 61.1]], 1_288, 'active'],
  ['Keystone Pipeline', 'oil', [[-104.6, 50.4], [-100.0, 46.0], [-96.7, 40.8], [-95.4, 29.7]], 4_324, 'active'],
  ['East African Crude Oil Pipeline', 'oil', [[32.4, 1.6], [34.0, -3.0], [38.8, -5.0]], 1_443, 'planned'],
  ['Trans-Anatolian Pipeline (TANAP)', 'gas', [[49.9, 40.4], [43.0, 40.5], [35.0, 39.8], [26.6, 40.9]], 1_850, 'active'],
  ['Yamal-Europe', 'gas', [[66.8, 66.5], [55.0, 58.0], [37.6, 55.7], [23.7, 52.1], [14.3, 52.5]], 4_107, 'inactive'],
  ['West-East Gas Pipeline', 'gas', [[85.6, 41.8], [96.0, 40.5], [108.9, 34.3], [117.0, 32.0], [121.5, 31.2]], 8_707, 'active'],
  ['GASBOL', 'gas', [[-63.2, -17.8], [-57.6, -20.4], [-51.0, -23.0], [-46.6, -23.6]], 3_150, 'active'],
  ['Maghreb-Europe Gas', 'gas', [[6.6, 32.0], [0.0, 34.8], [-5.4, 35.9], [-5.6, 36.5]], 1_620, 'inactive'],
  ['Baku-Tbilisi-Ceyhan', 'oil', [[49.6, 40.3], [44.8, 41.7], [41.0, 40.0], [35.3, 36.9]], 1_768, 'active'],
  ['CPC Pipeline', 'oil', [[51.2, 47.0], [44.0, 45.5], [37.8, 44.7]], 1_511, 'active'],
];

const tradeRoutes: Array<[string, [number, number][], number]> = [
  ['Asia-Europe (via Suez)', [[121.5, 31.0], [114.0, 21.5], [103.8, 1.3], [80.0, 6.0], [50.0, 13.0], [43.4, 12.6], [38.0, 20.0], [32.35, 30.0], [14.0, 36.0], [-5.6, 36.0], [1.5, 50.5]], 19_500],
  ['Transpacific Eastbound', [[121.5, 31.1], [140.0, 35.0], [170.0, 42.0], [-160.0, 45.0], [-135.0, 42.0], [-118.2, 33.7]], 10_800],
  ['Transatlantic', [[1.4, 50.9], [-10.0, 49.0], [-35.0, 45.0], [-60.0, 41.0], [-74.0, 40.5]], 6_100],
  ['Cape Diversion Route', [[103.8, 1.2], [80.0, 5.0], [55.0, -5.0], [30.0, -32.0], [18.4, -34.5], [0.0, -15.0], [-10.0, 10.0], [-9.5, 38.5]], 22_000],
  ['Middle East-Asia Energy', [[56.5, 26.5], [60.0, 24.0], [70.0, 18.0], [80.0, 8.0], [95.0, 6.0], [100.7, 2.6], [110.0, 6.0], [114.0, 21.0], [121.5, 30.9]], 11_000],
  ['South America-Asia Soy', [[-46.3, -23.98], [-30.0, -30.0], [0.0, -35.0], [40.0, -35.0], [80.0, -20.0], [100.7, 2.4], [114.05, 22.4]], 19_800],
  ['Northern Sea Route', [[33.1, 69.1], [60.0, 74.0], [104.0, 78.5], [150.0, 76.0], [-170.0, 66.5], [-165.0, 64.5]], 5_600],
  ['Australia-China Iron Ore', [[118.6, -20.3], [114.0, -10.0], [112.0, 5.0], [114.0, 21.0], [117.8, 38.9]], 5_900],
  ['US Gulf-Europe LNG', [[-95.0, 29.0], [-80.0, 25.0], [-40.0, 35.0], [-9.0, 43.0], [1.5, 51.0]], 9_200],
  ['West Africa-Europe', [[3.4, 6.3], [-17.5, 14.6], [-15.0, 28.0], [-9.5, 38.6], [1.4, 50.8]], 7_400],
];

export const infrastructurePointLayers: Record<string, FeatureCollection<PointGeometry>> = {
  aiDataCenters: pointCollection('aidc', AI_DATA_CENTERS),
  economicCenters: pointCollection('econ', ECONOMIC_CENTERS),
  criticalMinerals: pointCollection('mineral', CRITICAL_MINERALS),
  chokepoints: pointCollection('choke', CHOKEPOINTS),
};

export const infrastructureLineLayers: Record<string, FeatureCollection<LineGeometry>> = {
  underseaCables: {
    type: 'FeatureCollection',
    features: cables.map(([name, coords, km]) => makeLine('cable', name, 'fiber-optic', coords, km)),
  },
  pipelines: {
    type: 'FeatureCollection',
    features: pipelines.map(([name, type, coords, km, status]) => makeLine('pipe', name, type, coords, km, status)),
  },
  tradeRoutes: {
    type: 'FeatureCollection',
    features: tradeRoutes.map(([name, coords, km]) => makeLine('route', name, 'trade-route', coords, km)),
  },
};
