import fs from 'node:fs';
import path from 'node:path';
import jpeg from 'jpeg-js';

const ASSETS_DIR = path.resolve('src/assets/images');
const OUT_DIR = path.resolve('public/products');

const ONLY_IDS = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',').filter(Boolean) || null;

// Clear old generated files on full run so only exact 1-of-1 catalog assets remain
if (!ONLY_IDS) {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
}
fs.mkdirSync(OUT_DIR, { recursive: true });

const OUT_W = 800;
const OUT_H = 1000;
const BG_RGB = [241, 240, 236]; // #F1F0EC crisp soft studio gray backdrop

// 43 STRICTLY 1-OF-1 UNIQUE BASE IMAGES (ZERO OVERLAP BETWEEN PRODUCTS)
// Navy/Blue removed from Shoes, Accessories, and Bags per category color curation
const PRODUCTS_IMAGE_SPEC = {
  // 1. TOPS (7 unique)
  'top-01': { file: 'flatlay_muscle_tee_1794891544743.jpg', colors: ['Black', 'Charcoal', 'Navy', 'Beige', 'White'], shadowFloor: 0.76 },
  'top-02': { file: 'flatlay_regular_tee_1794892192043.jpg', colors: ['White', 'Beige', 'Charcoal', 'Navy', 'Black'], lightProduct: true },
  'top-03': { file: 'flatlay_oversized_tee_1794891545793.jpg', colors: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'], shadowFloor: 0.58 },
  'top-04': { file: 'flatlay_pullover_hoodie_1794891573726.jpg', colors: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'], shadowFloor: 0.58 },
  'top-05': { file: 'flatlay_sweatshirt_1794891545825.jpg', colors: ['Beige', 'White', 'Charcoal', 'Navy', 'Black'], shadowFloor: 0.76 },
  'top-06': { file: 'flatlay_knit_crewneck_1794891575788.jpg', colors: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'], shadowFloor: 0.58 },
  'top-07': {
    file: 'flatlay_oxford_shirt_1794891548124.jpg',
    colors: ['White', 'Beige', 'Navy', 'Charcoal', 'Black'],
    lightProduct: true,
    tightPeel: true,
    peelFloorOverride: 0.78,
    peelPassesOverride: 10,
    peelGradOverride: 0.015,
    buttonMode: 'lightButtons',
    buttonLumThreshold: 0.845,
    minButtonPx: 8,
    minFillDensity: 0.28,
    maxButtonRatio: 2.1,
    buttonZones: [
      [0.482, 0.518, 0.245, 0.780], // center front placket buttons
      [0.435, 0.464, 0.220, 0.260], // left collar button
      [0.538, 0.566, 0.220, 0.260], // right collar button
      [0.280, 0.312, 0.578, 0.612], // left sleeve gauntlet button
      [0.340, 0.396, 0.632, 0.684], // left cuff buttons
      [0.678, 0.708, 0.578, 0.612], // right sleeve gauntlet button
      [0.600, 0.654, 0.630, 0.684], // right cuff buttons (strictly cuff, excludes wrist folds)
    ],
  },

  // 2. BOTTOMS (7 unique)
  'bot-01': { file: 'flatlay_denim_wide_1794891548272.jpg', colors: ['Vintage Blue', 'Raw Indigo', 'Washed Black', 'Ecru White'], shadowFloor: 0.56 },
  'bot-02': { file: 'flatlay_balloon_denim_1794892193561.jpg', colors: ['Washed Black', 'Raw Indigo', 'Vintage Blue', 'Ecru White'], shadowFloor: 0.54 },
  'bot-03': { file: 'flatlay_bermuda_shorts_1794891548903.jpg', colors: ['Charcoal', 'Beige', 'Black', 'Navy', 'White'], shadowFloor: 0.70 },
  'bot-04': { file: 'flatlay_sweatpants_1794891549388.jpg', colors: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'], shadowFloor: 0.56 },
  'bot-05': { file: 'flatlay_jogger_pants_1794892193207.jpg', colors: ['Black', 'Charcoal', 'Navy', 'Beige', 'White'], shadowFloor: 0.52 },
  'bot-06': { file: 'product_parachute_nylon_pants_1794286863302.jpg', colors: ['Olive', 'Black', 'Charcoal', 'Navy', 'Beige'], shadowFloor: 0.58 },
  'bot-07': { file: 'flatlay_slacks_trousers_1794891602695.jpg', colors: ['Black', 'Charcoal', 'Navy', 'Beige', 'White'], shadowFloor: 0.52 },

  // 3. OUTERWEAR (7 unique)
  'out-01': { file: 'flatlay_short_puffer_1795495409139.jpg', colors: ['Black', 'Charcoal', 'Navy', 'Beige', 'White'], shadowFloor: 0.52 },
  'out-02': { file: 'flatlay_zip_hoodie_1794891546464.jpg', colors: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'], shadowFloor: 0.56 },
  'out-03': {
    file: 'flatlay_wool_coat_1794891602414.jpg',
    colors: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'],
    shadowFloor: 0.54,
    buttonMode: 'darkButtons',
    minButtonPx: 140,
    maxButtonSpan: 54,
    minFillDensity: 0.35,
    darkButtonLumMax: 0.21,
    buttonZones: [
      [0.480, 0.512, 0.214, 0.244],
      [0.472, 0.518, 0.310, 0.360],
      [0.472, 0.518, 0.420, 0.470],
      [0.475, 0.522, 0.525, 0.580],
      [0.475, 0.522, 0.635, 0.690],
    ],
  },
  'out-04': { file: 'product_shearling_mustang_white_1794890070537.jpg', colors: ['Black', 'Charcoal', 'Beige', 'Navy', 'White'], multiMode: 'creamTrim', warmBackdrop: true, trimTopHook: true },
  'out-05': { file: 'flatlay_gorpcore_shell_1795495409138.jpg', colors: ['Olive', 'Black', 'Charcoal', 'Navy', 'Beige'], multiMode: 'contrastPanel', shadowFloor: 0.56 },
  'out-06': {
    file: 'flatlay_trucker_jacket_1794891580829.jpg',
    colors: ['Beige', 'Charcoal', 'Black', 'Navy', 'White'],
    shadowFloor: 0.58,
    buttonMode: 'darkButtons',
    buttonZones: [
      [0.44, 0.51, 0.36, 0.85], // front placket buttons
      [0.32, 0.40, 0.39, 0.46], // left chest flap button
      [0.60, 0.68, 0.39, 0.46], // right chest flap button
      [0.21, 0.29, 0.76, 0.83], // left waist tab button
      [0.71, 0.79, 0.76, 0.83], // right waist tab button
    ],
  },
  'out-07': {
    file: 'flatlay_blazer_coat_1794891578338.jpg',
    colors: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'],
    shadowFloor: 0.56,
    buttonMode: 'darkButtons',
    minButtonPx: 80,
    maxButtonSpan: 54,
    minFillDensity: 0.30,
    darkButtonLumMax: 0.24,
    buttonZones: [
      [0.492, 0.526, 0.438, 0.474],
      [0.492, 0.528, 0.530, 0.568],
      [0.494, 0.530, 0.614, 0.652],
    ],
  },

  // 4. FOOTWEAR (7 unique · No Navy/Blue)
  'shoe-01': { file: 'flatlay_runner_sneakers_1794891583102.jpg', colors: ['Silver Grey', 'Black', 'White', 'Charcoal'], lightProduct: true },
  'shoe-02': { file: 'flatlay_canvas_sneakers_1794891585467.jpg', colors: ['White', 'Beige', 'Charcoal', 'Black'], customMode: 'canvasCourt', singleComponent: true, smoothEdge: true },
  'shoe-03': { file: 'flatlay_derby_shoes_1795495409871.jpg', colors: ['Black', 'Charcoal', 'Beige', 'White'], multiMode: 'chromeAndLeather', shadowFloor: 0.52 },
  'shoe-04': { file: 'flatlay_mule_loafer_1795495409132.jpg', colors: ['Black', 'Charcoal', 'Beige', 'White'], multiMode: 'chromeBuckle', shadowFloor: 0.52 },
  'shoe-05': { file: 'flatlay_chelsea_boots_1794891632910.jpg', colors: ['Black', 'Charcoal', 'Beige'], shadowFloor: 0.52 },
  'shoe-06': { file: 'flatlay_hightop_canvas_1794892193897.jpg', colors: ['Charcoal', 'Black', 'White', 'Beige'], multiMode: 'ivoryRubber', shadowFloor: 0.44 },
  'shoe-07': { file: 'flatlay_penny_loafer_1794892193631.jpg', colors: ['Beige', 'Black', 'Charcoal'], multiMode: 'cognacWelt', shadowFloor: 0.55, aggressiveShadowPeel: true, soleShadowClean: true, soleTanClean: true, smoothEdge: true },

  // 5. HEADWEAR & ACCESSORIES (8 unique · No Navy/Blue)
  'acc-01': { file: 'clean_ballcap_studio_1797017136161.jpg', colors: ['Beige', 'Black', 'Charcoal', 'White'], warmBackdrop: true, singleComponent: true },
  'acc-02': { file: 'flatlay_knit_beanie_1794891602252.jpg', colors: ['Charcoal', 'Black', 'Beige', 'White'], cropSides: 0.16, singleComponent: true, shadowFloor: 0.85, soleShadowClean: true, smoothEdge: true },
  'acc-03': { file: 'flatlay_bucket_beanie_1794891586627.jpg', colors: ['Charcoal', 'Black', 'Beige', 'White'], singleComponent: true, highFloor: 0.895, stripBrimShadow: true, smoothEdge: true },
  'acc-04': { file: 'flatlay_silver_chain_1794891632090.jpg', colors: ['Sterling Silver', 'Burnished Silver', 'Matte Black'], lightProduct: true, keepSmallIslands: true },
  'acc-05': { file: 'plain_silver_band_ring_1797170204154.jpg', colors: ['Sterling Silver', 'Burnished Silver', 'Matte Black'], lightProduct: true, customMode: 'plainBandRing', singleComponent: true, smoothEdge: true },
  'acc-06': { file: 'flatlay_silver_bracelet_1794892218911.jpg', colors: ['Sterling Silver', 'Burnished Silver', 'Matte Black'], lightProduct: true, highFloor: 0.916, holes: true, minHolePx: 8, singleComponent: true },
  'acc-07': { file: 'flatlay_glasses_1794891631837.jpg', colors: ['Sterling Silver', 'Burnished Silver', 'Matte Black'], lightProduct: true, keepSmallIslands: true },
  'acc-08': { file: 'flatlay_leather_belt_1794891631742.jpg', colors: ['Black', 'Charcoal', 'Beige'], multiMode: 'beltBuckle', holes: true, shadowFloor: 0.58 },
  'acc-09': { file: 'minimal_metal_chain_necklace_1797170691505.jpg', colors: ['Sterling Silver', 'Gold', 'Burnished Silver', 'Matte Black'], lightProduct: true, customMode: 'figaroChain', highFloor: 0.946, peelPassesOverride: 2, peelFloorOverride: 0.944, peelGradOverride: 0.008, singleComponent: true },
  'acc-10': { file: 'simple_cord_strand_necklace_1797170691566.jpg', colors: ['Black', 'Brown', 'Charcoal', 'Beige'], multiMode: 'cordClasp', holes: true, minHolePx: 500, shadowFloor: 0.72, singleComponent: true, smoothEdge: true },
  'acc-11': { file: 'slim_thin_leather_bracelet_1797171812602.jpg', colors: ['Black', 'Brown', 'Charcoal', 'Beige'], customMode: 'slimBracelet', holes: true, minHolePx: 2000, shadowFloor: 0.62, singleComponent: true, smoothEdge: true },
  'acc-12': { file: 'point_buckle_leather_bracelet_1797170691388.jpg', colors: ['Black', 'Brown', 'Charcoal', 'Beige'], customMode: 'buckleCuff', multiMode: 'leatherClasp', holes: true, minHolePx: 1500, shadowFloor: 0.62, singleComponent: true, smoothEdge: true },

  // 6. BAGS (7 unique · No Navy/Blue)
  'bag-01': { file: 'flatlay_clean_backpack_1794891603674.jpg', colors: ['Charcoal', 'Black', 'Beige', 'Olive'], holes: true, shadowFloor: 0.54 },
  'bag-02': { file: 'flatlay_sling_bag_1795495410034.jpg', colors: ['Black', 'Charcoal', 'Olive', 'Beige'], holes: true, shadowFloor: 0.52 },
  'bag-03': { file: 'flatlay_tote_messenger_1794891587133.jpg', colors: ['Charcoal', 'Black', 'Beige', 'White'], multiMode: 'saddleTote', holes: true, shadowFloor: 0.72 },
  'bag-04': { file: 'flatlay_messenger_bag_1794892220931.jpg', colors: ['Charcoal', 'Black', 'Olive', 'Beige'], holes: true, shadowFloor: 0.54 },
  'bag-05': { file: 'flatlay_shoulder_bag_1794892221755.jpg', colors: ['Black', 'Charcoal', 'Beige', 'White'], holes: true, shadowFloor: 0.52 },
  'bag-06': { file: 'flatlay_duffle_bag_1794892223564.jpg', colors: ['Beige', 'Charcoal', 'Black', 'Olive'], holes: true, shadowFloor: 0.64 },
  'bag-07': { file: 'flatlay_sacoche_pouch_1794892223137.jpg', colors: ['Olive', 'Black', 'Charcoal', 'Beige'], holes: true, shadowFloor: 0.56 },
};

// Recalibrated tone-mapping: crisp bright White & rich natural Beige with sharp internal depth and borders
const COLOR_TARGETS = {
  Black: { rgb: [22, 22, 26], minLum: 0.05, maxLum: 0.25, gamma: 0.96 },
  Charcoal: { rgb: [68, 70, 76], minLum: 0.16, maxLum: 0.44, gamma: 0.98 },
  Navy: { rgb: [28, 42, 70], minLum: 0.08, maxLum: 0.34, gamma: 0.98 },
  Beige: { rgb: [210, 192, 165], minLum: 0.35, maxLum: 0.84, gamma: 1.04 },
  White: { rgb: [248, 248, 250], minLum: 0.60, maxLum: 0.94, gamma: 0.90 },
  Olive: { rgb: [76, 90, 68], minLum: 0.17, maxLum: 0.45, gamma: 0.98 },
  'Washed Black': { rgb: [46, 46, 50], minLum: 0.10, maxLum: 0.37, gamma: 0.98 },
  'Raw Indigo': { rgb: [26, 44, 82], minLum: 0.07, maxLum: 0.35, gamma: 0.98 },
  'Vintage Blue': { rgb: [92, 122, 158], minLum: 0.26, maxLum: 0.62, gamma: 1.02 },
  'Ecru White': { rgb: [238, 231, 216], minLum: 0.52, maxLum: 0.91, gamma: 0.98 },
  'Sterling Silver': { rgb: [218, 222, 228], minLum: 0.52, maxLum: 0.93, gamma: 1.02 },
  'Burnished Silver': { rgb: [148, 154, 164], minLum: 0.32, maxLum: 0.74, gamma: 1.00 },
  'Matte Black': { rgb: [32, 32, 36], minLum: 0.07, maxLum: 0.31, gamma: 0.96 },
  'Silver Grey': { rgb: [192, 196, 204], minLum: 0.38, maxLum: 0.85, gamma: 1.06 },
  Gold: { rgb: [212, 172, 92], minLum: 0.42, maxLum: 0.86, gamma: 0.96 },
  Brown: { rgb: [110, 68, 42], minLum: 0.14, maxLum: 0.46, gamma: 0.96 },
};

function slugifyColor(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function loadPreparedBase(fileName, options = {}) {
  const {
    holes = false,
    minHolePx = 25,
    lightProduct = false,
    highFloor = 0,
    warmBackdrop = false,
    cropSides = 0,
    singleComponent = false,
    keepSmallIslands = false,
    trimTopHook = false,
    shadowFloor = 0.55,
    tightPeel = false,
    peelFloorOverride = 0,
    peelPassesOverride = 0,
    peelGradOverride = 0,
    aggressiveShadowPeel = false,
    soleShadowClean = false,
    soleTanClean = false,
    stripBrimShadow = false,
    smoothEdge = false,
    customMode = null,
    buttonMode = null,
    buttonZones = null,
    minButtonPx = 14,
    maxButtonSpan = 44,
    minFillDensity = 0.42,
    maxButtonRatio = 1.85,
    darkButtonLumMax = 0.25,
    buttonLumThreshold = 0.875,
    multiMode = null,
  } = options;

  const filePath = path.join(ASSETS_DIR, fileName);
  const rawBuf = fs.readFileSync(filePath);
  const decoded = jpeg.decode(rawBuf, { useTArray: true });
  const origW = decoded.width;
  const origH = decoded.height;
  const origData = decoded.data;

  const cropPx = Math.round(origW * cropSides);
  const srcXStart = cropPx;
  const workW = origW - cropPx * 2;
  const workH = origH;
  const workRgb = new Uint8Array(workW * workH * 3);

  for (let y = 0; y < workH; y++) {
    for (let x = 0; x < workW; x++) {
      const si = (y * origW + (x + srcXStart)) * 4;
      const di = (y * workW + x) * 3;
      workRgb[di] = origData[si];
      workRgb[di + 1] = origData[si + 1];
      workRgb[di + 2] = origData[si + 2];
    }
  }

  // Average backdrop color from 4 corners
  const cornerPts = [
    [6, 6],
    [workW - 7, 6],
    [6, workH - 7],
    [workW - 7, workH - 7],
  ];
  let cornerR = 0, cornerG = 0, cornerB = 0;
  for (const [cx, cy] of cornerPts) {
    const di = (cy * workW + cx) * 3;
    cornerR += workRgb[di];
    cornerG += workRgb[di + 1];
    cornerB += workRgb[di + 2];
  }
  cornerR /= 4;
  cornerG /= 4;
  cornerB /= 4;
  const bgLum = (cornerR + cornerG + cornerB) / 3;
  const cornerLumNorm = (0.299 * cornerR + 0.587 * cornerG + 0.114 * cornerB) / 255;
  const bgCr = cornerR - bgLum;
  const bgCg = cornerG - bgLum;
  const bgCb = cornerB - bgLum;

  const lumArr = new Float32Array(workW * workH);
  for (let idx = 0; idx < workW * workH; idx++) {
    const i = idx * 3;
    lumArr[idx] = (0.299 * workRgb[i] + 0.587 * workRgb[i + 1] + 0.114 * workRgb[i + 2]) / 255;
  }

  const smoothLum = new Float32Array(workW * workH);
  for (let y = 0; y < workH; y++) {
    for (let x = 0; x < workW; x++) {
      let sum = 0;
      let cnt = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= workH) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= workW) continue;
          sum += lumArr[ny * workW + nx];
          cnt++;
        }
      }
      smoothLum[y * workW + x] = sum / cnt;
    }
  }

  const grad = new Float32Array(workW * workH);
  const smoothGrad = new Float32Array(workW * workH);
  for (let y = 1; y < workH - 1; y++) {
    for (let x = 1; x < workW - 1; x++) {
      const idx = y * workW + x;
      const i = idx * 3;
      const lf = (idx - 1) * 3;
      const rt = (idx + 1) * 3;
      const up = (idx - workW) * 3;
      const dn = (idx + workW) * 3;
      const dLf = (Math.abs(workRgb[i] - workRgb[lf]) + Math.abs(workRgb[i + 1] - workRgb[lf + 1]) + Math.abs(workRgb[i + 2] - workRgb[lf + 2])) / 765;
      const dRt = (Math.abs(workRgb[i] - workRgb[rt]) + Math.abs(workRgb[i + 1] - workRgb[rt + 1]) + Math.abs(workRgb[i + 2] - workRgb[rt + 2])) / 765;
      const dUp = (Math.abs(workRgb[i] - workRgb[up]) + Math.abs(workRgb[i + 1] - workRgb[up + 1]) + Math.abs(workRgb[i + 2] - workRgb[up + 2])) / 765;
      const dDn = (Math.abs(workRgb[i] - workRgb[dn]) + Math.abs(workRgb[i + 1] - workRgb[dn + 1]) + Math.abs(workRgb[i + 2] - workRgb[dn + 2])) / 765;
      grad[idx] = Math.max(dLf, dRt, dUp, dDn);

      smoothGrad[idx] = Math.max(
        Math.abs(smoothLum[idx] - smoothLum[idx - 1]),
        Math.abs(smoothLum[idx] - smoothLum[idx + 1]),
        Math.abs(smoothLum[idx] - smoothLum[idx - workW]),
        Math.abs(smoothLum[idx] - smoothLum[idx + workW])
      );
    }
  }

  // Pass 1: Border-connected studio backdrop flood-fill
  const isBg = new Uint8Array(workW * workH);
  const queue = new Int32Array(workW * workH);
  let head = 0;
  let tail = 0;

  const isBgCandidate = (idx) => {
    const i = idx * 3;
    const r = workRgb[i];
    const g = workRgb[i + 1];
    const b = workRgb[i + 2];
    const dist = Math.sqrt((r - cornerR) ** 2 + (g - cornerG) ** 2 + (b - cornerB) ** 2);
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;
    const lum = lumArr[idx];
    const pxAvg = (r + g + b) / 3;
    const chromaDiff = Math.abs(r - pxAvg - bgCr) + Math.abs(g - pxAvg - bgCg) + Math.abs(b - pxAvg - bgCb);

    if (customMode === 'canvasCourt') {
      // Backdrop gradients smoothly from 0.94 on left to 0.88 on right, neutral grey (r-b <= 4), near-zero gradient.
      // Toe rubber & midsole are warm cream (r - b >= 5), laces/canvas have crisp stitch edge gradient.
      const warmCream = r - b >= 5 && lum > 0.74;
      if (warmCream) return false;
      return lum > 0.855 && Math.abs(r - b) <= 4 && sat < 0.036 && smoothGrad[idx] < 0.0115 && grad[idx] < 0.022;
    }

    if (customMode === 'plainBandRing') {
      return lumArr[idx] > 0.945 && sat < 0.04 && dist < 24 && smoothGrad[idx] < 0.016;
    }

    if (customMode === 'figaroChain') {
      const sy = Math.floor(idx / workW);
      const sx = idx % workW;
      if (sy >= workH * 0.154 && sy <= workH * 0.165 && sx >= workW * 0.397 && sx <= workW * 0.422) {
        return false;
      }
      return lumArr[idx] > 0.946 && sat < 0.04 && chromaDiff < 10 && smoothGrad[idx] < 0.008;
    }

    if (highFloor > 0) {
      if (lum > highFloor && sat < 0.045 && chromaDiff < 10 && dist < 30 && grad[idx] < 0.015) return true;
      return false;
    }

    if (lightProduct) {
      const minFloor = Math.min(0.86, cornerLumNorm - 0.095);
      if (lum > minFloor && sat < 0.05 && chromaDiff < 11 && dist < 40 && grad[idx] < 0.014) return true;
      return false;
    }

    if (warmBackdrop) {
      if (lum > 0.62 && sat < 0.068 && chromaDiff < 15 && dist < 130 && smoothGrad[idx] < 0.032) return true;
      return false;
    }

    if (lum > 0.87 && sat < 0.06 && dist < 50 && grad[idx] < 0.038) return true;
    if (lum > shadowFloor && sat < 0.072 && chromaDiff < 15 && smoothGrad[idx] < 0.034) return true;
    return false;
  };

  for (let y = 0; y < workH; y++) {
    for (let x = 0; x < workW; x++) {
      if (x <= 3 || x >= workW - 4 || y <= 3 || y >= workH - 4) {
        const idx = y * workW + x;
        isBg[idx] = 1;
        if (x === 3 || x === workW - 4 || y === 3 || y === workH - 4) {
          queue[tail++] = idx;
        }
      }
    }
  }

  while (head < tail) {
    const curr = queue[head++];
    const cx = curr % workW;
    const cy = (curr - cx) / workW;
    const ns = [
      cx > 0 ? curr - 1 : -1,
      cx < workW - 1 ? curr + 1 : -1,
      cy > 0 ? curr - workW : -1,
      cy < workH - 1 ? curr + workW : -1,
    ];
    for (const n of ns) {
      if (n >= 0 && !isBg[n] && isBgCandidate(n)) {
        isBg[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  // Pass 2: Cast-shadow strip pass
  if (customMode === 'canvasCourt') {
    // Keep sneaker canvas upper & warm-cream rubber midsole (extends to y=0.722) 100% solid, then strip grey floor shadow strictly below outsole
    for (let pass = 0; pass < 8; pass++) {
      const toMark = [];
      for (let y = 1; y < workH - 1; y++) {
        for (let x = 1; x < workW - 1; x++) {
          const idx = y * workW + x;
          if (isBg[idx]) continue;
          if (!isBg[idx - 1] && !isBg[idx + 1] && !isBg[idx - workW] && !isBg[idx + workW]) continue;
          const i = idx * 3;
          const r = workRgb[i], g = workRgb[i + 1], b = workRgb[i + 2];
          if (r - b >= 4 && lumArr[idx] > 0.68) continue;
          const maxC = Math.max(r, g, b);
          const sat = maxC === 0 ? 0 : (maxC - Math.min(r, g, b)) / maxC;
          if (lumArr[idx] > 0.82 && sat < 0.05 && smoothGrad[idx] < 0.018) {
            toMark.push(idx);
          }
        }
      }
      if (toMark.length === 0) break;
      for (const idx of toMark) isBg[idx] = 1;
    }
    const bfsQ = new Int32Array(workW * workH);
    const bfsVis = new Uint8Array(workW * workH);
    let qH = 0, qT = 0;
    const minSoleY = Math.round(workH * 0.708);
    const minHeelX = Math.round(workW * 0.878);
    for (let y = Math.round(workH * 0.585); y < workH - 1; y++) {
      for (let x = 1; x < workW - 1; x++) {
        if (y < minSoleY && x < minHeelX) continue;
        const idx = y * workW + x;
        if (isBg[idx]) continue;
        if (isBg[idx - 1] || isBg[idx + 1] || isBg[idx - workW] || isBg[idx + workW]) {
          bfsQ[qT++] = idx;
        }
      }
    }
    while (qH < qT) {
      const curr = bfsQ[qH++];
      if (bfsVis[curr] || isBg[curr]) continue;
      bfsVis[curr] = 1;
      const cx = curr % workW;
      const cy = (curr - cx) / workW;
      if (cy < minSoleY && cx < minHeelX) continue;
      const i = curr * 3;
      const r = workRgb[i], g = workRgb[i + 1], b = workRgb[i + 2];
      // Protect warm cream midsole/sole edge if bordering right above minSoleY
      if (r - b >= 6 && lumArr[curr] > 0.64) continue;
      const maxC = Math.max(r, g, b);
      const sat = maxC === 0 ? 0 : (maxC - Math.min(r, g, b)) / maxC;
      if (lumArr[curr] > 0.64 && sat < 0.085 && smoothGrad[curr] < 0.055) {
        isBg[curr] = 1;
        if (cx > 1 && !isBg[curr - 1] && !bfsVis[curr - 1]) bfsQ[qT++] = curr - 1;
        if (cx < workW - 2 && !isBg[curr + 1] && !bfsVis[curr + 1]) bfsQ[qT++] = curr + 1;
        if (cy > 1 && !isBg[curr - workW] && !bfsVis[curr - workW]) bfsQ[qT++] = curr - workW;
        if (cy < workH - 2 && !isBg[curr + workW] && !bfsVis[curr + workW]) bfsQ[qT++] = curr + workW;
      }
    }
  } else if (customMode === 'plainBandRing') {
    // Flood ONLY the enclosed finger opening inside the center of the band ring while preserving metallic specular highlights
    const holeVisited = new Uint8Array(workW * workH);
    const holeQueue = new Int32Array(workW * workH);
    let seedIdx = -1;
    let bestLum = -1;
    for (let y = Math.round(workH * 0.44); y <= Math.round(workH * 0.56); y++) {
      for (let x = Math.round(workW * 0.50); x <= Math.round(workW * 0.60); x++) {
        const idx = y * workW + x;
        if (!isBg[idx] && lumArr[idx] > bestLum) {
          bestLum = lumArr[idx];
          seedIdx = idx;
        }
      }
    }
    if (seedIdx >= 0 && bestLum > 0.94) {
      let hh = 0, ht = 0;
      holeVisited[seedIdx] = 1;
      holeQueue[ht++] = seedIdx;
      while (hh < ht) {
        const curr = holeQueue[hh++];
        const cx = curr % workW;
        const cy = (curr - cx) / workW;
        const ns = [
          cx > 1 ? curr - 1 : -1,
          cx < workW - 2 ? curr + 1 : -1,
          cy > 1 ? curr - workW : -1,
          cy < workH - 2 ? curr + workW : -1,
        ];
        for (const n of ns) {
          if (n < 0 || isBg[n] || holeVisited[n]) continue;
          const ni = n * 3;
          const nr = workRgb[ni], ng = workRgb[ni + 1], nb = workRgb[ni + 2];
          const nmax = Math.max(nr, ng, nb);
          const nsat = nmax === 0 ? 0 : (nmax - Math.min(nr, ng, nb)) / nmax;
          if (lumArr[n] > 0.91 && nsat < 0.045 && smoothGrad[n] < 0.025) {
            holeVisited[n] = 1;
            holeQueue[ht++] = n;
          }
        }
      }
      if (ht > 2000) {
        for (let k = 0; k < ht; k++) isBg[holeQueue[k]] = 1;
      }
    }
    // Gentle 1-pass halo cleanup around outer & inner rims
    const toMark = [];
    for (let y = 1; y < workH - 1; y++) {
      for (let x = 1; x < workW - 1; x++) {
        const idx = y * workW + x;
        if (isBg[idx]) continue;
        if (!isBg[idx - 1] && !isBg[idx + 1] && !isBg[idx - workW] && !isBg[idx + workW]) continue;
        const i = idx * 3;
        const r = workRgb[i], g = workRgb[i + 1], b = workRgb[i + 2];
        const maxC = Math.max(r, g, b);
        const sat = maxC === 0 ? 0 : (maxC - Math.min(r, g, b)) / maxC;
        if (lumArr[idx] > 0.91 && sat < 0.045 && smoothGrad[idx] < 0.018) {
          toMark.push(idx);
        }
      }
    }
    for (const idx of toMark) isBg[idx] = 1;
  } else if (customMode === 'figaroChain') {
    const holeVisited = new Uint8Array(workW * workH);
    const holeQueue = new Int32Array(workW * workH);
    for (let idx = 0; idx < workW * workH; idx++) {
      if (isBg[idx] || holeVisited[idx]) continue;
      const sy = Math.floor(idx / workW);
      const sx = idx % workW;
      // Protect bright specular highlights inside the top lobster clasp & end-cap
      if (sy < workH * 0.165 && sx > workW * 0.36 && sx < workW * 0.64) continue;
      const i = idx * 3;
      const r = workRgb[i], g = workRgb[i + 1], b = workRgb[i + 2];
      const maxC = Math.max(r, g, b);
      const sat = maxC === 0 ? 0 : (maxC - Math.min(r, g, b)) / maxC;
      if (lumArr[idx] > 0.902 && sat < 0.04 && smoothGrad[idx] < 0.014) {
        let hh = 0, ht = 0;
        holeVisited[idx] = 1;
        holeQueue[ht++] = idx;
        while (hh < ht) {
          const curr = holeQueue[hh++];
          const cx = curr % workW;
          const cy = (curr - cx) / workW;
          const ns = [
            cx > 0 ? curr - 1 : -1,
            cx < workW - 1 ? curr + 1 : -1,
            cy > 0 ? curr - workW : -1,
            cy < workH - 1 ? curr + workW : -1,
          ];
          for (const n of ns) {
            if (n < 0 || isBg[n] || holeVisited[n]) continue;
            const ni = n * 3;
            const nr = workRgb[ni], ng = workRgb[ni + 1], nb = workRgb[ni + 2];
            const nmax = Math.max(nr, ng, nb);
            const nsat = nmax === 0 ? 0 : (nmax - Math.min(nr, ng, nb)) / nmax;
            if (lumArr[n] > 0.888 && nsat < 0.045 && smoothGrad[n] < 0.016) {
              holeVisited[n] = 1;
              holeQueue[ht++] = n;
            }
          }
        }
        if (ht >= 5) {
          for (let k = 0; k < ht; k++) isBg[holeQueue[k]] = 1;
        }
      }
    }
  } else if (customMode === 'plainCuff' || customMode === 'buckleCuff' || customMode === 'slimBracelet') {
    const startY = Math.round(
      workH * (customMode === 'slimBracelet' ? 0.742 : customMode === 'plainCuff' ? 0.750 : 0.618)
    );
    const q = new Int32Array(workW * workH);
    const vis = new Uint8Array(workW * workH);
    let qh = 0, qt = 0;
    for (let y = startY; y < workH - 1; y++) {
      for (let x = 1; x < workW - 1; x++) {
        const idx = y * workW + x;
        if (isBg[idx]) continue;
        if (isBg[idx - 1] || isBg[idx + 1] || isBg[idx - workW] || isBg[idx + workW]) {
          q[qt++] = idx;
        }
      }
    }
    while (qh < qt) {
      const curr = q[qh++];
      if (vis[curr] || isBg[curr]) continue;
      vis[curr] = 1;
      const cx = curr % workW;
      const cy = (curr - cx) / workW;
      if (cy < startY) continue;
      if (customMode === 'plainCuff' && (cx < workW * 0.30 || cx > workW * 0.70)) continue;
      if (customMode === 'slimBracelet' && (cx < workW * 0.35 || cx > workW * 0.65)) continue;
      if (customMode === 'buckleCuff' && cx >= workW * 0.368 && cx <= workW * 0.632) continue;
      const i = curr * 3;
      const r = workRgb[i], g = workRgb[i + 1], b = workRgb[i + 2];
      const maxC = Math.max(r, g, b);
      const sat = maxC === 0 ? 0 : (maxC - Math.min(r, g, b)) / maxC;
      const minLumCut =
        customMode === 'plainCuff'
          ? cy >= workH * 0.756 && cy <= workH * 0.772 && cx >= workW * 0.40 && cx <= workW * 0.495
            ? 0.185
            : 0.195
          : customMode === 'slimBracelet'
            ? cy >= workH * 0.756
              ? 0.21
              : cy >= workH * 0.753
                ? 0.25
                : 0.37
            : 0.20;
      const maxSatCut = customMode === 'buckleCuff' ? 0.12 : 0.24;
      if (lumArr[curr] > minLumCut && sat < maxSatCut) {
        isBg[curr] = 1;
        if (cx > 1 && !isBg[curr - 1] && !vis[curr - 1]) q[qt++] = curr - 1;
        if (cx < workW - 2 && !isBg[curr + 1] && !vis[curr + 1]) q[qt++] = curr + 1;
        if (cy > startY && !isBg[curr - workW] && !vis[curr - workW]) q[qt++] = curr - workW;
        if (cy < workH - 2 && !isBg[curr + workW] && !vis[curr + workW]) q[qt++] = curr + workW;
      }
    }
  } else if (!lightProduct) {
    let shHead = 0;
    let shTail = 0;
    for (let y = 1; y < workH - 1; y++) {
      for (let x = 1; x < workW - 1; x++) {
        const idx = y * workW + x;
        if (isBg[idx]) continue;
        if (isBg[idx - 1] || isBg[idx + 1] || isBg[idx - workW] || isBg[idx + workW]) {
          queue[shTail++] = idx;
        }
      }
    }
    const shVisited = new Uint8Array(workW * workH);
    while (shHead < shTail) {
      const curr = queue[shHead++];
      if (shVisited[curr] || isBg[curr]) continue;
      shVisited[curr] = 1;
      const i = curr * 3;
      const r = workRgb[i];
      const g = workRgb[i + 1];
      const b = workRgb[i + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;
      const lum = lumArr[curr];
      const pxAvg = (r + g + b) / 3;
      const chromaDiff = Math.abs(r - pxAvg - bgCr) + Math.abs(g - pxAvg - bgCg) + Math.abs(b - pxAvg - bgCb);

      const floor = warmBackdrop ? 0.60 : stripBrimShadow ? 0.805 : highFloor > 0 ? highFloor : shadowFloor;
      const maxSat = warmBackdrop ? 0.12 : aggressiveShadowPeel ? 0.105 : 0.068;
      const maxChroma = warmBackdrop ? 20 : aggressiveShadowPeel ? 18 : 14;
      const maxGrad = warmBackdrop ? 0.022 : stripBrimShadow ? 0.020 : aggressiveShadowPeel ? 0.044 : 0.036;
      const isCastShadow =
        lum > floor &&
        sat < maxSat &&
        chromaDiff < maxChroma &&
        smoothGrad[curr] < maxGrad;

      if (isCastShadow) {
        isBg[curr] = 1;
        const cx = curr % workW;
        const cy = (curr - cx) / workW;
        if (cx > 1 && !isBg[curr - 1] && !shVisited[curr - 1]) queue[shTail++] = curr - 1;
        if (cx < workW - 2 && !isBg[curr + 1] && !shVisited[curr + 1]) queue[shTail++] = curr + 1;
        if (cy > 1 && !isBg[curr - workW] && !shVisited[curr - workW]) queue[shTail++] = curr - workW;
        if (cy < workH - 2 && !isBg[curr + workW] && !shVisited[curr + workW]) queue[shTail++] = curr + workW;
      }
    }

    // Extra gentle outer neutral shadow peel for floor/brim shadows
    if (aggressiveShadowPeel || soleShadowClean) {
      const passes = aggressiveShadowPeel ? 8 : 5;
      for (let pass = 0; pass < passes; pass++) {
        const toMark = [];
        for (let y = 1; y < workH - 1; y++) {
          for (let x = 1; x < workW - 1; x++) {
            const idx = y * workW + x;
            if (isBg[idx]) continue;
            if (!isBg[idx - 1] && !isBg[idx + 1] && !isBg[idx - workW] && !isBg[idx + workW]) continue;
            const i = idx * 3;
            const r = workRgb[i], g = workRgb[i + 1], b = workRgb[i + 2];
            const maxC = Math.max(r, g, b);
            const sat = maxC === 0 ? 0 : (maxC - Math.min(r, g, b)) / maxC;
            const lum = lumArr[idx];
            if (soleShadowClean && !aggressiveShadowPeel) {
              if (lum > 0.72 && sat < 0.08 && smoothGrad[idx] < 0.028) toMark.push(idx);
            } else if (lum > 0.50 && sat < 0.22 && smoothGrad[idx] < 0.032) {
              toMark.push(idx);
            }
          }
        }
        if (toMark.length === 0) break;
        for (const idx of toMark) isBg[idx] = 1;
      }
    }

    if (soleTanClean) {
      // Strip the thin warm-tan sole contact shadow right beneath both dark outsoles while protecting cognac welt & suede
      const tanQ = new Int32Array(workW * workH);
      const tanVis = new Uint8Array(workW * workH);
      let tH = 0, tT = 0;
      const minTanY = Math.round(workH * 0.655);
      for (let y = minTanY; y < workH - 1; y++) {
        for (let x = 1; x < workW - 1; x++) {
          const idx = y * workW + x;
          if (isBg[idx]) continue;
          if (isBg[idx - 1] || isBg[idx + 1] || isBg[idx - workW] || isBg[idx + workW]) {
            tanQ[tT++] = idx;
          }
        }
      }
      while (tH < tT) {
        const curr = tanQ[tH++];
        if (tanVis[curr] || isBg[curr]) continue;
        tanVis[curr] = 1;
        const cx = curr % workW;
        const cy = (curr - cx) / workW;
        if (cy < minTanY) continue;
        const i = curr * 3;
        const r = workRgb[i], g = workRgb[i + 1], b = workRgb[i + 2];
        const maxC = Math.max(r, g, b);
        const sat = maxC === 0 ? 0 : (maxC - Math.min(r, g, b)) / maxC;
        const isWarmLeatherOrSuede = r > g * 1.24 && r - b > 26;
        if (!isWarmLeatherOrSuede && lumArr[curr] > 0.40 && sat < 0.28) {
          isBg[curr] = 1;
          if (cx > 1 && !isBg[curr - 1] && !tanVis[curr - 1]) tanQ[tT++] = curr - 1;
          if (cx < workW - 2 && !isBg[curr + 1] && !tanVis[curr + 1]) tanQ[tT++] = curr + 1;
          if (cy > minTanY && !isBg[curr - workW] && !tanVis[curr - workW]) tanQ[tT++] = curr - workW;
          if (cy < workH - 2 && !isBg[curr + workW] && !tanVis[curr + workW]) tanQ[tT++] = curr + workW;
        }
      }
    }
  } else {
    // Strip studio cast shadows around light products (sneakers / shirts / silver links) without biting white uppers
    const peelPasses = peelPassesOverride > 0 ? peelPassesOverride : tightPeel ? 10 : 6;
    const peelFloor = peelFloorOverride > 0 ? peelFloorOverride : tightPeel ? 0.84 : highFloor > 0 ? 0.87 : 0.82;
    const peelGrad = peelGradOverride > 0 ? peelGradOverride : tightPeel ? 0.015 : 0.014;
    for (let pass = 0; pass < peelPasses; pass++) {
      const toMark = [];
      for (let y = 1; y < workH - 1; y++) {
        for (let x = 1; x < workW - 1; x++) {
          const idx = y * workW + x;
          if (isBg[idx]) continue;
          if (!isBg[idx - 1] && !isBg[idx + 1] && !isBg[idx - workW] && !isBg[idx + workW]) continue;
          const i = idx * 3;
          const r = workRgb[i], g = workRgb[i + 1], b = workRgb[i + 2];
          const maxC = Math.max(r, g, b);
          const sat = maxC === 0 ? 0 : (maxC - Math.min(r, g, b)) / maxC;
          const lum = lumArr[idx];
          if (lum > peelFloor && sat < 0.045 && smoothGrad[idx] < peelGrad) {
            toMark.push(idx);
          }
        }
      }
      if (toMark.length === 0) break;
      for (const idx of toMark) isBg[idx] = 1;
    }
  }

  // Pass 3: Enclosed studio holes (ring interior, chain link loops, bag handle loops, belt buckle holes)
  if (holes) {
    const holeVisited = new Uint8Array(workW * workH);
    const holeQueue = new Int32Array(workW * workH);
    const seedFloor = highFloor > 0 ? Math.max(0.86, highFloor - 0.03) : 0.85;
    const expandFloor = highFloor > 0 ? 0.80 : 0.72;
    const maxCornerDist = highFloor > 0 ? 52 : 78;

    for (let idx = 0; idx < workW * workH; idx++) {
      if (isBg[idx] || holeVisited[idx]) continue;
      const i = idx * 3;
      const r = workRgb[i], g = workRgb[i + 1], b = workRgb[i + 2];
      const dist = Math.sqrt((r - cornerR) ** 2 + (g - cornerG) ** 2 + (b - cornerB) ** 2);
      const maxC = Math.max(r, g, b);
      const sat = maxC === 0 ? 0 : (maxC - Math.min(r, g, b)) / maxC;
      const lum = lumArr[idx];

      if (lum > seedFloor && sat < 0.055 && dist < 44 && smoothGrad[idx] < 0.025) {
        let hHead = 0;
        let hTail = 0;
        holeVisited[idx] = 1;
        holeQueue[hTail++] = idx;
        while (hHead < hTail) {
          const curr = holeQueue[hHead++];
          const cx = curr % workW;
          const cy = (curr - cx) / workW;
          const ns = [
            cx > 0 ? curr - 1 : -1,
            cx < workW - 1 ? curr + 1 : -1,
            cy > 0 ? curr - workW : -1,
            cy < workH - 1 ? curr + workW : -1,
          ];
          for (const n of ns) {
            if (n < 0 || isBg[n] || holeVisited[n]) continue;
            const ni = n * 3;
            const nr = workRgb[ni], ng = workRgb[ni + 1], nb = workRgb[ni + 2];
            const ndist = Math.sqrt((nr - cornerR) ** 2 + (ng - cornerG) ** 2 + (nb - cornerB) ** 2);
            const nmax = Math.max(nr, ng, nb);
            const nsat = nmax === 0 ? 0 : (nmax - Math.min(nr, ng, nb)) / nmax;
            const nlum = lumArr[n];
            if (
              (nlum > seedFloor - 0.04 && nsat < 0.055 && ndist < maxCornerDist) ||
              (nlum > expandFloor && nsat < 0.05 && ndist < 88 && smoothGrad[n] < 0.018)
            ) {
              holeVisited[n] = 1;
              holeQueue[hTail++] = n;
            }
          }
        }
        if (hTail >= minHolePx) {
          for (let k = 0; k < hTail; k++) {
            isBg[holeQueue[k]] = 1;
          }
        }
      }
    }

    // Peel 2px inner hole shadow edge on holes so inner cutout borders look razor crisp
    for (let pass = 0; pass < 2; pass++) {
      const toMark = [];
      for (let y = 1; y < workH - 1; y++) {
        for (let x = 1; x < workW - 1; x++) {
          const idx = y * workW + x;
          if (isBg[idx]) continue;
          if (!isBg[idx - 1] && !isBg[idx + 1] && !isBg[idx - workW] && !isBg[idx + workW]) continue;
          const i = idx * 3;
          const r = workRgb[i], g = workRgb[i + 1], b = workRgb[i + 2];
          const maxC = Math.max(r, g, b);
          const sat = maxC === 0 ? 0 : (maxC - Math.min(r, g, b)) / maxC;
          if (lumArr[idx] > (highFloor > 0 ? 0.85 : 0.78) && sat < 0.05 && smoothGrad[idx] < 0.016) {
            toMark.push(idx);
          }
        }
      }
      if (toMark.length === 0) break;
      for (const idx of toMark) isBg[idx] = 1;
    }
  }

  // Pass 4: Strip thin metal hanger wire stem above wooden hanger on shearling mustang
  if (trimTopHook) {
    let firstWideY = -1;
    for (let y = 0; y < workH; y++) {
      let rowCount = 0;
      for (let x = 0; x < workW; x++) {
        if (!isBg[y * workW + x]) rowCount++;
      }
      if (rowCount > 45) {
        firstWideY = y;
        break;
      }
    }
    if (firstWideY > 0) {
      for (let y = 0; y < firstWideY; y++) {
        for (let x = 0; x < workW; x++) {
          isBg[y * workW + x] = 1;
        }
      }
    }
  }

  // Pass 5: Remove disconnected stray background specks / cast-shadow islands
  if (!keepSmallIslands) {
    const visited = new Uint8Array(workW * workH);
    const compQueue = new Int32Array(workW * workH);
    const components = [];
    let totalFg = 0;
    for (let idx = 0; idx < workW * workH; idx++) {
      if (isBg[idx] || visited[idx]) continue;
      let cHead = 0;
      let cTail = 0;
      visited[idx] = 1;
      compQueue[cTail++] = idx;
      while (cHead < cTail) {
        const curr = compQueue[cHead++];
        const cx = curr % workW;
        const cy = (curr - cx) / workW;
        const ns = [
          cx > 0 ? curr - 1 : -1,
          cx < workW - 1 ? curr + 1 : -1,
          cy > 0 ? curr - workW : -1,
          cy < workH - 1 ? curr + workW : -1,
        ];
        for (const n of ns) {
          if (n >= 0 && !isBg[n] && !visited[n]) {
            visited[n] = 1;
            compQueue[cTail++] = n;
          }
        }
      }
      totalFg += cTail;
      components.push(Int32Array.from(compQueue.subarray(0, cTail)));
    }
    if (components.length > 1) {
      components.sort((a, b) => b.length - a.length);
      const minIslandPx = Math.max(180, Math.round(totalFg * 0.008));
      for (let c = 1; c < components.length; c++) {
        if (singleComponent || components[c].length < minIslandPx) {
          for (let k = 0; k < components[c].length; k++) {
            isBg[components[c][k]] = 1;
          }
        }
      }
    }
  }

  // Optional Pass 5B: Morphological contour smoothing for knit beanie / bucket hat / suede / canvas edges
  if (smoothEdge) {
    const passes = 2;
    for (let p = 0; p < passes; p++) {
      const smoothedBg = new Uint8Array(isBg);
      for (let y = 2; y < workH - 2; y++) {
        for (let x = 2; x < workW - 2; x++) {
          const idx = y * workW + x;
          let bgCnt = 0;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (isBg[(y + dy) * workW + (x + dx)]) bgCnt++;
            }
          }
          // Fill jagged inward nibbles & trim protruding 1px fuzz
          if (isBg[idx] && bgCnt <= 3) smoothedBg[idx] = 0;
          else if (!isBg[idx] && bgCnt >= 6) smoothedBg[idx] = 1;
        }
      }
      isBg.set(smoothedBg);
    }
  }

  // Pass 5C: Detect Buttons / Fixed Hardware Mask strictly inside verified garment buttonZones
  // specialMask: 1 = Force Black Button (#111111 + subtle spec sheen), 2 = Saddle Leather Handle, 3 = Button AA Rim
  const specialMask = new Uint8Array(workW * workH);

  const inButtonZones = (px, py) => {
    if (!buttonZones || buttonZones.length === 0) return true;
    const nx = px / workW;
    const ny = py / workH;
    return buttonZones.some(([x0, x1, y0, y1]) => nx >= x0 && nx <= x1 && ny >= y0 && ny <= y1);
  };

  if (buttonMode === 'darkButtons' || buttonMode === 'lightButtons') {
    const bVisited = new Uint8Array(workW * workH);
    const bQueue = new Int32Array(workW * workH);
    const isButtonPx = (idx) => {
      if (isBg[idx]) return false;
      const lum = lumArr[idx];
      if (buttonMode === 'darkButtons') {
        const i = idx * 3;
        const r = workRgb[i], g = workRgb[i + 1], b = workRgb[i + 2];
        const sat = (Math.max(r, g, b) - Math.min(r, g, b)) / (Math.max(r, g, b) || 1);
        return lum < darkButtonLumMax || (lum < darkButtonLumMax + 0.04 && sat > 0.14 && r > b + 6);
      }
      // lightButtons (e.g. Oxford white pearl buttons against light cool-grey shirt)
      return lum > buttonLumThreshold;
    };

    for (let y = 4; y < workH - 4; y++) {
      for (let x = 4; x < workW - 4; x++) {
        if (!inButtonZones(x, y)) continue;
        const startIdx = y * workW + x;
        if (bVisited[startIdx] || !isButtonPx(startIdx)) continue;
        let bHead = 0, bTail = 0;
        let minBX = x, maxBX = x, minBY = y, maxBY = y;
        let touchesBg = false;
        bVisited[startIdx] = 1;
        bQueue[bTail++] = startIdx;

        while (bHead < bTail) {
          const curr = bQueue[bHead++];
          const cx = curr % workW;
          const cy = (curr - cx) / workW;
          if (cx < minBX) minBX = cx;
          if (cx > maxBX) maxBX = cx;
          if (cy < minBY) minBY = cy;
          if (cy > maxBY) maxBY = cy;
          const ns = [
            cx > 1 ? curr - 1 : -1,
            cx < workW - 2 ? curr + 1 : -1,
            cy > 1 ? curr - workW : -1,
            cy < workH - 2 ? curr + workW : -1,
          ];
          for (const n of ns) {
            if (n < 0) continue;
            if (isBg[n]) {
              touchesBg = true;
              continue;
            }
            const nxCoord = n % workW;
            const nyCoord = (n - nxCoord) / workW;
            if (!inButtonZones(nxCoord, nyCoord)) continue;
            if (!bVisited[n] && isButtonPx(n)) {
              bVisited[n] = 1;
              bQueue[bTail++] = n;
            }
          }
        }

        const bw = maxBX - minBX + 1;
        const bh = maxBY - minBY + 1;
        const ratio = Math.max(bw, bh) / Math.max(1, Math.min(bw, bh));
        const fillDensity = bTail / Math.max(1, bw * bh);
        // Compact round buttons only (discard wispy elongated shadows!)
        if (
          bTail >= minButtonPx &&
          bTail <= 1400 &&
          bw <= maxButtonSpan &&
          bh <= maxButtonSpan &&
          ratio <= maxButtonRatio &&
          fillDensity >= minFillDensity &&
          !touchesBg
        ) {
          for (let k = 0; k < bTail; k++) {
            specialMask[bQueue[k]] = 1;
          }
          for (let py = Math.max(1, minBY - 1); py <= Math.min(workH - 2, maxBY + 1); py++) {
            for (let px = Math.max(1, minBX - 1); px <= Math.min(workW - 2, maxBX + 1); px++) {
              const pIdx = py * workW + px;
              if (specialMask[pIdx] === 1 || isBg[pIdx]) continue;
              if (
                specialMask[pIdx - 1] === 1 ||
                specialMask[pIdx + 1] === 1 ||
                specialMask[pIdx - workW] === 1 ||
                specialMask[pIdx + workW] === 1
              ) {
                specialMask[pIdx] = 3;
              }
            }
          }
        }
      }
    }
  } else if (multiMode === 'saddleTote') {
    // Isolate leather handle arch (above canvas body top line) + strict warm leather strap tabs & brass rivets
    let rowMinX = workW, rowMaxX = 0;
    let bodyTopY = Math.round(workH * 0.43);
    for (let y = Math.round(workH * 0.2); y < Math.round(workH * 0.65); y++) {
      let lx = workW, rx = 0, cnt = 0;
      for (let x = 0; x < workW; x++) {
        if (!isBg[y * workW + x]) {
          if (x < lx) lx = x;
          if (x > rx) rx = x;
          cnt++;
        }
      }
      if (cnt > Math.round(workW * 0.52)) {
        bodyTopY = y;
        rowMinX = lx;
        rowMaxX = rx;
        break;
      }
    }
    const bodySpan = Math.max(100, rowMaxX - rowMinX);
    const leftTabMin = rowMinX + bodySpan * 0.17;
    const leftTabMax = rowMinX + bodySpan * 0.33;
    const rightTabMin = rowMinX + bodySpan * 0.67;
    const rightTabMax = rowMinX + bodySpan * 0.83;
    const tabMaxY = bodyTopY + Math.round(bodySpan * 0.23);

    for (let y = 0; y < workH; y++) {
      for (let x = 0; x < workW; x++) {
        const idx = y * workW + x;
        if (isBg[idx]) continue;
        if (y < bodyTopY + 1) {
          specialMask[idx] = 2;
        } else if (
          y <= tabMaxY &&
          ((x >= leftTabMin && x <= leftTabMax) || (x >= rightTabMin && x <= rightTabMax))
        ) {
          const i = idx * 3;
          const r = workRgb[i], g = workRgb[i + 1], b = workRgb[i + 2];
          const maxC = Math.max(r, g, b);
          const sat = maxC === 0 ? 0 : (maxC - Math.min(r, g, b)) / maxC;
          // Strictly isolate warm leather/brass pixels (NEVER dark neutral canvas shadows where r-b <= 8)
          if (r - b >= 12 && r > g + 4 && sat > 0.14) {
            specialMask[idx] = 2;
          }
        }
      }
    }
  } else if (multiMode === 'cordClasp') {
    for (let y = 0; y < Math.round(workH * 0.24); y++) {
      for (let x = Math.round(workW * 0.42); x <= Math.round(workW * 0.58); x++) {
        const idx = y * workW + x;
        if (isBg[idx]) continue;
        if (lumArr[idx] > 0.32) {
          specialMask[idx] = 4;
        }
      }
    }
  } else if (multiMode === 'leatherClasp') {
    for (let y = Math.round(workH * 0.525); y <= Math.round(workH * 0.695); y++) {
      for (let x = Math.round(workW * 0.36); x <= Math.round(workW * 0.635); x++) {
        const idx = y * workW + x;
        if (isBg[idx]) continue;
        const i = idx * 3;
        const r = workRgb[i], g = workRgb[i + 1], b = workRgb[i + 2];
        const maxC = Math.max(r, g, b);
        const sat = maxC === 0 ? 0 : (maxC - Math.min(r, g, b)) / maxC;
        if (sat < 0.10 && lumArr[idx] > 0.38) {
          specialMask[idx] = 4;
        }
      }
    }
  }

  // Pass 6: Crisp interior sharpening & boundary decontamination
  const crispRgb = new Uint8Array(workRgb);
  const sharpAmount = 0.24;
  for (let y = 1; y < workH - 1; y++) {
    for (let x = 1; x < workW - 1; x++) {
      const idx = y * workW + x;
      if (isBg[idx]) continue;
      if (isBg[idx - 1] || isBg[idx + 1] || isBg[idx - workW] || isBg[idx + workW]) continue;
      const ci = idx * 3;
      const up = (idx - workW) * 3;
      const dn = (idx + workW) * 3;
      const lf = (idx - 1) * 3;
      const rt = (idx + 1) * 3;
      for (let ch = 0; ch < 3; ch++) {
        const center = workRgb[ci + ch];
        const avg = (workRgb[up + ch] + workRgb[dn + ch] + workRgb[lf + ch] + workRgb[rt + ch]) * 0.25;
        crispRgb[ci + ch] = Math.max(0, Math.min(255, Math.round(center + (center - avg) * sharpAmount)));
      }
    }
  }

  // Smooth anti-aliased boundary alpha + color decontamination
  const fgAlpha = new Float32Array(workW * workH);
  for (let y = 0; y < workH; y++) {
    for (let x = 0; x < workW; x++) {
      const idx = y * workW + x;
      if (isBg[idx]) {
        fgAlpha[idx] = 0;
        continue;
      }
      let bgNeighbors = 0;
      let totalN = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= workH) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= workW) continue;
          totalN++;
          if (isBg[ny * workW + nx]) bgNeighbors++;
        }
      }
      if (bgNeighbors === 0) {
        fgAlpha[idx] = 1.0;
      } else {
        const lum = lumArr[idx];
        const i = idx * 3;
        const maxC = Math.max(workRgb[i], workRgb[i + 1], workRgb[i + 2]);
        const minC = Math.min(workRgb[i], workRgb[i + 1], workRgb[i + 2]);
        const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;
        if (!lightProduct && lum > 0.74 && sat < 0.065) {
          fgAlpha[idx] = Math.max(0.10, 1 - (bgNeighbors / totalN) * 1.05);
        } else {
          fgAlpha[idx] = Math.max(0.35, 1 - (bgNeighbors / totalN) * 0.62);
        }

        if (!lightProduct && lum > 0.45) {
          let sumR = 0, sumG = 0, sumB = 0, intCnt = 0;
          for (let dy = -2; dy <= 2; dy++) {
            const ny = y + dy;
            if (ny < 0 || ny >= workH) continue;
            for (let dx = -2; dx <= 2; dx++) {
              const nx = x + dx;
              if (nx < 0 || nx >= workW) continue;
              const ni = ny * workW + nx;
              if (!isBg[ni] && lumArr[ni] < lum - 0.04) {
                sumR += workRgb[ni * 3];
                sumG += workRgb[ni * 3 + 1];
                sumB += workRgb[ni * 3 + 2];
                intCnt++;
              }
            }
          }
          if (intCnt > 0) {
            crispRgb[i] = Math.round(sumR / intCnt);
            crispRgb[i + 1] = Math.round(sumG / intCnt);
            crispRgb[i + 2] = Math.round(sumB / intCnt);
          }
        }
      }
    }
  }

  const smoothAlpha = new Float32Array(fgAlpha);
  for (let y = 1; y < workH - 1; y++) {
    for (let x = 1; x < workW - 1; x++) {
      const idx = y * workW + x;
      if (fgAlpha[idx] > 0 && fgAlpha[idx] < 1) {
        let sum = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            sum += fgAlpha[(y + dy) * workW + (x + dx)];
          }
        }
        smoothAlpha[idx] = sum / 9;
      }
    }
  }

  let minX = workW, maxX = 0, minY = workH, maxY = 0;
  for (let y = 0; y < workH; y++) {
    for (let x = 0; x < workW; x++) {
      if (smoothAlpha[y * workW + x] > 0.28) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  // Uniform centered 800x1000 gallery framing (~86% scale fill across all 43 products)
  const fgW = Math.max(40, maxX - minX + 1);
  const fgH = Math.max(40, maxY - minY + 1);
  const targetPad = 56;
  const boxScale = Math.min((OUT_W - targetPad * 2) / fgW, (OUT_H - targetPad * 2) / fgH, 2.5);
  const centeredStartX = (OUT_W - fgW * boxScale) / 2;
  const centeredStartY = (OUT_H - fgH * boxScale) / 2;

  const finalRgb = new Uint8Array(OUT_W * OUT_H * 3);
  const finalAlpha = new Float32Array(OUT_W * OUT_H);
  const finalSpecial = new Uint8Array(OUT_W * OUT_H);

  const sampleWork3 = (fx, fy) => {
    const x0 = Math.max(0, Math.min(workW - 1, Math.floor(fx)));
    const y0 = Math.max(0, Math.min(workH - 1, Math.floor(fy)));
    const x1 = Math.min(workW - 1, x0 + 1);
    const y1 = Math.min(workH - 1, y0 + 1);
    const wx = fx - x0;
    const wy = fy - y0;
    const w00 = (1 - wx) * (1 - wy), w10 = wx * (1 - wy), w01 = (1 - wx) * wy, w11 = wx * wy;
    const i00 = y0 * workW + x0, i10 = y0 * workW + x1, i01 = y1 * workW + x0, i11 = y1 * workW + x1;
    const nx = Math.round(fx), ny = Math.round(fy);
    const nIdx = Math.max(0, Math.min(workH - 1, ny)) * workW + Math.max(0, Math.min(workW - 1, nx));
    return [
      Math.round(crispRgb[i00 * 3] * w00 + crispRgb[i10 * 3] * w10 + crispRgb[i01 * 3] * w01 + crispRgb[i11 * 3] * w11),
      Math.round(crispRgb[i00 * 3 + 1] * w00 + crispRgb[i10 * 3 + 1] * w10 + crispRgb[i01 * 3 + 1] * w01 + crispRgb[i11 * 3 + 1] * w11),
      Math.round(crispRgb[i00 * 3 + 2] * w00 + crispRgb[i10 * 3 + 2] * w10 + crispRgb[i01 * 3 + 2] * w01 + crispRgb[i11 * 3 + 2] * w11),
      smoothAlpha[i00] * w00 + smoothAlpha[i10] * w10 + smoothAlpha[i01] * w01 + smoothAlpha[i11] * w11,
      specialMask[nIdx],
    ];
  };

  for (let y = 0; y < OUT_H; y++) {
    for (let x = 0; x < OUT_W; x++) {
      const di = y * OUT_W + x;
      const sx = (x - centeredStartX) / boxScale + minX;
      const sy = (y - centeredStartY) / boxScale + minY;
      if (sx < minX || sx > maxX || sy < minY || sy > maxY) {
        finalAlpha[di] = 0;
        continue;
      }
      const [r, g, b, a, sp] = sampleWork3(sx, sy);
      finalRgb[di * 3] = r;
      finalRgb[di * 3 + 1] = g;
      finalRgb[di * 3 + 2] = b;
      finalAlpha[di] = a;
      finalSpecial[di] = sp;
    }
  }

  const fgLums = [];
  for (let idx = 0; idx < OUT_W * OUT_H; idx++) {
    if (finalAlpha[idx] > 0.65 && finalSpecial[idx] === 0) {
      const i = idx * 3;
      const lum = (0.299 * finalRgb[i] + 0.587 * finalRgb[i + 1] + 0.114 * finalRgb[i + 2]) / 255;
      fgLums.push(lum);
    }
  }
  fgLums.sort((a, b) => a - b);
  const p05 = fgLums.length > 20 ? fgLums[Math.floor(fgLums.length * 0.04)] : 0.12;
  const p95 = fgLums.length > 20 ? fgLums[Math.floor(fgLums.length * 0.96)] : 0.88;

  return { rgb: finalRgb, alpha: finalAlpha, special: finalSpecial, p05, p95: Math.max(p05 + 0.14, p95) };
}

function shouldPreserveMultiTone(multiMode, r, g, b, sat, lum) {
  if (!multiMode) return false;
  if (multiMode === 'creamTrim') {
    return (r - b >= 12 && lum > 0.54) || (sat > 0.24 && r > g) || lum > 0.72;
  }
  if (multiMode === 'ivoryRubber') {
    return (r - b >= 10 && lum > 0.60) || (sat > 0.15 && r > g + 6);
  }
  if (multiMode === 'chromeAndLeather') {
    return (sat > 0.34 && r > g + 16) || (lum > 0.72 && sat < 0.07);
  }
  if (multiMode === 'chromeBuckle') {
    return (lum > 0.76 && sat < 0.06) || (sat > 0.36 && r > g + 18);
  }
  if (multiMode === 'beltBuckle') {
    return (lum > 0.36 && sat < 0.09) || (sat > 0.34 && r > g + 16);
  }
  if (multiMode === 'cognacWelt') {
    return sat > 0.45 && r > g * 1.32 && r - b > 30;
  }
  if (multiMode === 'contrastPanel') {
    return lum < 0.22 || (sat > 0.22 && r > g + 8);
  }
  return false;
}

function renderColorVariant(prepared, colorName, multiMode = null) {
  const { rgb, alpha, special, p05, p95 } = prepared;
  const target = COLOR_TARGETS[colorName] || COLOR_TARGETS.Black;
  const [tR, tG, tB] = target.rgb;
  const tLum = (0.299 * tR + 0.587 * tG + 0.114 * tB) / 255 || 0.001;
  const [bgR, bgG, bgB] = BG_RGB;
  const isLightSwatch = colorName === 'White' || colorName === 'Ecru White' || colorName === 'Beige';
  const gamma = target.gamma || 0.96;

  const rgba = Buffer.alloc(OUT_W * OUT_H * 4);
  for (let idx = 0; idx < OUT_W * OUT_H; idx++) {
    const a = alpha[idx];
    const di = idx * 4;

    if (a <= 0.005) {
      rgba[di] = bgR;
      rgba[di + 1] = bgG;
      rgba[di + 2] = bgB;
      rgba[di + 3] = 255;
      continue;
    }

    const si = idx * 3;
    const r = rgb[si];
    const g = rgb[si + 1];
    const b = rgb[si + 2];

    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    let fgR, fgG, fgB;

    const norm = Math.max(0, Math.min(1, (lum - p05) / (p95 - p05)));
    const mappedLum = target.minLum + Math.pow(norm, gamma) * (target.maxLum - target.minLum);
    const ratio = mappedLum / tLum;
    let tintedR = Math.max(0, Math.min(255, tR * ratio));
    let tintedG = Math.max(0, Math.min(255, tG * ratio));
    let tintedB = Math.max(0, Math.min(255, tB * ratio));

    // Sharp subtle contour definition on light swatches (White / Beige / Ecru White) so seams & borders pop crisply
    if (isLightSwatch && a < 0.96) {
      const edgeDarken = colorName === 'Beige' ? 0.89 : 0.86;
      tintedR *= edgeDarken;
      tintedG *= edgeDarken;
      tintedB *= edgeDarken;
    }

    const sp = special[idx];
    if (sp === 1) {
      // Strictly preserve garment buttons as crisp Black (#111111) with subtle 3D specular dimension
      const sheen = Math.round(Math.max(0, Math.min(34, (lum - 0.14) * 42)));
      fgR = 17 + sheen;
      fgG = 17 + sheen;
      fgB = 19 + sheen;
    } else if (sp === 3) {
      // Soft anti-aliased transition rim around black button
      fgR = Math.round(17 * 0.55 + tintedR * 0.45);
      fgG = Math.round(17 * 0.55 + tintedG * 0.45);
      fgB = Math.round(19 * 0.55 + tintedB * 0.45);
    } else if (sp === 2) {
      // Strictly preserve Saddle Brown leather handles & brass rivets on tote bag across all body colors
      if (lum > 0.60 && sat < 0.25) {
        // Re-warm blown studio glare along curved handle edges back to rich Saddle Brown leather
        fgR = 122;
        fgG = 72;
        fgB = 42;
      } else {
        fgR = r;
        fgG = g;
        fgB = b;
      }
    } else if (sp === 4) {
      // Preserve metallic silver clasps/buckles strictly intact across cord/leather color switches
      fgR = r;
      fgG = g;
      fgB = b;
    } else if (multiMode === 'beltBuckle') {
      const chromeBlend = sat < 0.08 ? Math.max(0, Math.min(1, (lum - 0.56) / 0.22)) : sat > 0.34 && r > g + 16 ? 1 : 0;
      fgR = r * chromeBlend + tintedR * (1 - chromeBlend);
      fgG = g * chromeBlend + tintedG * (1 - chromeBlend);
      fgB = b * chromeBlend + tintedB * (1 - chromeBlend);
    } else if (shouldPreserveMultiTone(multiMode, r, g, b, sat, lum)) {
      fgR = r;
      fgG = g;
      fgB = b;
    } else {
      fgR = tintedR;
      fgG = tintedG;
      fgB = tintedB;
    }

    rgba[di] = Math.round(fgR * a + bgR * (1 - a));
    rgba[di + 1] = Math.round(fgG * a + bgG * (1 - a));
    rgba[di + 2] = Math.round(fgB * a + bgB * (1 - a));
    rgba[di + 3] = 255;
  }

  return jpeg.encode({ data: rgba, width: OUT_W, height: OUT_H }, 94).data;
}

let totalGenerated = 0;
for (const [id, spec] of Object.entries(PRODUCTS_IMAGE_SPEC)) {
  if (ONLY_IDS && !ONLY_IDS.includes(id)) continue;
  const prepared = loadPreparedBase(spec.file, spec);
  let spBtnCount = 0;
  let spHandleCount = 0;
  let fgPx = 0;
  for (let i = 0; i < prepared.alpha.length; i++) {
    if (prepared.alpha[i] > 0.3) fgPx++;
    if (prepared.special[i] === 1) spBtnCount++;
    if (prepared.special[i] === 2) spHandleCount++;
  }
  const fgPct = ((fgPx / (OUT_W * OUT_H)) * 100).toFixed(1);
  if (spBtnCount > 0 || spHandleCount > 0 || Number(fgPct) < 6) {
    console.log(`[diag] ${id}: fgArea=${fgPct}% btnPx=${spBtnCount} handlePx=${spHandleCount}`);
  }
  for (const colorName of spec.colors) {
    const slug = slugifyColor(colorName);
    const outPath = path.join(OUT_DIR, `${id}-${slug}.jpg`);
    const encoded = renderColorVariant(prepared, colorName, spec.multiMode || null);
    fs.writeFileSync(outPath, encoded);
    totalGenerated++;
  }
}

console.log(`SUCCESS: Generated ${totalGenerated} crisp 800x1000 studio cutouts for ${Object.keys(PRODUCTS_IMAGE_SPEC).length} unique products!`);
