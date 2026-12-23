'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ATLAS, type AtlasStop } from '../lib/atlas';

/**
 * EarthJourney — scroll-driven pixel-Earth flight over the 20 places where
 * the atlas models were actually made.
 *
 * 25 steps: 01 EARTH/SCROLL · 02 THE ORBIT · 20 model stops with a
 * NIGHT SIDE scene after New York and a NORTH POLE scene after Munich ·
 * 25 INSIDE/METERLINE (dive through the crust into the calculator).
 *
 * Cream/burgundy throughout, no pure white. The pixel Earth is a canvas
 * (redrawn on scroll progress via rAF, backing store capped at 1.5×);
 * markers, the black travel line and chrome are DOM/SVG above it.
 * All CSS lives in the <style> template string below, ej- prefixed.
 */

/* ------------------------------------------------------------------ */
/* Timeline                                                            */
/* ------------------------------------------------------------------ */

type StepKind = 'intro' | 'orbit' | 'stop' | 'night' | 'pole' | 'inside';
interface Step {
  kind: StepKind;
  stop?: number; // index into ATLAS, for kind === 'stop'
  /** Camera target: centre of view in map %, zoom as a multiple of fit. */
  cx: number;
  cy: number;
  zoom: number;
}

const stopStep = (stop: number, zoom = 2.7): Step => ({
  kind: 'stop',
  stop,
  cx: ATLAS[stop].x,
  cy: ATLAS[stop].y,
  zoom,
});

const STEPS: Step[] = [
  { kind: 'intro', cx: 38.3, cy: 38.9, zoom: 1 }, // lat 20, lon -42 · 01 EARTH / SCROLL — far view
  { kind: 'orbit', cx: 44, cy: 40, zoom: 1.14 }, // 02 THE ORBIT
  stopStep(0), // 03 Redmond · Phi
  stopStep(1, 3.1), // 04 San Francisco · GPT
  stopStep(2, 3.1), // 05 San Francisco · Claude
  stopStep(3, 3.1), // 06 Mountain View · Gemini
  stopStep(4, 3.1), // 07 Menlo Park · Llama
  stopStep(5), // 08 Memphis · Grok
  stopStep(6), // 09 Toronto · Command
  stopStep(7), // 10 New York · Hugging Face
  { kind: 'night', cx: 40, cy: 40, zoom: 1.35 }, // 11 NIGHT SIDE
  stopStep(8, 2.9), // 12 London · DeepMind
  stopStep(9, 2.9), // 13 Paris · Mistral
  stopStep(10, 2.9), // 14 Freiburg · FLUX
  stopStep(11, 2.9), // 15 Munich · Stable Diffusion
  { kind: 'pole', cx: 50, cy: 9, zoom: 1.9 }, // 16 NORTH POLE
  stopStep(12), // 17 Abu Dhabi · Falcon
  stopStep(13), // 18 Bengaluru · Sarvam
  stopStep(14, 2.9), // 19 Beijing · GLM
  stopStep(15, 2.9), // 20 Hangzhou · DeepSeek
  stopStep(16, 2.9), // 21 Hangzhou · Qwen
  stopStep(17, 2.9), // 22 Shanghai · MiniMax
  stopStep(18, 2.9), // 23 Seongnam · HyperCLOVA X
  stopStep(19), // 24 Tokyo · Sakana
  { kind: 'inside', cx: ATLAS[19].x, cy: ATLAS[19].y, zoom: 7.5 }, // 25 INSIDE
];

const TOTAL_STEPS = STEPS.length; // 25
/** Step index (0-based) at which each atlas stop is visited. */
const STOP_STEP: number[] = ATLAS.map((_, i) => STEPS.findIndex((s) => s.stop === i));

/* ------------------------------------------------------------------ */
/* Pixel Earth landmass — coarse ellipse blobs in lon/lat degrees      */
/* ------------------------------------------------------------------ */

type Blob = [lon: number, lat: number, rx: number, ry: number];
const LAND: Blob[] = [
  // North America
  [-152, 65, 15, 6], [-138, 68, 12, 5], [-122, 57, 15, 8], [-98, 56, 20, 9],
  [-78, 52, 14, 7], [-64, 46, 8, 5], [-112, 42, 13, 7], [-95, 39, 17, 7],
  [-79, 37, 10, 6], [-84, 31, 7, 4], [-121, 38, 6, 6], [-122, 46, 7, 6], [-80, 44, 8, 5], [-102, 23, 9, 5],
  [-90, 15, 6, 3], [-79, 9, 5, 3], [-42, 72, 12, 6], [-20, 65, 4, 3],
  // South America
  [-70, 7, 8, 4], [-60, -3, 12, 7], [-50, -12, 10, 8], [-58, -22, 8, 8],
  [-65, -32, 6, 10], [-70, -44, 4, 7],
  // Africa
  [-6, 28, 12, 6], [12, 26, 17, 7], [30, 27, 10, 6], [-2, 13, 12, 7],
  [14, 8, 12, 7], [28, 2, 11, 8], [22, -12, 11, 9], [26, -25, 9, 7],
  [40, 6, 7, 7], [47, -19, 3, 6],
  // Europe
  [-4, 40, 6, 4], [2, 47, 9, 5], [-2, 54, 3.5, 4], [10, 51, 8, 4],
  [18, 56, 10, 5], [17, 65, 8, 6], [28, 60, 10, 6], [38, 53, 16, 7],
  [13, 43, 4, 4], [23, 39, 4, 4], [33, 39, 8, 4],
  // Asia
  [55, 59, 24, 8], [92, 64, 26, 8], [128, 65, 24, 8], [158, 64, 16, 7],
  [70, 46, 17, 7], [95, 47, 18, 7], [108, 34, 15, 9], [121, 33, 7, 7],
  [78, 22, 8, 9], [80, 13, 5, 6], [92, 22, 6, 5], [101, 16, 6, 8],
  [104, 8, 4, 5], [107, -2, 7, 3], [114, 1, 6, 4], [121, -2, 6, 3],
  [138, -4, 8, 3], [138, 37, 4, 5], [141, 42, 4, 4], [128, 37, 3, 3],
  [45, 24, 9, 7], [54, 24, 5, 4], [53, 33, 8, 5], [67, 33, 7, 5],
  // Oceania
  [122, -24, 9, 6], [140, -26, 11, 7], [148, -32, 7, 6], [172, -42, 3, 5],
  [176, -38, 3, 4], [147, -42, 3, 3],
];
const CARVE: Blob[] = [
  [-86, 61, 7, 5], // Hudson Bay
  [-90, 25, 7, 4], // Gulf of Mexico
  [-76, 16, 7, 3], // Caribbean
  [-84, 45, 5, 3], // Great Lakes
  [14, 36.5, 10, 2.6], [29, 35.5, 7, 2.6], // Mediterranean
  [35, 43, 5, 2.4], // Black Sea
  [51, 42, 3, 4], // Caspian
  [40, 19, 3, 6], // Red Sea
  [50, 27, 3.5, 2.5], // Persian Gulf
  [89, 15, 5, 6], // Bay of Bengal
  [114, 15, 6, 6], // South China Sea
  [131, 40, 4, 4], // Sea of Japan
  [20, 57, 4, 3], // Baltic
];

const COLS = 144;
const ROWS = 72;
const WORLD_W = 1200;
const WORLD_H = 1200;
const DISC_R = 560;
const DEG = Math.PI / 180;

/** Orthographic sphere projection: lon/lat -> world px on the round disc. */
function project(lon: number, lat: number, lonC: number, latC: number) {
  const dLon = (lon - lonC) * DEG;
  const la = lat * DEG;
  const lc = latC * DEG;
  const x = Math.cos(la) * Math.sin(dLon);
  const y = Math.sin(la) * Math.cos(lc) - Math.cos(la) * Math.sin(lc) * Math.cos(dLon);
  const z = Math.sin(la) * Math.sin(lc) + Math.cos(la) * Math.cos(lc) * Math.cos(dLon);
  return { x: WORLD_W / 2 + DISC_R * x, y: WORLD_H / 2 - DISC_R * y, z };
}
const camLonLat = (cx: number, cy: number) => ({
  lon: (cx / 100) * 360 - 180,
  lat: 90 - (cy / 100) * 180,
});

interface Tile {
  lon: number;
  lat: number;
  edge: boolean;
  hash: number;
  shade: number;
}

function inBlobs(blobs: Blob[], lon: number, lat: number): boolean {
  for (const [cx, cy, rx, ry] of blobs) {
    const dx = (lon - cx) / rx;
    const dy = (lat - cy) / ry;
    if (dx * dx + dy * dy <= 1) return true;
  }
  return false;
}

const TILES: Tile[] = (() => {
  const land: boolean[][] = [];
  for (let r = 0; r < ROWS; r++) {
    land.push([]);
    for (let c = 0; c < COLS; c++) {
      const lon = ((c + 0.5) / COLS) * 360 - 180;
      const lat = 90 - ((r + 0.5) / ROWS) * 180;
      land[r].push(lat < -72 || (inBlobs(LAND, lon, lat) && !inBlobs(CARVE, lon, lat)));
    }
  }
  const tiles: Tile[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (!land[r][c]) continue;
      const edge =
        !land[r][(c + 1) % COLS] || !land[r][(c + COLS - 1) % COLS] ||
        r === 0 || r === ROWS - 1 || !land[r - 1][c] || !land[r + 1][c];
      const hash = ((Math.sin(c * 127.1 + r * 311.7) * 43758.5453) % 1 + 1) % 1;
      tiles.push({ lon: ((c + 0.5) / COLS) * 360 - 180, lat: 90 - ((r + 0.5) / ROWS) * 180, edge, hash, shade: Math.abs(r - ROWS / 2) / (ROWS / 2) });
    }
  }
  return tiles;
})();

/** City-light points for the night side: a sparse subset of land tiles. */
const CITY_LIGHTS = TILES.filter((t) => t.hash > 0.965);

/* ------------------------------------------------------------------ */
/* Travel line geometry — great-circle arcs projected on the sphere    */
/* ------------------------------------------------------------------ */

/** Slerp between two stops, sampled; lifted slightly off the surface. */
function arcSamples(a: AtlasStop, b: AtlasStop, n = 20) {
  const va = [Math.cos(a.lat*DEG)*Math.cos(a.lon*DEG), Math.cos(a.lat*DEG)*Math.sin(a.lon*DEG), Math.sin(a.lat*DEG)];
  const vb = [Math.cos(b.lat*DEG)*Math.cos(b.lon*DEG), Math.cos(b.lat*DEG)*Math.sin(b.lon*DEG), Math.sin(b.lat*DEG)];
  const dot = Math.min(1, Math.max(-1, va[0]*vb[0]+va[1]*vb[1]+va[2]*vb[2]));
  const ang = Math.acos(dot) || 0.0001;
  const pts: { lon: number; lat: number }[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const ka = Math.sin((1-t)*ang)/Math.sin(ang);
    const kb = Math.sin(t*ang)/Math.sin(ang);
    const x = ka*va[0]+kb*vb[0], y = ka*va[1]+kb*vb[1], z = ka*va[2]+kb*vb[2];
    pts.push({ lon: Math.atan2(y, x)/DEG, lat: Math.asin(Math.max(-1,Math.min(1,z)))/DEG });
  }
  return pts;
}
const ARC_SAMPLES = ATLAS.slice(0, -1).flatMap((s, i) => arcSamples(s, ATLAS[i + 1]));

/** How far along the 20-stop arc the flight is, 0..1, from camera pos. */
function arcFrac(pos: number): number {
  const stopPos = STOP_STEP;
  if (pos <= stopPos[0]) return 0;
  for (let i = 0; i < stopPos.length - 1; i++) {
    if (pos <= stopPos[i + 1]) {
      const t = (pos - stopPos[i]) / (stopPos[i + 1] - stopPos[i]);
      return (i + Math.min(1, Math.max(0, t))) / (stopPos.length - 1);
    }
  }
  return 1;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};
const bell = (pos: number, centre: number, width: number) =>
  clamp01(1 - Math.abs(pos - centre) / width);
const fmtLat = (lat: number) => `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}`;
const fmtLon = (lon: number) => `${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}`;

/** Duplicate-city markers (San Francisco ×2, Hangzhou ×2) get a small nudge. */
const MARKER_NUDGE: Record<number, { dx: number; dy: number }> = {
  2: { dx: 18, dy: 14 },
  16: { dx: 18, dy: 14 },
};

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export default function EarthJourney() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef(0);
  const maxPosRef = useRef(0);

  const [progress, setProgress] = useState(0);
  const [pin, setPin] = useState({ w: 1200, h: 700, vh: 700 });
  const [visited, setVisited] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [reduced, setReduced] = useState(false);
  const [picked, setPicked] = useState(0); // reduced-motion selected stop
  const [introT, setIntroT] = useState(0);

  /* Preview intro timeline: outline draws, tiles build over ~2.45s. */
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setIntroT(1); return; }
    let raf = 0; const t0 = performance.now();
    const tick = (t: number) => { const k = Math.min(1, (t - t0) / 2450); setIntroT(k); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  /* Scroll progress + pin size, rAF-throttled. */
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const onMq = () => setReduced(mq.matches);
    onMq();
    mq.addEventListener('change', onMq);

    const update = () => {
      rafRef.current = 0;
      const section = sectionRef.current;
      const pinEl = pinRef.current;
      if (pinEl) setPin({ w: pinEl.clientWidth, h: pinEl.clientHeight, vh: innerHeight });
      if (!section || mq.matches) return;
      const rect = section.getBoundingClientRect();
      const scrollable = rect.height - innerHeight;
      const p = scrollable > 0 ? clamp01(-rect.top / scrollable) : 0;
      setProgress(p);
      const pos = p * (TOTAL_STEPS - 1);
      if (pos > maxPosRef.current) {
        maxPosRef.current = pos;
        setVisited(STOP_STEP.filter((s) => s <= Math.floor(pos)).length);
      }
    };
    const queue = () => {
      if (!rafRef.current) rafRef.current = requestAnimationFrame(update);
    };
    update();
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    return () => {
      mq.removeEventListener('change', onMq);
      removeEventListener('scroll', queue);
      removeEventListener('resize', queue);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  /* Camera: interpolate keyframes with a dwell at each step, then fly. */
  const pos = reduced ? 1 : progress * (TOTAL_STEPS - 1);
  const activeStep = reduced
    ? STOP_STEP[picked]
    : Math.min(TOTAL_STEPS - 1, Math.floor(progress * TOTAL_STEPS));
  const step = STEPS[activeStep];
  const activeStop = reduced ? picked : step.kind === 'stop' ? step.stop! : null;

  const camera = useMemo(() => {
    if (reduced) return { cx: 50, cy: 43, zoom: 1 };
    const i = Math.min(TOTAL_STEPS - 2, Math.floor(pos));
    const t = smooth((pos - i - 0.28) / 0.44); // dwell, fly, dwell
    const a = STEPS[i];
    const b = STEPS[i + 1];
    return {
      cx: a.cx + (b.cx - a.cx) * t,
      cy: a.cy + (b.cy - a.cy) * t,
      zoom: a.zoom + (b.zoom - a.zoom) * t,
    };
  }, [pos, reduced]);

  // Preview framing: round disc ~74% of phone width, centre 50%/45%.
  const discD = pin.w < 640
    ? Math.min(pin.w * 0.74, pin.h * 0.35)
    : Math.min(pin.w * 0.52, pin.h * 0.74);
  const scale = (discD / (2 * DISC_R)) * camera.zoom;
  const tx = pin.w / 2 - (WORLD_W / 2) * scale;
  const stageH = Math.max(300, Math.min(pin.w * 0.62, pin.vh * 0.68));
  const centreY = reduced ? stageH / 2 : pin.h * (0.45 - 0.03 * smooth((pos - 0.6) / 1.4));
  const ty = centreY - (WORLD_H / 2) * scale;
  const cam = camLonLat(camera.cx, camera.cy);

  /* Scene factors derived from camera position. */
  const outline = reduced ? 1 : Math.max(clamp01(introT / 0.39), clamp01(pos * 1.5));
  const build = reduced ? 1 : Math.max(clamp01((introT - 0.5) / 0.5), clamp01((pos - 0.15) / 1.1));
  const night = reduced ? 0 : bell(pos, 10, 1.25);
  const aurora = reduced ? 0 : bell(pos, 15, 1.25);
  const orbit = reduced ? 0 : bell(pos, 1, 1.1);
  const dive = reduced ? 0 : clamp01((pos - 23.15) / 0.85);
  const inside = reduced ? 0 : clamp01((pos - 23.5) / 0.5);
  const arc = reduced ? 1 : arcFrac(pos);
  const arcPts = ARC_SAMPLES.map((q) => project(q.lon, q.lat, cam.lon, cam.lat));
  const packet = arcPts[Math.min(arcPts.length - 1, Math.max(0, Math.round(arc * (arcPts.length - 1))))];
  const arcPath = arcPts.map((q, i) => `${i === 0 ? 'M' : 'L'} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' ');
  const arcSquares = Array.from({ length: 46 }, (_, i) => {
    const frac = i / 45;
    const q = arcPts[Math.min(arcPts.length - 1, Math.round(frac * (arcPts.length - 1)))];
    return { ...q, frac };
  });
  const visitedCount = reduced ? ATLAS.length : visited;

  /* Canvas pixel Earth — round orthographic sphere, preview renderer. */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const bw = 1400;
    if (canvas.width !== bw) { canvas.width = bw; canvas.height = bw; }
    const k = canvas.width / WORLD_W;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, WORLD_W, WORLD_H);
    const ex = WORLD_W / 2, ey = WORLD_H / 2, R = DISC_R;

    ctx.save();
    ctx.beginPath(); ctx.arc(ex, ey, R, 0, Math.PI * 2); ctx.clip();
    // Ocean: dark burgundy, lit upper-left
    const ocean = ctx.createRadialGradient(ex - R * 0.35, ey - R * 0.4, R * 0.1, ex, ey, R);
    ocean.addColorStop(0, 'rgba(164,18,38,0.34)');
    ocean.addColorStop(0.55, 'rgba(92,0,32,0.30)');
    ocean.addColorStop(1, 'rgba(43,0,18,0.62)');
    ctx.fillStyle = ocean; ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    // Ocean speck dots + hollow squares
    for (let lat = -80; lat <= 80; lat += 4) {
      for (let lon = -180; lon < 180; lon += 4) {
        const q = project(lon, lat, cam.lon, cam.lat);
        if (q.z <= 0.02) continue;
        const h = ((Math.sin(lon * 12.9898 + lat * 78.233) * 43758.5453) % 1 + 1) % 1;
        if (h > 0.9) {
          ctx.strokeStyle = 'rgba(246,234,211,0.55)'; ctx.lineWidth = 1.6;
          const sz = 7 + h * 8;
          ctx.strokeRect(q.x - sz / 2, q.y - sz / 2, sz, sz);
        } else {
          ctx.fillStyle = 'rgba(217,160,168,0.30)';
          ctx.fillRect(q.x - 1.4, q.y - 1.4, 2.8, 2.8);
        }
      }
    }
    // Faint lat/long lines
    ctx.strokeStyle = 'rgba(246,234,211,0.16)'; ctx.lineWidth = 1.2;
    for (let lon = -180; lon < 180; lon += 30) {
      ctx.beginPath(); let pen = false;
      for (let lat = -90; lat <= 90; lat += 3) {
        const q = project(lon, lat, cam.lon, cam.lat);
        if (q.z <= 0) { pen = false; continue; }
        if (!pen) { ctx.moveTo(q.x, q.y); pen = true; } else ctx.lineTo(q.x, q.y);
      }
      ctx.stroke();
    }
    for (let lat = -60; lat <= 60; lat += 30) {
      ctx.beginPath(); let pen = false;
      for (let lon = -180; lon <= 180; lon += 3) {
        const q = project(lon, lat, cam.lon, cam.lat);
        if (q.z <= 0) { pen = false; continue; }
        if (!pen) { ctx.moveTo(q.x, q.y); pen = true; } else ctx.lineTo(q.x, q.y);
      }
      ctx.stroke();
    }
    // Land pixel tiles: cream lit upper-left -> rose lower-right
    const scatter = dive * dive;
    for (const t of TILES) {
      const q = project(t.lon, t.lat, cam.lon, cam.lat);
      if (q.z <= 0.015) continue;
      const filled = build > 0.1 + t.hash * 0.82;
      if (!filled && !t.edge) continue;
      const dx = q.x - ex, dy = q.y - ey;
      const dist = Math.hypot(dx, dy) || 1;
      const rush = scatter * (90 + t.hash * 340);
      const px = q.x + (dx / dist) * rush;
      const py = q.y + (dy / dist) * rush;
      const size = (27 + scatter * 26 * t.hash) * (0.5 + 0.5 * q.z);
      ctx.globalAlpha = (1 - dive * 0.92) * Math.min(1, q.z * 3);
      if (filled) {
        const light = (q.x - ex) / R * -0.5 + (q.y - ey) / R * -0.5; // upper-left lit
        ctx.fillStyle = light > 0.18 ? '#f6ead3' : light > -0.12 ? '#ecd9bd' : light > -0.42 ? '#e0b7a4' : '#d9a0a8';
        ctx.fillRect(px - size / 2, py - size / 2, size, size);
        if (t.hash > 0.972) { // tiny dark x marks, as in preview
          ctx.strokeStyle = 'rgba(56,6,15,0.8)'; ctx.lineWidth = 1.6;
          const m = size * 0.28;
          ctx.beginPath();
          ctx.moveTo(px - m, py - m); ctx.lineTo(px + m, py + m);
          ctx.moveTo(px + m, py - m); ctx.lineTo(px - m, py + m);
          ctx.stroke();
        }
      } else {
        ctx.strokeStyle = 'rgba(246,234,211,0.9)'; ctx.lineWidth = 1.5;
        ctx.strokeRect(px - size / 2, py - size / 2, size, size);
      }
    }
    ctx.globalAlpha = 1;
    // Night side
    if (night > 0.01) {
      const grad = ctx.createLinearGradient(ex - R, 0, ex + R, 0);
      grad.addColorStop(0, 'rgba(12,1,5,0)');
      grad.addColorStop(0.55, `rgba(12,1,5,${0.5 * night})`);
      grad.addColorStop(1, `rgba(12,1,5,${0.88 * night})`);
      ctx.fillStyle = grad; ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      for (const t of CITY_LIGHTS) {
        const q = project(t.lon, t.lat, cam.lon, cam.lat);
        if (q.z <= 0.05) continue;
        ctx.fillStyle = `rgba(232,165,140,${night * (0.4 + t.hash * 0.6)})`;
        ctx.fillRect(q.x - 2, q.y - 2, 4, 4);
      }
    }
    // Aurora near pole
    if (aurora > 0.01) {
      for (let band = 0; band < 3; band++) {
        ctx.beginPath();
        for (let lon = -180; lon <= 180; lon += 4) {
          const q = project(lon, 72 - band * 6 + Math.sin(lon * DEG * 2 + band) * 3, cam.lon, cam.lat);
          if (q.z <= 0) continue;
          ctx.lineTo(q.x, q.y);
        }
        ctx.strokeStyle = `rgba(79,168,160,${aurora * (0.7 - band * 0.18)})`;
        ctx.lineWidth = 8 - band * 2; ctx.stroke();
      }
    }
    ctx.restore();
    // Rim
    ctx.strokeStyle = 'rgba(246,234,211,0.85)'; ctx.lineWidth = 2.2;
    ctx.globalAlpha = 1 - dive;
    ctx.beginPath();
    ctx.arc(ex, ey, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * outline);
    ctx.stroke(); ctx.globalAlpha = 1;
  }, [outline, build, night, aurora, dive, cam.lon, cam.lat]);

  const scrollToStep = useCallback(
    (idx: number) => {
      const section = sectionRef.current;
      if (!section) return;
      if (reduced) {
        const s = STEPS[idx].stop;
        if (s !== undefined) setPicked(s);
        return;
      }
      const top = section.getBoundingClientRect().top + scrollY;
      const scrollable = section.offsetHeight - innerHeight;
      scrollTo({ top: top + (idx / (TOTAL_STEPS - 1)) * scrollable, behavior: 'smooth' });
    },
    [reduced],
  );

  const readout = (() => {
    if (activeStop !== null) {
      const s = ATLAS[activeStop];
      return `${fmtLat(s.lat)} · ${fmtLon(s.lon)}`;
    }
    if (step.kind === 'pole') return '90.00°N · ALL LONGITUDES';
    if (step.kind === 'night') return 'TERMINATOR · CITY LIGHTS';
    if (step.kind === 'inside') return 'CRUST → MANTLE → CORE';
    return '0.00° · 0.00°';
  })();

  const card = (() => {
    if (activeStop !== null) {
      const s = ATLAS[activeStop];
      return {
        eyebrow: `${s.place.toUpperCase()} · ${s.country.toUpperCase()}`,
        title: s.model,
        sub: `${s.maker} — made in ${s.place}`,
        also: s.also ? `Also made here — ${s.also}` : null,
        foot: `Stop ${activeStop + 1} of 20 · ${visitedCount} visited`,
      };
    }
    switch (step.kind) {
      case 'orbit':
        return {
          eyebrow: 'THE ORBIT',
          title: 'One planet, twenty labs',
          sub: 'Every model in the calculator was built somewhere. We fly to each place.',
          also: null,
          foot: `${visitedCount} of 20 stops visited`,
        };
      case 'night':
        return {
          eyebrow: 'NIGHT SIDE',
          title: 'Over the terminator',
          sub: 'The labs keep training through the night — city lights from Toronto to London.',
          also: null,
          foot: `${visitedCount} of 20 stops visited`,
        };
      case 'pole':
        return {
          eyebrow: 'NORTH POLE · 90°N',
          title: 'Over the top',
          sub: 'Aurora overhead, then down the other side of the world to Abu Dhabi.',
          also: null,
          foot: `${visitedCount} of 20 stops visited`,
        };
      default:
        return {
          eyebrow: 'EARTH',
          title: 'Scroll to fly',
          sub: 'Twenty AI models, pinned to the cities where they were actually made.',
          also: null,
          foot: 'Step 01 of 25',
        };
    }
  })();

  const earthCentre = { x: pin.w / 2, y: centreY };
  const introChrome = reduced ? 0 : clamp01(1 - pos / 0.55);
  const cardIn = reduced ? 1 : clamp01((pos - 0.55) / 0.45);

  return (
    <section
      ref={sectionRef}
      className={`ej-root${reduced ? ' ej-reduced' : ''}`}
      aria-label="Earth journey: where twenty AI models were made"
    >
      <style>{CSS}</style>
      <div className="ej-scroll">
        <div className="ej-pin" ref={pinRef}>
          {/* Stage: pixel Earth + travel line + markers, camera-transformed */}
          <div className="ej-stage" aria-hidden={inside > 0.6}>
            <div
              className="ej-world"
              style={{
                transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${scale.toFixed(4)})`,
                ['--ej-inv' as string]: (1 / Math.max(scale, 0.001)).toFixed(3),
                opacity: 1 - inside * 0.25,
              }}
            >
              <canvas ref={canvasRef} className="ej-canvas" aria-hidden="true" />
              <svg
                className="ej-arc"
                viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
                aria-hidden="true"
                style={{ opacity: (1 - dive) * clamp01(build * 1.6) * (reduced ? 1 : clamp01((pos - 0.8) / 0.7)) }}
              >
                {/* visited trail, faint rose under the black dotted arc */}
                <path
                  d={arcPath}
                  className="ej-arc-trail"
                  pathLength={100}
                  strokeDasharray={`${arc * 100} 100`}
                />
                <path d={arcPath} className="ej-arc-line" />
                {arcSquares.filter((sq) => sq.z > 0.03).map((sq, i) => (
                  <rect
                    key={i}
                    x={sq.x - 2.6}
                    y={sq.y - 2.6}
                    width={5.2}
                    height={5.2}
                    className={sq.frac <= arc ? 'ej-sq ej-sq-done' : 'ej-sq'}
                  />
                ))}
                <rect
                  x={packet.x - 5}
                  y={packet.y - 5}
                  width={10}
                  height={10}
                  className="ej-packet"
                  transform={`rotate(45 ${packet.x} ${packet.y})`}
                  style={{ opacity: arc > 0.001 && arc < 0.999 ? 1 : 0 }}
                />
              </svg>
              {ATLAS.map((s, i) => {
                const nudge = MARKER_NUDGE[i] ?? { dx: 0, dy: 0 };
                const mq = project(s.lon, s.lat, cam.lon, cam.lat);
                const isActive = i === activeStop;
                const isVisited = reduced || STOP_STEP[i] <= Math.floor(maxPosRef.current);
                const state = isActive
                  ? 'is-active'
                  : i === hover
                    ? 'is-hover'
                    : isVisited
                      ? 'is-visited'
                      : 'is-future';
                return (
                  <button
                    key={`${s.model}-${s.place}`}
                    type="button"
                    className={`ej-marker ${state}`}
                    style={{
                      left: mq.x + nudge.dx,
                      top: mq.y + nudge.dy,
                      opacity: mq.z <= 0.03 ? 0 : (1 - dive) * clamp01(build * 1.8) * (reduced ? 1 : clamp01((pos - 0.8) / 0.7)),
                      pointerEvents: mq.z <= 0.03 ? 'none' : 'auto',
                      zIndex: isActive ? 5 : i === hover ? 4 : 2,
                    }}
                    aria-label={`${s.model} by ${s.maker}, made in ${s.place}, ${s.country}. Fly to this stop.`}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => scrollToStep(STOP_STEP[i])}
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(null)}
                  >
                    <span className="ej-marker-ring" aria-hidden="true" />
                    <span className="ej-marker-dot" aria-hidden="true" />
                    {(isActive || i === hover) && (
                      <span className="ej-marker-label" aria-hidden="true">
                        {s.place.toUpperCase()}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Orbit rings: dotted black, 12 nodes, at the orbit step */}
            <div
              className="ej-orbit"
              aria-hidden="true"
              style={{
                left: earthCentre.x,
                top: earthCentre.y,
                width: 2 * DISC_R * scale * 1.22,
                opacity: orbit,
              }}
            >
              <div className="ej-ring ej-ring-a">
                {Array.from({ length: 12 }, (_, i) => {
                  const a = (i / 12) * Math.PI * 2;
                  return (
                    <span
                      key={i}
                      className="ej-node"
                      style={{ left: `${50 + 50 * Math.cos(a)}%`, top: `${50 + 50 * Math.sin(a)}%` }}
                    />
                  );
                })}
              </div>
              <div className="ej-ring ej-ring-b" />
            </div>

            {/* Dive layer rings */}
            <div
              className="ej-layers"
              aria-hidden="true"
              style={{ opacity: dive * (1 - inside), transform: `translate(-50%,-50%) scale(${0.7 + dive * 0.9})` }}
            >
              <span className="ej-layer ej-layer-crust"><em>CRUST</em></span>
              <span className="ej-layer ej-layer-mantle"><em>MANTLE</em></span>
              <span className="ej-layer ej-layer-core"><em>CORE</em></span>
            </div>
          </div>

          {/* Intro headline */}
          <div className="ej-placepill" aria-hidden="true" style={{ opacity: introChrome, top: centreY + DISC_R * scale + 24 }}>
            <span>EARTH</span>
            <small>SCROLL ↓</small>
          </div>

          {/* Chrome */}
          <button
            type="button"
            className="ej-skip"
            onClick={() => scrollToStep(2)}
            style={{ opacity: activeStep < 2 && !reduced ? 1 : 0, pointerEvents: activeStep < 2 && !reduced ? 'auto' : 'none' }}
            tabIndex={activeStep < 2 && !reduced ? 0 : -1}
          >
            SKIP INTRO ↓
          </button>
          <button type="button" className="ej-sound" aria-label="Sound" style={{ opacity: introChrome, pointerEvents: introChrome > 0.4 ? 'auto' : 'none' }} tabIndex={introChrome > 0.4 ? 0 : -1}>
            <span /><span /><span /><span />
          </button>
          <button
            type="button"
            className="ej-next"
            aria-label={activeStep >= TOTAL_STEPS - 1 ? 'Final step' : 'Next step'}
            onClick={() => scrollToStep(Math.min(TOTAL_STEPS - 1, Math.round(pos) + 1))}
            style={{
              opacity: !reduced && activeStep < TOTAL_STEPS - 1 ? 1 : 0,
              pointerEvents: !reduced && activeStep < TOTAL_STEPS - 1 ? 'auto' : 'none',
            }}
            tabIndex={!reduced && activeStep < TOTAL_STEPS - 1 ? 0 : -1}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path d="M9 4 L17 12 L9 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div className="ej-readout" aria-live="polite" style={{ opacity: cardIn }}>
            STEP {String(activeStep + 1).padStart(2, '0')}/{TOTAL_STEPS} · {readout}
          </div>

          {/* Active stop card — translucent glass, curved cream edge */}
          <article
            className="ej-card"
            aria-live="polite"
            style={{ opacity: cardIn * (1 - inside), pointerEvents: inside > 0.4 || cardIn < 0.4 ? 'none' : 'auto' }}
          >
            <p className="ej-card-eyebrow">{card.eyebrow}</p>
            <h2 className="ej-card-title">{card.title}</h2>
            <p className="ej-card-sub">{card.sub}</p>
            {card.also && <p className="ej-card-also">{card.also}</p>}
            <p className="ej-card-foot">{card.foot}</p>
          </article>

          {/* Final dive: wrinkled burgundy INSIDE / METERLINE */}
          <div
            className="ej-inside"
            aria-hidden={inside < 0.6 && !reduced}
            style={{
              opacity: reduced ? 1 : inside,
              pointerEvents: reduced || inside > 0.6 ? 'auto' : 'none',
              transform: reduced ? undefined : `scale(${1.06 - inside * 0.06})`,
            }}
          >
            <p className="ej-inside-eyebrow">25 · INSIDE THE PLANET, INSIDE THE PRICING</p>
            <h2 className="ej-inside-title">
              INSIDE
              <span>METERLINE</span>
            </h2>
            <p className="ej-inside-sub">
              Twenty models, twenty hometowns, one meter. Now price your own
              tokens against every one of them.
            </p>
            <a className="ej-cta" href="#tool" tabIndex={reduced || inside > 0.6 ? 0 : -1}>
              Open the calculator →
            </a>
          </div>
        </div>
      </div>

      {/* Model Atlas index */}
      <div className="ej-atlas">
        <header className="ej-atlas-head">
          <div>
            <p className="ej-atlas-eyebrow">MODEL ATLAS</p>
            <h2 className="ej-atlas-title">Twenty stops, twenty hometowns</h2>
          </div>
          <div className="ej-atlas-progress" aria-live="polite">
            <span>{visitedCount} of 20 visited</span>
            <span className="ej-progress-track" aria-hidden="true">
              <span className="ej-progress-fill" style={{ width: `${(visitedCount / 20) * 100}%` }} />
            </span>
          </div>
        </header>
        <div className="ej-atlas-grid">
          {ATLAS.map((s, i) => {
            const isVisited = reduced || STOP_STEP[i] <= Math.floor(maxPosRef.current);
            return (
              <button
                key={`${s.model}-${s.place}`}
                type="button"
                className={`ej-atlas-card${i === activeStop ? ' is-active' : ''}${isVisited ? ' is-visited' : ''}`}
                aria-label={`Stop ${i + 1}: ${s.model} by ${s.maker}, ${s.place}, ${s.country}${isVisited ? ', visited' : ''}. Fly to this stop.`}
                aria-current={i === activeStop ? 'true' : undefined}
                onClick={() => scrollToStep(STOP_STEP[i])}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
              >
                <span className="ej-atlas-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="ej-atlas-model">{s.model}</span>
                <span className="ej-atlas-meta">{s.maker}</span>
                <span className="ej-atlas-place">{s.place} · {s.country}</span>
                {s.also && <span className="ej-atlas-also">Also — {s.also}</span>}
                <span className="ej-atlas-state" aria-hidden="true">
                  {isVisited ? '● Visited' : '○ Not yet'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Styles — cream/burgundy field, glass cards, curved cream edges      */
/* ------------------------------------------------------------------ */

const CSS = `
.ej-root{
  --ej-field:#5c0020; --ej-cream:#f6ead3; --ej-soft:#f8eed9; --ej-deep:#f0dfc0;
  --ej-ink:#38060f; --ej-accent:#a41226; --ej-blood:#c1122f; --ej-rose-hi:#e0455f;
  --ej-peach:#e8a58c; --ej-rose:#d9a0a8; --ej-teal:#4fa8a0;
  --ej-serif:'Cormorant Garamond',Georgia,serif;
  --ej-mono:'Space Mono',ui-monospace,monospace;
  position:relative; overflow-x:clip; color:var(--ej-cream);
  background:
    radial-gradient(120% 90% at 50% 42%, rgba(193,18,47,.30), transparent 55%),
    radial-gradient(140% 120% at 50% 50%, transparent 55%, rgba(43,0,18,.58) 100%),
    linear-gradient(rgba(246,234,211,.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(246,234,211,.04) 1px, transparent 1px),
    linear-gradient(180deg,#660024 0%,#5c0020 55%,#4a001a 100%);
  background-size:auto,auto,34px 34px,34px 34px,auto;
  font-family:var(--ej-mono);
}
.ej-scroll{height:320vh; position:relative}
.ej-root button{margin:0}
.ej-sound,.ej-next{padding:0}
.ej-pin{position:sticky; top:0; height:100svh; overflow:hidden}
.ej-stage{position:absolute; inset:0}
.ej-world{
  position:absolute; left:0; top:0; width:${WORLD_W}px; height:${WORLD_H}px;
  transform-origin:0 0; will-change:transform;
}
.ej-canvas{position:absolute; inset:0; width:100%; height:100%; image-rendering:pixelated}
.ej-arc{position:absolute; inset:0; width:100%; height:100%; overflow:visible; pointer-events:none}
.ej-arc-line{fill:none; stroke:#000; stroke-width:2.2; stroke-dasharray:0.1 7; stroke-linecap:round; opacity:.85}
.ej-arc-trail{fill:none; stroke:var(--ej-rose); stroke-width:3.4; stroke-linecap:round; opacity:.4}
.ej-sq{fill:#000; opacity:.8}
.ej-sq-done{fill:var(--ej-rose); opacity:.45}
.ej-packet{fill:var(--ej-rose-hi); stroke:var(--ej-cream); stroke-width:1.4; transition:opacity .3s}

/* Markers — 44px tap targets, inverse-scaled to stay constant on screen */
.ej-marker{
  position:absolute; width:44px; height:44px; margin:0; padding:0;
  transform:translate(-50%,-50%) scale(var(--ej-inv,1));
  background:transparent; border:0; cursor:pointer; border-radius:50%;
  -webkit-tap-highlight-color:transparent;
}
.ej-marker:focus-visible{outline:2px solid var(--ej-cream); outline-offset:2px}
.ej-marker-dot{
  position:absolute; left:50%; top:50%; width:11px; height:11px; border-radius:50%;
  transform:translate(-50%,-50%);
  background:var(--ej-deep); border:2px solid var(--ej-ink);
  transition:transform .25s, background .25s;
}
.ej-marker.is-future .ej-marker-dot{width:7px; height:7px; opacity:.45; background:var(--ej-rose)}
.ej-marker.is-visited .ej-marker-dot{background:var(--ej-peach)}
.ej-marker.is-hover .ej-marker-dot{transform:translate(-50%,-50%) scale(1.45); background:var(--ej-soft)}
.ej-marker.is-active .ej-marker-dot{
  background:var(--ej-blood); border-color:var(--ej-cream);
  animation:ej-pop .55s cubic-bezier(.2,1.6,.4,1) both;
}
.ej-marker-ring{
  position:absolute; left:50%; top:50%; width:30px; height:30px; border-radius:50%;
  transform:translate(-50%,-50%); border:1.5px solid var(--ej-cream); opacity:0;
}
.ej-marker.is-active .ej-marker-ring{animation:ej-ping 1.8s ease-out infinite}
.ej-marker-label{
  position:absolute; left:50%; bottom:calc(100% - 6px); transform:translateX(-50%);
  white-space:nowrap; font-family:var(--ej-mono); font-size:10px; letter-spacing:.14em;
  color:var(--ej-ink); background:var(--ej-soft); padding:4px 9px; border-radius:999px;
  box-shadow:0 4px 14px rgba(20,2,8,.45);
}
@keyframes ej-pop{0%{transform:translate(-50%,-50%) scale(.2)}60%{transform:translate(-50%,-50%) scale(1.9)}100%{transform:translate(-50%,-50%) scale(1.35)}}
@keyframes ej-ping{0%{opacity:.85; transform:translate(-50%,-50%) scale(.45)}100%{opacity:0; transform:translate(-50%,-50%) scale(1.5)}}

/* Orbit rings */
.ej-orbit{position:absolute; aspect-ratio:2.6; transform:translate(-50%,-50%); pointer-events:none}
.ej-ring{position:absolute; inset:0; border-radius:50%; border:2px dotted #000}
.ej-ring-a{transform:rotate(-9deg)}
.ej-ring-b{transform:rotate(14deg) scale(.82); opacity:.65}
.ej-node{
  position:absolute; width:9px; height:9px; border-radius:50%;
  transform:translate(-50%,-50%); background:#000; border:1.5px solid var(--ej-cream);
}

/* Dive layer rings */
.ej-layers{position:absolute; left:50%; top:45%; width:min(78vmin,560px); aspect-ratio:1; pointer-events:none}
.ej-layer{position:absolute; border-radius:50%; border:1.5px solid rgba(246,234,211,.55)}
.ej-layer em{
  position:absolute; left:50%; top:-9px; transform:translateX(-50%);
  font-style:normal; font-size:10px; letter-spacing:.3em; color:var(--ej-cream);
  background:var(--ej-field); padding:0 8px;
}
.ej-layer-crust{inset:0}
.ej-layer-mantle{inset:17%; border-color:rgba(232,165,140,.6)}
.ej-layer-core{inset:35%; border-color:rgba(224,69,95,.75); background:radial-gradient(circle,rgba(193,18,47,.5),rgba(92,0,32,.1) 70%)}

/* Chrome */
.ej-placepill{
  position:absolute; left:50%; transform:translateX(-50%); z-index:8; pointer-events:none;
  display:flex; flex-direction:column; align-items:center; gap:5px;
  padding:10px 26px 9px; border-radius:20px; max-width:calc(100vw - 32px);
  background:rgba(64,0,23,.54); border:1px solid rgba(246,234,211,.42);
  backdrop-filter:blur(14px); box-shadow:0 14px 36px rgba(20,2,8,.4);
}
.ej-placepill span{font-size:11px; font-weight:700; letter-spacing:.28em; color:var(--ej-cream); margin-right:-.28em}
.ej-placepill small{font-size:9px; letter-spacing:.24em; color:rgba(246,234,211,.72); margin-right:-.24em}
.ej-sound{
  position:absolute; right:16px; top:18px; z-index:8; width:44px; height:44px;
  border-radius:14px; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:3px;
  background:rgba(64,0,23,.42); border:1px solid rgba(246,234,211,.45); backdrop-filter:blur(12px);
  transition:opacity .3s;
}
.ej-sound span{display:block; width:3px; border-radius:2px; background:var(--ej-cream)}
.ej-sound span:nth-child(1){height:7px}.ej-sound span:nth-child(2){height:13px}
.ej-sound span:nth-child(3){height:9px}.ej-sound span:nth-child(4){height:15px}
.ej-skip{
  position:absolute; left:12px; top:14px; z-index:8;
  min-height:44px; padding:10px 16px; border-radius:999px; cursor:pointer;
  font-family:var(--ej-mono); font-size:10px; font-weight:700; letter-spacing:.24em;
  color:rgba(246,234,211,.85); background:rgba(64,0,23,.42);
  border:1px solid rgba(246,234,211,.45); backdrop-filter:blur(10px);
  transition:opacity .3s, background .25s, color .25s;
}
.ej-skip:hover{background:var(--ej-soft); color:var(--ej-ink)}
.ej-skip:focus-visible,.ej-next:focus-visible,.ej-cta:focus-visible{outline:2px solid var(--ej-cream); outline-offset:3px}
.ej-next{
  position:absolute; right:16px; bottom:calc(106px + env(safe-area-inset-bottom)); z-index:8;
  width:46px; height:46px; border-radius:16px; cursor:pointer;
  display:grid; place-items:center; color:var(--ej-cream);
  background:rgba(246,234,211,.12); border:1px solid rgba(246,234,211,.45);
  backdrop-filter:blur(10px); transition:opacity .3s, background .25s, color .25s;
}
.ej-next:hover{background:var(--ej-soft); color:var(--ej-ink)}
.ej-readout{
  position:absolute; left:clamp(14px,3vw,32px); bottom:clamp(14px,3svh,28px); z-index:8;
  font-size:11px; letter-spacing:.18em; color:rgba(246,234,211,.88);
  background:rgba(56,6,15,.45); border:1px solid rgba(246,234,211,.28);
  padding:9px 14px; border-radius:999px; backdrop-filter:blur(8px); pointer-events:none;
}

/* Active stop card — translucent glass, curved cream edge */
.ej-card{
  position:absolute; right:clamp(14px,3.5vw,44px); bottom:clamp(64px,6svh,52px); z-index:7;
  width:min(384px,calc(100vw - 28px)); padding:clamp(22px,3vw,32px);
  border-radius:clamp(34px,5vw,52px);
  background:linear-gradient(145deg,rgba(248,238,217,.2),rgba(246,234,211,.08) 55%,rgba(164,18,38,.16));
  border:1px solid rgba(248,238,217,.5);
  box-shadow:inset 0 1px 0 rgba(248,238,217,.55), 0 24px 60px rgba(20,2,8,.5);
  backdrop-filter:blur(16px) saturate(1.15); -webkit-backdrop-filter:blur(16px) saturate(1.15);
  transition:opacity .25s;
}
.ej-card-eyebrow{margin:0 0 8px; font-size:10px; letter-spacing:.3em; color:var(--ej-peach)}
.ej-card-title{
  margin:0; font-family:var(--ej-serif); font-weight:600; line-height:1.02;
  font-size:clamp(34px,4.6vw,52px); color:var(--ej-soft);
}
.ej-card-sub{margin:10px 0 0; font-size:13px; line-height:1.55; color:rgba(246,234,211,.92); overflow-wrap:break-word}
.ej-card-also{
  display:inline-block; margin:14px 0 0; padding:6px 12px; border-radius:999px;
  font-size:10px; letter-spacing:.14em; color:var(--ej-ink); background:var(--ej-peach);
}
.ej-card-foot{
  margin:16px 0 0; padding-top:12px; font-size:10px; letter-spacing:.2em;
  color:rgba(246,234,211,.72); border-top:1px solid rgba(246,234,211,.3);
}

/* INSIDE / METERLINE — wrinkled burgundy, only on the final section */
.ej-inside{
  position:absolute; inset:0; z-index:9; display:flex; flex-direction:column;
  align-items:center; justify-content:center; text-align:center;
  padding:clamp(20px,5vw,64px);
  background:
    radial-gradient(120% 90% at 18% 8%, rgba(224,69,95,.32), transparent 55%),
    radial-gradient(100% 80% at 86% 92%, rgba(56,6,15,.75), transparent 60%),
    repeating-linear-gradient(115deg, rgba(248,238,217,.05) 0 2px, transparent 2px 26px),
    repeating-linear-gradient(24deg, rgba(20,2,8,.16) 0 3px, transparent 3px 34px),
    linear-gradient(160deg,#660024,#5c0020 48%,#4a001a);
}
.ej-inside::before{
  content:''; position:absolute; inset:0; pointer-events:none; opacity:.5;
  mix-blend-mode:overlay;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='420' height='420'%3E%3Cfilter id='w'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.011 0.017' numOctaves='4' seed='7'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='420' height='420' filter='url(%23w)' opacity='0.85'/%3E%3C/svg%3E");
}
.ej-inside > *{position:relative}
.ej-inside-eyebrow{margin:0 0 14px; font-size:10px; letter-spacing:.34em; color:var(--ej-peach)}
.ej-inside-title{
  margin:0; font-family:var(--ej-serif); font-weight:600; line-height:.92;
  font-size:clamp(58px,12.5vw,164px); letter-spacing:.03em; color:var(--ej-cream);
  text-shadow:0 8px 48px rgba(20,2,8,.55);
}
.ej-inside-title span{display:block; color:var(--ej-peach)}
.ej-inside-sub{margin:20px 0 0; max-width:52ch; font-size:14px; line-height:1.65; color:rgba(246,234,211,.92)}
.ej-cta{
  margin-top:30px; display:inline-flex; align-items:center; min-height:54px;
  padding:14px 30px; border-radius:999px; text-decoration:none;
  font-family:var(--ej-mono); font-size:13px; letter-spacing:.1em;
  color:var(--ej-ink); background:var(--ej-soft);
  border:1px solid var(--ej-deep); box-shadow:0 16px 40px rgba(20,2,8,.5);
  transition:transform .25s, background .25s, color .25s;
}
.ej-cta:hover{background:var(--ej-blood); color:var(--ej-soft); transform:translateY(-2px)}

/* Model Atlas index */
.ej-atlas{
  position:relative; z-index:2; margin-top:-52px;
  border-radius:clamp(34px,5vw,52px) clamp(34px,5vw,52px) 0 0;
  background:linear-gradient(180deg,var(--ej-soft),var(--ej-deep));
  color:var(--ej-ink); padding:clamp(36px,6vw,72px) clamp(16px,5vw,64px) clamp(44px,7vw,80px);
  box-shadow:0 -24px 60px rgba(20,2,8,.45);
}
.ej-atlas-head{
  display:flex; flex-wrap:wrap; gap:18px 32px; align-items:flex-end;
  justify-content:space-between; margin-bottom:clamp(22px,4vw,40px);
}
.ej-atlas-eyebrow{margin:0 0 8px; font-size:10px; letter-spacing:.34em; color:var(--ej-accent)}
.ej-atlas-title{
  margin:0; font-family:var(--ej-serif); font-weight:600; line-height:1.05;
  font-size:clamp(34px,5.4vw,58px); color:#5c0020;
}
.ej-atlas-progress{display:flex; flex-direction:column; gap:8px; font-size:11px; letter-spacing:.18em; color:#6b0f1f}
.ej-progress-track{display:block; width:min(260px,70vw); height:8px; border-radius:999px; background:rgba(92,0,32,.16); overflow:hidden}
.ej-progress-fill{display:block; height:100%; border-radius:999px; background:linear-gradient(90deg,var(--ej-accent),var(--ej-blood)); transition:width .5s ease}
.ej-atlas-grid{
  display:grid; gap:14px;
  grid-template-columns:repeat(auto-fill,minmax(min(230px,100%),1fr));
}
.ej-atlas-card{
  display:flex; flex-direction:column; align-items:flex-start; gap:3px; text-align:left;
  min-height:44px; padding:20px 22px; cursor:pointer;
  border-radius:clamp(34px,5vw,52px);
  background:rgba(246,234,211,.72); color:var(--ej-ink);
  border:1px solid rgba(92,0,32,.28);
  font-family:var(--ej-mono);
  transition:background .3s, color .3s, transform .3s, border-color .3s, box-shadow .3s;
}
.ej-atlas-card:hover,.ej-atlas-card:focus-visible{
  background:linear-gradient(150deg,#660024,#4a001a); color:var(--ej-cream);
  transform:translateY(-3px); border-color:#4a001a;
  box-shadow:0 18px 40px rgba(56,6,15,.4); outline:none;
}
.ej-atlas-card.is-active{border:2px solid var(--ej-blood); box-shadow:0 0 0 3px rgba(193,18,47,.22)}
.ej-atlas-num{font-size:10px; letter-spacing:.3em; color:var(--ej-accent)}
.ej-atlas-card:hover .ej-atlas-num,.ej-atlas-card:focus-visible .ej-atlas-num{color:var(--ej-peach)}
.ej-atlas-model{font-family:var(--ej-serif); font-weight:600; font-size:27px; line-height:1.1}
.ej-atlas-meta{font-size:12px; opacity:.85}
.ej-atlas-place{font-size:11px; letter-spacing:.08em; opacity:.72}
.ej-atlas-also{
  margin-top:8px; padding:4px 10px; border-radius:999px; font-size:9px; letter-spacing:.14em;
  background:rgba(232,165,140,.5); color:var(--ej-ink);
}
.ej-atlas-state{margin-top:10px; font-size:10px; letter-spacing:.18em; opacity:.75}
.ej-atlas-card.is-visited .ej-atlas-state{color:var(--ej-accent); opacity:1}
.ej-atlas-card:hover .ej-atlas-state,.ej-atlas-card:focus-visible .ej-atlas-state{color:var(--ej-peach)}

/* Phone */
@media (max-width:640px){
  .ej-card{left:14px; right:14px; bottom:170px; width:auto; padding:20px 24px}
  .ej-card-title{font-size:32px}
  .ej-readout{display:none}
  .ej-atlas-grid{grid-template-columns:1fr 1fr; gap:10px}
  .ej-atlas-card{padding:16px 18px}
  .ej-atlas-model{font-size:21px}
}
@media (max-width:380px){ .ej-atlas-grid{grid-template-columns:1fr} }

/* Reduced motion: static Earth + card + Inside + atlas, no pinning */
.ej-reduced .ej-scroll{height:auto}
.ej-reduced .ej-pin{position:relative; height:auto; overflow:visible; padding-bottom:28px}
.ej-reduced .ej-stage{position:relative; height:min(62vw,68svh); min-height:300px}
.ej-reduced .ej-card{position:relative; right:auto; bottom:auto; margin:18px auto 0}
.ej-reduced .ej-inside{position:relative; margin-top:28px; border-radius:clamp(34px,5vw,52px)}
.ej-reduced .ej-skip,.ej-reduced .ej-next,.ej-reduced .ej-placepill,.ej-reduced .ej-sound{display:none}
.ej-reduced .ej-readout{position:relative; left:auto; bottom:auto; display:inline-block; margin:16px 0 0 clamp(14px,3vw,32px)}
@media (prefers-reduced-motion:reduce){
  .ej-marker.is-active .ej-marker-dot,.ej-marker.is-active .ej-marker-ring{animation:none}
  .ej-atlas-card,.ej-cta,.ej-progress-fill{transition:none}
}
`;
