import fs from 'node:fs';
import path from 'node:path';
import jpeg from 'jpeg-js';

const ASSETS_DIR = path.resolve('src/assets/images');
const OUT_DIR = path.resolve('public/products');

// Clear old generated files so only exact 1-of-1 catalog assets remain
fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const OUT_W = 800;
const OUT_H = 1000;

// 43 STRICTLY 1-OF-1 UNIQUE BASE IMAGES (ZERO OVERLAP BETWEEN PRODUCTS)
const PRODUCTS_IMAGE_SPEC = {
  // 1. TOPS (7 unique)
  'top-01': { file: 'flatlay_muscle_tee_1794891544743.jpg', colors: ['Black', 'Charcoal', 'Navy', 'Beige', 'White'] },
  'top-02': { file: 'flatlay_regular_tee_1794892192043.jpg', colors: ['White', 'Beige', 'Charcoal', 'Navy', 'Black'] },
  'top-03': { file: 'flatlay_oversized_tee_1794891545793.jpg', colors: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'] },
  'top-04': { file: 'flatlay_pullover_hoodie_1794891573726.jpg', colors: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'] },
  'top-05': { file: 'flatlay_sweatshirt_1794891545825.jpg', colors: ['Beige', 'White', 'Charcoal', 'Navy', 'Black'] },
  'top-06': { file: 'flatlay_knit_crewneck_1794891575788.jpg', colors: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'] },
  'top-07': { file: 'flatlay_oxford_shirt_1794891548124.jpg', colors: ['White', 'Beige', 'Navy', 'Charcoal', 'Black'] },

  // 2. BOTTOMS (7 unique)
  'bot-01': { file: 'flatlay_denim_wide_1794891548272.jpg', colors: ['Vintage Blue', 'Raw Indigo', 'Washed Black', 'Ecru White'] },
  'bot-02': { file: 'flatlay_balloon_denim_1794892193561.jpg', colors: ['Washed Black', 'Raw Indigo', 'Vintage Blue', 'Ecru White'] },
  'bot-03': { file: 'flatlay_bermuda_shorts_1794891548903.jpg', colors: ['Charcoal', 'Beige', 'Black', 'Navy', 'White'] },
  'bot-04': { file: 'flatlay_sweatpants_1794891549388.jpg', colors: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'] },
  'bot-05': { file: 'flatlay_jogger_pants_1794892193207.jpg', colors: ['Black', 'Charcoal', 'Navy', 'Beige', 'White'] },
  'bot-06': { file: 'product_parachute_nylon_pants_1794286863302.jpg', colors: ['Olive', 'Black', 'Charcoal', 'Navy', 'Beige'] },
  'bot-07': { file: 'flatlay_slacks_trousers_1794891602695.jpg', colors: ['Black', 'Charcoal', 'Navy', 'Beige', 'White'] },

  // 3. OUTERWEAR (7 unique)
  'out-01': { file: 'flatlay_short_puffer_1795495409139.jpg', colors: ['Black', 'Charcoal', 'Navy', 'Beige', 'White'] },
  'out-02': { file: 'flatlay_zip_hoodie_1794891546464.jpg', colors: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'] },
  'out-03': { file: 'flatlay_wool_coat_1794891602414.jpg', colors: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'] },
  'out-04': { file: 'product_shearling_mustang_white_1794890070537.jpg', colors: ['Black', 'Charcoal', 'Beige', 'Navy', 'White'], multi: true },
  'out-05': { file: 'flatlay_gorpcore_shell_1795495409138.jpg', colors: ['Olive', 'Black', 'Charcoal', 'Navy', 'Beige'], multi: true },
  'out-06': { file: 'flatlay_trucker_jacket_1794891580829.jpg', colors: ['Beige', 'Charcoal', 'Black', 'Navy', 'White'] },
  'out-07': { file: 'flatlay_blazer_coat_1794891578338.jpg', colors: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'], multi: true },

  // 4. FOOTWEAR (7 unique)
  'shoe-01': { file: 'flatlay_runner_sneakers_1794891583102.jpg', colors: ['Silver Grey', 'Black', 'White', 'Charcoal', 'Navy'], lightProduct: true },
  'shoe-02': { file: 'flatlay_canvas_sneakers_1794891585467.jpg', colors: ['White', 'Beige', 'Charcoal', 'Navy', 'Black'], lightProduct: true },
  'shoe-03': { file: 'flatlay_derby_shoes_1795495409871.jpg', colors: ['Black', 'Charcoal', 'Navy', 'Beige', 'White'], multi: true },
  'shoe-04': { file: 'flatlay_mule_loafer_1795495409132.jpg', colors: ['Black', 'Charcoal', 'Beige', 'Navy', 'White'], multi: true },
  'shoe-05': { file: 'flatlay_chelsea_boots_1794891632910.jpg', colors: ['Black', 'Charcoal', 'Beige', 'Navy'] },
  'shoe-06': { file: 'flatlay_hightop_canvas_1794892193897.jpg', colors: ['Charcoal', 'Black', 'White', 'Navy', 'Beige'], multi: true, lightProduct: true },
  'shoe-07': { file: 'flatlay_penny_loafer_1794892193631.jpg', colors: ['Beige', 'Black', 'Charcoal', 'Navy'], multi: true },

  // 5. HEADWEAR & ACCESSORIES (8 unique)
  'acc-01': { file: 'product_vintage_washed_ballcap_1794286785899.jpg', colors: ['Beige', 'Black', 'Charcoal', 'Navy', 'White'] },
  'acc-02': { file: 'flatlay_knit_beanie_1794891602252.jpg', colors: ['Charcoal', 'Black', 'Navy', 'Beige', 'White'], zoom: 1.15 },
  'acc-03': { file: 'flatlay_bucket_beanie_1794891586627.jpg', colors: ['Charcoal', 'Black', 'Beige', 'Navy', 'White'] },
  'acc-04': { file: 'flatlay_silver_chain_1794891632090.jpg', colors: ['Sterling Silver', 'Burnished Silver', 'Matte Black'], lightProduct: true },
  'acc-05': { file: 'flatlay_silver_ring_1794892194467.jpg', colors: ['Sterling Silver', 'Burnished Silver', 'Matte Black'], lightProduct: true },
  'acc-06': { file: 'flatlay_silver_bracelet_1794892218911.jpg', colors: ['Sterling Silver', 'Burnished Silver', 'Matte Black'], lightProduct: true },
  'acc-07': { file: 'flatlay_glasses_1794891631837.jpg', colors: ['Sterling Silver', 'Burnished Silver', 'Matte Black'], lightProduct: true },
  'acc-08': { file: 'flatlay_leather_belt_1794891631742.jpg', colors: ['Black', 'Charcoal', 'Beige', 'Navy'], multi: true, holes: true },

  // 6. BAGS (7 unique)
  'bag-01': { file: 'flatlay_clean_backpack_1794891603674.jpg', colors: ['Charcoal', 'Black', 'Navy', 'Beige', 'Olive'], holes: true },
  'bag-02': { file: 'flatlay_sling_bag_1795495410034.jpg', colors: ['Black', 'Charcoal', 'Olive', 'Navy', 'Beige'], holes: true },
  'bag-03': { file: 'flatlay_tote_messenger_1794891587133.jpg', colors: ['Charcoal', 'Black', 'Beige', 'Navy', 'White'], multi: true, holes: true },
  'bag-04': { file: 'flatlay_messenger_bag_1794892220931.jpg', colors: ['Charcoal', 'Black', 'Navy', 'Olive', 'Beige'], holes: true },
  'bag-05': { file: 'flatlay_shoulder_bag_1794892221755.jpg', colors: ['Black', 'Charcoal', 'Beige', 'Navy', 'White'], holes: true },
  'bag-06': { file: 'flatlay_duffle_bag_1794892223564.jpg', colors: ['Beige', 'Charcoal', 'Black', 'Navy', 'Olive'], holes: true },
  'bag-07': { file: 'flatlay_sacoche_pouch_1794892223137.jpg', colors: ['Olive', 'Black', 'Charcoal', 'Navy', 'Beige'], holes: true },
};

const COLOR_TARGETS = {
  Black: { rgb: [24, 24, 27], minLum: 0.05, maxLum: 0.25 },
  Charcoal: { rgb: [68, 70, 75], minLum: 0.14, maxLum: 0.42 },
  Navy: { rgb: [30, 44, 72], minLum: 0.08, maxLum: 0.34 },
  Beige: { rgb: [214, 202, 184], minLum: 0.56, maxLum: 0.86 },
  White: { rgb: [240, 240, 242], minLum: 0.78, maxLum: 0.96 },
  Olive: { rgb: [78, 92, 70], minLum: 0.18, maxLum: 0.44 },
  'Washed Black': { rgb: [48, 48, 52], minLum: 0.10, maxLum: 0.36 },
  'Raw Indigo': { rgb: [28, 46, 84], minLum: 0.07, maxLum: 0.35 },
  'Vintage Blue': { rgb: [98, 128, 162], minLum: 0.28, maxLum: 0.62 },
  'Ecru White': { rgb: [236, 232, 222], minLum: 0.74, maxLum: 0.94 },
  'Sterling Silver': { rgb: [215, 219, 226], minLum: 0.58, maxLum: 0.93 },
  'Burnished Silver': { rgb: [148, 154, 164], minLum: 0.35, maxLum: 0.75 },
  'Matte Black': { rgb: [34, 34, 38], minLum: 0.07, maxLum: 0.30 },
  'Silver Grey': { rgb: [188, 192, 198], minLum: 0.45, maxLum: 0.84 },
};

function slugifyColor(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function sampleBilinear(srcData, srcW, srcH, fx, fy) {
  const x0 = Math.max(0, Math.min(srcW - 1, Math.floor(fx)));
  const y0 = Math.max(0, Math.min(srcH - 1, Math.floor(fy)));
  const x1 = Math.min(srcW - 1, x0 + 1);
  const y1 = Math.min(srcH - 1, y0 + 1);
  const wx = fx - x0;
  const wy = fy - y0;

  const i00 = (y0 * srcW + x0) * 4;
  const i10 = (y0 * srcW + x1) * 4;
  const i01 = (y1 * srcW + x0) * 4;
  const i11 = (y1 * srcW + x1) * 4;

  const w00 = (1 - wx) * (1 - wy);
  const w10 = wx * (1 - wy);
  const w01 = (1 - wx) * wy;
  const w11 = wx * wy;

  return [
    srcData[i00] * w00 + srcData[i10] * w10 + srcData[i01] * w01 + srcData[i11] * w11,
    srcData[i00 + 1] * w00 + srcData[i10 + 1] * w10 + srcData[i01 + 1] * w01 + srcData[i11 + 1] * w11,
    srcData[i00 + 2] * w00 + srcData[i10 + 2] * w10 + srcData[i01 + 2] * w01 + srcData[i11 + 2] * w11,
  ];
}

function loadPreparedBase(fileName, options = {}) {
  const { zoom = 1.0, holes = false, lightProduct = false } = options;
  const filePath = path.join(ASSETS_DIR, fileName);
  const rawBuf = fs.readFileSync(filePath);
  const decoded = jpeg.decode(rawBuf, { useTArray: true });
  const srcW = decoded.width;
  const srcH = decoded.height;
  const srcData = decoded.data;

  // Sample average studio backdrop color from the 4 corners of source image
  const srcCorners = [
    [4, 4],
    [srcW - 5, 4],
    [4, srcH - 5],
    [srcW - 5, srcH - 5],
  ];
  let cornerR = 0, cornerG = 0, cornerB = 0;
  for (const [cx, cy] of srcCorners) {
    const si = (cy * srcW + cx) * 4;
    cornerR += srcData[si];
    cornerG += srcData[si + 1];
    cornerB += srcData[si + 2];
  }
  cornerR /= 4;
  cornerG /= 4;
  cornerB /= 4;

  // Resample into OUT_W x OUT_H using contain-fit so zero sleeves/edges are ever clipped
  const pad = 18;
  const availW = OUT_W - pad * 2;
  const availH = OUT_H - pad * 2;
  const scale = Math.min(availW / srcW, availH / srcH) * zoom;
  const drawW = srcW * scale;
  const drawH = srcH * scale;
  const startX = (OUT_W - drawW) / 2;
  const startY = (OUT_H - drawH) / 2;

  const rawRgb = new Float32Array(OUT_W * OUT_H * 3);
  for (let y = 0; y < OUT_H; y++) {
    for (let x = 0; x < OUT_W; x++) {
      const di = (y * OUT_W + x) * 3;
      const sx = (x - startX) / scale;
      const sy = (y - startY) / scale;
      if (sx < 0 || sx >= srcW - 1 || sy < 0 || sy >= srcH - 1) {
        rawRgb[di] = cornerR;
        rawRgb[di + 1] = cornerG;
        rawRgb[di + 2] = cornerB;
      } else {
        const [r, g, b] = sampleBilinear(srcData, srcW, srcH, sx, sy);
        rawRgb[di] = r;
        rawRgb[di + 1] = g;
        rawRgb[di + 2] = b;
      }
    }
  }

  // Unsharp mask sharpening pass for crisp fabric weave, stitching, and leather grain
  const rgb = new Uint8Array(OUT_W * OUT_H * 3);
  const sharpAmount = 0.42;
  for (let y = 0; y < OUT_H; y++) {
    for (let x = 0; x < OUT_W; x++) {
      const ci = (y * OUT_W + x) * 3;
      if (x === 0 || x === OUT_W - 1 || y === 0 || y === OUT_H - 1) {
        rgb[ci] = Math.max(0, Math.min(255, Math.round(rawRgb[ci])));
        rgb[ci + 1] = Math.max(0, Math.min(255, Math.round(rawRgb[ci + 1])));
        rgb[ci + 2] = Math.max(0, Math.min(255, Math.round(rawRgb[ci + 2])));
        continue;
      }
      const up = ((y - 1) * OUT_W + x) * 3;
      const dn = ((y + 1) * OUT_W + x) * 3;
      const lf = (y * OUT_W + (x - 1)) * 3;
      const rt = (y * OUT_W + (x + 1)) * 3;
      for (let ch = 0; ch < 3; ch++) {
        const center = rawRgb[ci + ch];
        const avg = (rawRgb[up + ch] + rawRgb[dn + ch] + rawRgb[lf + ch] + rawRgb[rt + ch]) * 0.25;
        const val = center + (center - avg) * sharpAmount;
        rgb[ci + ch] = Math.max(0, Math.min(255, Math.round(val)));
      }
    }
  }

  // Compute directional minimum gradient so crisp garment outlines block flood-fill without stopping 1px early
  const grad = new Float32Array(OUT_W * OUT_H);
  for (let y = 1; y < OUT_H - 1; y++) {
    for (let x = 1; x < OUT_W - 1; x++) {
      const idx = y * OUT_W + x;
      const i = idx * 3;
      const lf = (idx - 1) * 3;
      const rt = (idx + 1) * 3;
      const up = (idx - OUT_W) * 3;
      const dn = (idx + OUT_W) * 3;
      const dLf = (Math.abs(rgb[i] - rgb[lf]) + Math.abs(rgb[i + 1] - rgb[lf + 1]) + Math.abs(rgb[i + 2] - rgb[lf + 2])) / 765;
      const dRt = (Math.abs(rgb[i] - rgb[rt]) + Math.abs(rgb[i + 1] - rgb[rt + 1]) + Math.abs(rgb[i + 2] - rgb[rt + 2])) / 765;
      const dUp = (Math.abs(rgb[i] - rgb[up]) + Math.abs(rgb[i + 1] - rgb[up + 1]) + Math.abs(rgb[i + 2] - rgb[up + 2])) / 765;
      const dDn = (Math.abs(rgb[i] - rgb[dn]) + Math.abs(rgb[i + 1] - rgb[dn + 1]) + Math.abs(rgb[i + 2] - rgb[dn + 2])) / 765;
      const diffs = [dLf, dRt, dUp, dDn].sort((a, b) => a - b);
      grad[idx] = diffs[1];
    }
  }

  // Flood-fill background from image border
  const isBg = new Uint8Array(OUT_W * OUT_H);
  const queue = new Int32Array(OUT_W * OUT_H);
  let head = 0,
    tail = 0;

  const isBgCandidate = (idx) => {
    const i = idx * 3;
    const r = rgb[i],
      g = rgb[i + 1],
      b = rgb[i + 2];
    const dr = r - cornerR,
      dg = g - cornerG,
      db = b - cornerB;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    if (lightProduct) {
      // Ultra-tight studio white check so bright white sneakers and silver wire temples stay 100% intact
      if (lum > 0.94 && sat < 0.035 && dist < 14 && grad[idx] < 0.015) return true;
      return false;
    }

    // Standard / dark garments: allow pure white + smooth neutral drop-shadow
    if (lum > 0.89 && sat < 0.06 && dist < 38 && grad[idx] < 0.045) return true;
    if (lum > 0.68 && sat < 0.055 && dist < 95 && grad[idx] < 0.022) return true;
    return false;
  };

  for (let x = 0; x < OUT_W; x++) {
    const topIdx = x;
    const botIdx = (OUT_H - 1) * OUT_W + x;
    if (isBgCandidate(topIdx)) {
      isBg[topIdx] = 1;
      queue[tail++] = topIdx;
    }
    if (!isBg[botIdx] && isBgCandidate(botIdx)) {
      isBg[botIdx] = 1;
      queue[tail++] = botIdx;
    }
  }
  for (let y = 1; y < OUT_H - 1; y++) {
    const leftIdx = y * OUT_W;
    const rightIdx = y * OUT_W + (OUT_W - 1);
    if (!isBg[leftIdx] && isBgCandidate(leftIdx)) {
      isBg[leftIdx] = 1;
      queue[tail++] = leftIdx;
    }
    if (!isBg[rightIdx] && isBgCandidate(rightIdx)) {
      isBg[rightIdx] = 1;
      queue[tail++] = rightIdx;
    }
  }

  while (head < tail) {
    const curr = queue[head++];
    const cx = curr % OUT_W;
    const cy = (curr - cx) / OUT_W;
    const neighbors = [
      cx > 0 ? curr - 1 : -1,
      cx < OUT_W - 1 ? curr + 1 : -1,
      cy > 0 ? curr - OUT_W : -1,
      cy < OUT_H - 1 ? curr + OUT_W : -1,
    ];
    for (const n of neighbors) {
      if (n >= 0 && !isBg[n] && isBgCandidate(n)) {
        isBg[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  // Remove enclosed studio background holes (bag handle loops, strap loops, belt loops)
  if (holes) {
    const holeVisited = new Uint8Array(OUT_W * OUT_H);
    const holeQueue = new Int32Array(OUT_W * OUT_H);
    for (let idx = 0; idx < OUT_W * OUT_H; idx++) {
      if (isBg[idx] || holeVisited[idx]) continue;
      const i = idx * 3;
      const r = rgb[i], g = rgb[i + 1], b = rgb[i + 2];
      const dist = Math.sqrt((r - cornerR) ** 2 + (g - cornerG) ** 2 + (b - cornerB) ** 2);
      const maxC = Math.max(r, g, b);
      const sat = maxC === 0 ? 0 : (maxC - Math.min(r, g, b)) / maxC;
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      if (lum > 0.87 && sat < 0.055 && dist < 40 && grad[idx] < 0.025) {
        let hHead = 0, hTail = 0;
        holeVisited[idx] = 1;
        holeQueue[hTail++] = idx;
        while (hHead < hTail) {
          const curr = holeQueue[hHead++];
          const cx = curr % OUT_W;
          const cy = (curr - cx) / OUT_W;
          const ns = [
            cx > 0 ? curr - 1 : -1,
            cx < OUT_W - 1 ? curr + 1 : -1,
            cy > 0 ? curr - OUT_W : -1,
            cy < OUT_H - 1 ? curr + OUT_W : -1,
          ];
          for (const n of ns) {
            if (n < 0 || isBg[n] || holeVisited[n]) continue;
            const ni = n * 3;
            const nr = rgb[ni], ng = rgb[ni + 1], nb = rgb[ni + 2];
            const ndist = Math.sqrt((nr - cornerR) ** 2 + (ng - cornerG) ** 2 + (nb - cornerB) ** 2);
            const nmax = Math.max(nr, ng, nb);
            const nsat = nmax === 0 ? 0 : (nmax - Math.min(nr, ng, nb)) / nmax;
            const nlum = (0.299 * nr + 0.587 * ng + 0.114 * nb) / 255;
            if ((nlum > 0.84 && nsat < 0.055 && ndist < 48) || (nlum > 0.72 && nsat < 0.05 && ndist < 85 && grad[n] < 0.02)) {
              holeVisited[n] = 1;
              holeQueue[hTail++] = n;
            }
          }
        }
        if (hTail >= 25) {
          for (let k = 0; k < hTail; k++) {
            isBg[holeQueue[k]] = 1;
          }
        }
      }
    }
  }

  // Peel neutral shadow rim bordering background on dark/medium items (including inner leg gap shadows)
  if (!lightProduct) {
    for (let pass = 0; pass < 5; pass++) {
      const toMark = [];
      for (let y = 1; y < OUT_H - 1; y++) {
        for (let x = 1; x < OUT_W - 1; x++) {
          const idx = y * OUT_W + x;
          if (isBg[idx]) continue;
          if (!isBg[idx - 1] && !isBg[idx + 1] && !isBg[idx - OUT_W] && !isBg[idx + OUT_W]) continue;
          const i = idx * 3;
          const r = rgb[i], g = rgb[i + 1], b = rgb[i + 2];
          const maxC = Math.max(r, g, b);
          const sat = maxC === 0 ? 0 : (maxC - Math.min(r, g, b)) / maxC;
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          if (lum > 0.65 && sat < 0.05) {
            toMark.push(idx);
          }
        }
      }
      if (toMark.length === 0) break;
      for (const idx of toMark) isBg[idx] = 1;
    }
  }

  // Smooth 3x3 anti-aliased alpha matte around silhouette boundary (no jagged pixels!)
  const fgAlpha = new Float32Array(OUT_W * OUT_H);
  for (let y = 0; y < OUT_H; y++) {
    for (let x = 0; x < OUT_W; x++) {
      const idx = y * OUT_W + x;
      if (isBg[idx]) {
        fgAlpha[idx] = 0;
        continue;
      }
      let bgNeighbors = 0;
      let totalN = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= OUT_H) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= OUT_W) continue;
          totalN++;
          if (isBg[ny * OUT_W + nx]) bgNeighbors++;
        }
      }
      if (bgNeighbors === 0) {
        fgAlpha[idx] = 1.0;
      } else {
        const i = idx * 3;
        const lum = (0.299 * rgb[i] + 0.587 * rgb[i + 1] + 0.114 * rgb[i + 2]) / 255;
        const maxC = Math.max(rgb[i], rgb[i + 1], rgb[i + 2]);
        const minC = Math.min(rgb[i], rgb[i + 1], rgb[i + 2]);
        const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;
        if (lum > 0.72 && sat < 0.07) {
          fgAlpha[idx] = Math.max(0.05, 1 - (bgNeighbors / totalN) * 1.15);
        } else {
          fgAlpha[idx] = Math.max(0.40, 1 - (bgNeighbors / totalN) * 0.52);
        }
      }
    }
  }

  // Softly blur fgAlpha once at boundary pixels for ultra-smooth anti-aliased edge
  const smoothAlpha = new Float32Array(fgAlpha);
  for (let y = 1; y < OUT_H - 1; y++) {
    for (let x = 1; x < OUT_W - 1; x++) {
      const idx = y * OUT_W + x;
      if (fgAlpha[idx] > 0 && fgAlpha[idx] < 1) {
        let sum = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            sum += fgAlpha[(y + dy) * OUT_W + (x + dx)];
          }
        }
        smoothAlpha[idx] = sum / 9;
      }
    }
  }

  const fgLums = [];
  for (let idx = 0; idx < OUT_W * OUT_H; idx++) {
    if (smoothAlpha[idx] > 0.65) {
      const i = idx * 3;
      const lum = (0.299 * rgb[i] + 0.587 * rgb[i + 1] + 0.114 * rgb[i + 2]) / 255;
      fgLums.push(lum);
    }
  }
  fgLums.sort((a, b) => a - b);
  const p05 = fgLums.length > 20 ? fgLums[Math.floor(fgLums.length * 0.04)] : 0.12;
  const p95 = fgLums.length > 20 ? fgLums[Math.floor(fgLums.length * 0.96)] : 0.88;

  return { rgb, alpha: smoothAlpha, p05, p95: Math.max(p05 + 0.14, p95) };
}

function renderColorVariant(prepared, colorName, isMultiTone = false) {
  const { rgb, alpha, p05, p95 } = prepared;
  const target = COLOR_TARGETS[colorName] || COLOR_TARGETS.Black;
  const [tR, tG, tB] = target.rgb;
  const tLum = (0.299 * tR + 0.587 * tG + 0.114 * tB) / 255 || 0.001;

  const rgba = Buffer.alloc(OUT_W * OUT_H * 4);
  for (let idx = 0; idx < OUT_W * OUT_H; idx++) {
    const a = alpha[idx];
    const di = idx * 4;

    if (a <= 0.005) {
      rgba[di] = 255;
      rgba[di + 1] = 255;
      rgba[di + 2] = 255;
      rgba[di + 3] = 255;
      continue;
    }

    const si = idx * 3;
    const r = rgb[si],
      g = rgb[si + 1],
      b = rgb[si + 2];

    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    let fgR, fgG, fgB;

    // Preserve shearling cream/tan soles/leather handles/brass hardware/dark accent panels on multi-tone items
    if (isMultiTone && ((sat > 0.2 && r > g) || lum > 0.78)) {
      fgR = r;
      fgG = g;
      fgB = b;
    } else {
      const norm = Math.max(0, Math.min(1, (lum - p05) / (p95 - p05)));
      const mappedLum = target.minLum + Math.pow(norm, 0.92) * (target.maxLum - target.minLum);
      const ratio = mappedLum / tLum;

      fgR = Math.max(0, Math.min(255, tR * ratio));
      fgG = Math.max(0, Math.min(255, tG * ratio));
      fgB = Math.max(0, Math.min(255, tB * ratio));
    }

    // Smooth anti-aliased composite over pure #FFFFFF studio canvas
    rgba[di] = Math.round(fgR * a + 255 * (1 - a));
    rgba[di + 1] = Math.round(fgG * a + 255 * (1 - a));
    rgba[di + 2] = Math.round(fgB * a + 255 * (1 - a));
    rgba[di + 3] = 255;
  }

  return jpeg.encode({ data: rgba, width: OUT_W, height: OUT_H }, 93).data;
}

let totalGenerated = 0;
for (const [id, spec] of Object.entries(PRODUCTS_IMAGE_SPEC)) {
  const prepared = loadPreparedBase(spec.file, spec);
  for (const colorName of spec.colors) {
    const slug = slugifyColor(colorName);
    const outPath = path.join(OUT_DIR, `${id}-${slug}.jpg`);
    const encoded = renderColorVariant(prepared, colorName, Boolean(spec.multi));
    fs.writeFileSync(outPath, encoded);
    totalGenerated++;
  }
}

console.log(`SUCCESS: Generated ${totalGenerated} HD 800x1000 crisp cutout images for ${Object.keys(PRODUCTS_IMAGE_SPEC).length} unique products!`);
