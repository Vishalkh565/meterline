/**
 * Model Atlas — the 20 stops of the EarthJourney flight, in flight order.
 *
 * Each stop is a real AI model pinned to the city where its maker built it
 * (HQ / lab city). `x`/`y` are equirectangular map coordinates in percent:
 *   x = (lon + 180) / 360 * 100
 *   y = (90 - lat) / 180 * 100
 * `lat`/`lon` are kept alongside for the STEP readout chrome.
 * `also` names another notable model made in the same place.
 */
export interface AtlasStop {
  model: string;
  maker: string;
  place: string;
  country: string;
  /** Equirectangular x, percent of map width (0 = 180°W, 100 = 180°E). */
  x: number;
  /** Equirectangular y, percent of map height (0 = 90°N, 100 = 90°S). */
  y: number;
  lat: number;
  lon: number;
  /** Another model made in the same city, shown as an also-tag. */
  also?: string;
}

export const ATLAS: AtlasStop[] = [
  // 03 — Redmond, Washington (47.67°N, 122.12°W)
  { model: 'Phi', maker: 'Microsoft', place: 'Redmond', country: 'United States', x: 16.08, y: 23.52, lat: 47.67, lon: -122.12, also: 'Orca' },
  // 04 — San Francisco, California (37.77°N, 122.42°W)
  { model: 'GPT', maker: 'OpenAI', place: 'San Francisco', country: 'United States', x: 15.99, y: 29.02, lat: 37.77, lon: -122.42, also: 'Midjourney' },
  // 05 — San Francisco, California (37.77°N, 122.42°W)
  { model: 'Claude', maker: 'Anthropic', place: 'San Francisco', country: 'United States', x: 15.99, y: 29.02, lat: 37.77, lon: -122.42, also: 'Sonar' },
  // 06 — Mountain View, California (37.39°N, 122.08°W)
  { model: 'Gemini', maker: 'Google', place: 'Mountain View', country: 'United States', x: 16.09, y: 29.23, lat: 37.39, lon: -122.08, also: 'Gemma' },
  // 07 — Menlo Park, California (37.45°N, 122.18°W)
  { model: 'Llama', maker: 'Meta', place: 'Menlo Park', country: 'United States', x: 16.06, y: 29.19, lat: 37.45, lon: -122.18, also: 'SAM' },
  // 08 — Memphis, Tennessee (35.15°N, 90.05°W) — xAI Colossus supercomputer
  { model: 'Grok', maker: 'xAI', place: 'Memphis', country: 'United States', x: 24.99, y: 30.47, lat: 35.15, lon: -90.05 },
  // 09 — Toronto, Ontario (43.65°N, 79.38°W)
  { model: 'Command', maker: 'Cohere', place: 'Toronto', country: 'Canada', x: 27.95, y: 25.75, lat: 43.65, lon: -79.38, also: 'Aya' },
  // 10 — New York, New York (40.71°N, 74.01°W)
  { model: 'SmolLM', maker: 'Hugging Face', place: 'New York', country: 'United States', x: 29.44, y: 27.38, lat: 40.71, lon: -74.01 },
  // 12 — London (51.51°N, 0.13°W)
  { model: 'Gemini Deep Think', maker: 'Google DeepMind', place: 'London', country: 'United Kingdom', x: 49.96, y: 21.38, lat: 51.51, lon: -0.13, also: 'AlphaFold' },
  // 13 — Paris (48.86°N, 2.35°E)
  { model: 'Mistral', maker: 'Mistral AI', place: 'Paris', country: 'France', x: 50.65, y: 22.86, lat: 48.86, lon: 2.35, also: 'LightOn' },
  // 14 — Freiburg (47.99°N, 7.84°E)
  { model: 'FLUX', maker: 'Black Forest Labs', place: 'Freiburg', country: 'Germany', x: 52.18, y: 23.34, lat: 47.99, lon: 7.84 },
  // 15 — Munich (48.14°N, 11.58°E) — CompVis group, LMU Munich
  { model: 'Stable Diffusion', maker: 'CompVis · LMU', place: 'Munich', country: 'Germany', x: 53.22, y: 23.26, lat: 48.14, lon: 11.58 },
  // 17 — Abu Dhabi (24.45°N, 54.38°E)
  { model: 'Falcon', maker: 'TII', place: 'Abu Dhabi', country: 'United Arab Emirates', x: 65.11, y: 36.42, lat: 24.45, lon: 54.38, also: 'JAIS' },
  // 18 — Bengaluru (12.97°N, 77.59°E)
  { model: 'Sarvam', maker: 'Sarvam AI', place: 'Bengaluru', country: 'India', x: 71.55, y: 42.79, lat: 12.97, lon: 77.59, also: 'Krutrim' },
  // 19 — Beijing (39.90°N, 116.40°E)
  { model: 'GLM', maker: 'Zhipu AI', place: 'Beijing', country: 'China', x: 82.33, y: 27.83, lat: 39.9, lon: 116.4, also: 'Kimi · Ernie' },
  // 20 — Hangzhou (30.27°N, 120.15°E)
  { model: 'DeepSeek', maker: 'DeepSeek', place: 'Hangzhou', country: 'China', x: 83.38, y: 33.18, lat: 30.27, lon: 120.15 },
  // 21 — Hangzhou (30.27°N, 120.15°E)
  { model: 'Qwen', maker: 'Alibaba', place: 'Hangzhou', country: 'China', x: 83.38, y: 33.18, lat: 30.27, lon: 120.15, also: 'Wan' },
  // 22 — Shanghai (31.23°N, 121.47°E)
  { model: 'MiniMax', maker: 'MiniMax', place: 'Shanghai', country: 'China', x: 83.74, y: 32.65, lat: 31.23, lon: 121.47 },
  // 23 — Seongnam (37.36°N, 127.11°E)
  { model: 'HyperCLOVA X', maker: 'NAVER', place: 'Seongnam', country: 'South Korea', x: 85.31, y: 29.24, lat: 37.36, lon: 127.11, also: 'EXAONE' },
  // 24 — Tokyo (35.68°N, 139.69°E)
  { model: 'Sakana', maker: 'Sakana AI', place: 'Tokyo', country: 'Japan', x: 88.8, y: 30.18, lat: 35.68, lon: 139.69 },
];
