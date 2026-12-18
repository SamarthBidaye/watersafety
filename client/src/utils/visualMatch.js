const GRID_SIZE = 8;
const HIST_BINS = 8;
const MATCH_THRESHOLD = 0.72;

function computeSignatureFromSource(element, sourceWidth, sourceHeight) {
  if (!sourceWidth || !sourceHeight) {
    return null;
  }
  const canvas = document.createElement("canvas");
  canvas.width = GRID_SIZE;
  canvas.height = GRID_SIZE;
  const ctx = canvas.getContext("2d");

  // Center-crop to a square so camera and photo aspect ratios align.
  const side = Math.min(sourceWidth, sourceHeight);
  const startX = (sourceWidth - side) / 2;
  const startY = (sourceHeight - side) / 2;
  ctx.drawImage(element, startX, startY, side, side, 0, 0, GRID_SIZE, GRID_SIZE);

  const pixels = ctx.getImageData(0, 0, GRID_SIZE, GRID_SIZE).data;
  const spatial = [];
  const hist = new Array(HIST_BINS * 3).fill(0);
  const pixelCount = GRID_SIZE * GRID_SIZE;
  let sum = 0;

  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i] / 255;
    const g = pixels[i + 1] / 255;
    const b = pixels[i + 2] / 255;
    spatial.push(r, g, b);
    sum += r + g + b;

    const rBin = Math.min(HIST_BINS - 1, Math.floor((pixels[i] / 256) * HIST_BINS));
    const gBin = Math.min(HIST_BINS - 1, Math.floor((pixels[i + 1] / 256) * HIST_BINS));
    const bBin = Math.min(HIST_BINS - 1, Math.floor((pixels[i + 2] / 256) * HIST_BINS));
    hist[rBin] += 1 / pixelCount;
    hist[HIST_BINS + gBin] += 1 / pixelCount;
    hist[HIST_BINS * 2 + bBin] += 1 / pixelCount;
  }

  // Mean-center spatial values so lighting differences matter less, then append color histogram.
  const mean = sum / spatial.length;
  const combined = [];
  for (let i = 0; i < spatial.length; i++) {
    combined.push(Number((spatial[i] - mean).toFixed(4)));
  }
  for (let i = 0; i < hist.length; i++) {
    combined.push(Number(hist[i].toFixed(4)));
  }
  return combined;
}

export function extractSignatureFromVideo(videoElement) {
  if (!videoElement || videoElement.readyState < 2) {
    return null;
  }
  return computeSignatureFromSource(
    videoElement,
    videoElement.videoWidth,
    videoElement.videoHeight
  );
}

export function extractSignatureFromFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const signature = computeSignatureFromSource(img, img.naturalWidth, img.naturalHeight);
      URL.revokeObjectURL(url);
      resolve(signature);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read image"));
    };
    img.src = url;
  });
}

function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) {
    return 0;
  }
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    magA += vecA[i] * vecA[i];
    magB += vecB[i] * vecB[i];
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  if (denom === 0) {
    return 0;
  }
  return dot / denom;
}

export function findBestVisualMatch(videoElement, nearbyItems) {
  const frameSig = extractSignatureFromVideo(videoElement);
  if (!frameSig) {
    return null;
  }
  let bestSource = null;
  let bestScore = 0;
  for (let i = 0; i < nearbyItems.length; i++) {
    const source = nearbyItems[i].source;
    const savedList = source.visualSignatures;
    if (!Array.isArray(savedList) || savedList.length === 0) {
      continue;
    }
    for (let j = 0; j < savedList.length; j++) {
      const score = cosineSimilarity(frameSig, savedList[j]);
      if (score > bestScore) {
        bestScore = score;
        bestSource = source;
      }
    }
  }
  if (bestSource && bestScore >= MATCH_THRESHOLD) {
    return { source: bestSource, score: bestScore };
  }
  return null;
}
