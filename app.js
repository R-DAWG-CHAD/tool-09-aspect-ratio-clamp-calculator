document.addEventListener('DOMContentLoaded', () => {
  // Clamp Inputs
  const minFontSizeInput = document.getElementById('minFontSize');
  const maxFontSizeInput = document.getElementById('maxFontSize');
  const minViewportInput = document.getElementById('minViewport');
  const maxViewportInput = document.getElementById('maxViewport');
  const rootFontSizeInput = document.getElementById('rootFontSize');
  const clampOutput = document.getElementById('clampOutput');
  const btnCopyClamp = document.getElementById('btnCopyClamp');

  // Aspect Ratio & PPI Inputs
  const ratioPresetSelect = document.getElementById('ratioPreset');
  const knownDimensionSelect = document.getElementById('knownDimension');
  const inputWidth = document.getElementById('inputWidth');
  const inputHeight = document.getElementById('inputHeight');
  const screenDiagonalInput = document.getElementById('screenDiagonal');
  const ppiDisplay = document.getElementById('ppiDisplay');

  // Preview elements
  const fluidPreviewHeading = document.getElementById('fluidPreviewHeading');
  const currentComputedFontSize = document.getElementById('currentComputedFontSize');

  function calculateClamp() {
    const minSize = parseFloat(minFontSizeInput.value) || 16;
    const maxSize = parseFloat(maxFontSizeInput.value) || 32;
    const minVw = parseFloat(minViewportInput.value) || 375;
    const maxVw = parseFloat(maxViewportInput.value) || 1440;
    const rootSize = parseFloat(rootFontSizeInput.value) || 16;

    if (minVw >= maxVw || minSize >= maxSize) {
      clampOutput.value = '/* Max values must be greater than Min values */';
      return;
    }

    // Mathematical formula for fluid slope
    const valRem = (minSize / rootSize).toFixed(4);
    const maxRem = (maxSize / rootSize).toFixed(4);

    const slope = (maxSize - minSize) / (maxVw - minVw);
    const yIntersection = -minVw * slope + minSize;
    const yIntersectionRem = (yIntersection / rootSize).toFixed(4);
    const slopeVw = (slope * 100).toFixed(4);

    const clampCSS = `clamp(${valRem}rem, ${yIntersectionRem}rem + ${slopeVw}vw, ${maxRem}rem)`;
    clampOutput.value = `font-size: ${clampCSS};`;

    // Update live preview heading style
    fluidPreviewHeading.style.fontSize = clampCSS;
    updateComputedFontSize();
  }

  function updateComputedFontSize() {
    setTimeout(() => {
      const computed = window.getComputedStyle(fluidPreviewHeading).fontSize;
      currentComputedFontSize.textContent = `Current Computed Font Size: ${computed}`;
    }, 50);
  }

  function calculateAspectRatio(changedField) {
    const preset = ratioPresetSelect.value;
    const [wRatio, hRatio] = preset.split(':').map(Number);

    let w = parseFloat(inputWidth.value) || 0;
    let h = parseFloat(inputHeight.value) || 0;

    if (changedField === 'width') {
      h = Math.round(w * (hRatio / wRatio));
      inputHeight.value = h;
    } else if (changedField === 'height') {
      w = Math.round(h * (wRatio / hRatio));
      inputWidth.value = w;
    } else {
      // Default solve height from width
      h = Math.round(w * (hRatio / wRatio));
      inputHeight.value = h;
    }

    calculatePPI(w, h);
  }

  function calculatePPI(w, h) {
    const diagonal = parseFloat(screenDiagonalInput.value) || 0;
    if (diagonal <= 0 || w <= 0 || h <= 0) {
      ppiDisplay.textContent = 'N/A';
      return;
    }

    // PPI = sqrt(w^2 + h^2) / diagonal
    const ppi = Math.sqrt((w * w) + (h * h)) / diagonal;
    ppiDisplay.textContent = `${ppi.toFixed(2)} PPI`;
  }

  btnCopyClamp.addEventListener('click', () => {
    navigator.clipboard.writeText(clampOutput.value).then(() => {
      btnCopyClamp.textContent = '✓ Copied!';
      setTimeout(() => btnCopyClamp.textContent = '📋 Copy CSS', 2000);
    });
  });

  ratioPresetSelect.addEventListener('change', () => calculateAspectRatio('width'));
  inputWidth.addEventListener('input', () => calculateAspectRatio('width'));
  inputHeight.addEventListener('input', () => calculateAspectRatio('height'));
  screenDiagonalInput.addEventListener('input', () => {
    const w = parseFloat(inputWidth.value) || 0;
    const h = parseFloat(inputHeight.value) || 0;
    calculatePPI(w, h);
  });

  window.addEventListener('resize', updateComputedFontSize);

  const clampInputs = [minFontSizeInput, maxFontSizeInput, minViewportInput, maxViewportInput, rootFontSizeInput];
  clampInputs.forEach(el => {
    el.addEventListener('input', calculateClamp);
    el.addEventListener('change', calculateClamp);
  });

  // Initial runs
  calculateClamp();
  calculateAspectRatio('width');
});

// Global Toast Notification Helper
window.showToast = function(message) {
  let toast = document.getElementById('globalToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'globalToast';
    toast.style.cssText = 'position:fixed;bottom:24px;right:24px;background:rgba(16,185,129,0.95);color:#000;padding:12px 20px;border-radius:10px;font-weight:700;box-shadow:0 10px 30px rgba(0,0,0,0.5);z-index:9999;transition:all 0.3s ease;transform:translateY(100px);opacity:0;backdrop-filter:blur(10px);';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.style.transform = 'translateY(0)';
  toast.style.opacity = '1';
  setTimeout(() => {
    toast.style.transform = 'translateY(100px)';
    toast.style.opacity = '0';
  }, 3000);
};
