import mermaid from 'mermaid';
import { SAMPLES } from './samples.js';
import {
  SavePNGDialog,
  SavePNGToDownloads,
  SaveSVGDialog,
  ReadDiagramFile,
  SaveDiagramFile,
  OpenInFileManager
} from '../wailsjs/go/main/App.js';

// DOM Elements
const codeInput = document.getElementById('code-input');
const lineNumbers = document.getElementById('line-numbers');
const statusDot = document.getElementById('status-dot');
const statusText = document.getElementById('status-text');
const errorBox = document.getElementById('error-box');
const mermaidOutput = document.getElementById('mermaid-output');
const canvasContainer = document.getElementById('canvas-container');
const canvasStage = document.getElementById('canvas-stage');
const sampleSelect = document.getElementById('sample-select');
const exportScaleSelect = document.getElementById('export-scale');
const bgColorSelect = document.getElementById('bg-color');
const mermaidThemeSelect = document.getElementById('mermaid-theme');
const paddingSelect = document.getElementById('canvas-padding');
const filenameInput = document.getElementById('filename-input');
const zoomLabel = document.getElementById('zoom-label');

const btnZoomIn = document.getElementById('btn-zoom-in');
const btnZoomOut = document.getElementById('btn-zoom-out');
const btnZoomReset = document.getElementById('btn-zoom-reset');
const btnZoomFit = document.getElementById('btn-zoom-fit');

const btnOpenFile = document.getElementById('btn-open-file');
const btnSaveFile = document.getElementById('btn-save-file');
const btnCopyPng = document.getElementById('btn-copy-png');
const btnQuickSave = document.getElementById('btn-quick-save');
const btnExportPng = document.getElementById('btn-export-png');
const btnExportSvg = document.getElementById('btn-export-svg');

const toast = document.getElementById('toast');
const toastTitle = document.getElementById('toast-title');
const toastMsg = document.getElementById('toast-msg');
const toastActionBtn = document.getElementById('toast-action-btn');

// State
let scale = 1.0;
let panX = 0;
let panY = 0;
let isPanning = false;
let startX = 0;
let startY = 0;
let renderDebounceTimer = null;
let lastSavedFilePath = '';
let currentRenderId = 0;

// Initialize Mermaid
function initMermaid(theme = 'dark') {
  mermaid.initialize({
    startOnLoad: false,
    theme: theme,
    securityLevel: 'loose',
    er: {
      useMaxWidth: false
    },
    flowchart: {
      useMaxWidth: false
    }
  });
}

// Populate Sample Dropdown
function setupSampleDropdown() {
  sampleSelect.innerHTML = '';
  Object.keys(SAMPLES).forEach((key) => {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = SAMPLES[key].name;
    sampleSelect.appendChild(opt);
  });

  sampleSelect.addEventListener('change', () => {
    const selected = SAMPLES[sampleSelect.value];
    if (selected) {
      codeInput.value = selected.code.trim();
      filenameInput.value = selected.filename;
      updateLineNumbers();
      renderDiagram();
      setTimeout(fitToScreen, 100);
    }
  });
}

// Update Line Numbers gutter
function updateLineNumbers() {
  const lines = codeInput.value.split('\n').length;
  let numbers = '';
  for (let i = 1; i <= lines; i++) {
    numbers += i + '\n';
  }
  lineNumbers.textContent = numbers;
}

// Sync Editor Scrolling
codeInput.addEventListener('scroll', () => {
  lineNumbers.scrollTop = codeInput.scrollTop;
});

// Handle Tab key in editor
codeInput.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    e.preventDefault();
    const start = codeInput.selectionStart;
    const end = codeInput.selectionEnd;

    codeInput.value =
      codeInput.value.substring(0, start) +
      '  ' +
      codeInput.value.substring(end);
    codeInput.selectionStart = codeInput.selectionEnd = start + 2;
    updateLineNumbers();
    triggerDebouncedRender();
  }
});

// Debounced input change
codeInput.addEventListener('input', () => {
  updateLineNumbers();
  triggerDebouncedRender();
});

function triggerDebouncedRender() {
  clearTimeout(renderDebounceTimer);
  renderDebounceTimer = setTimeout(renderDiagram, 300);
}

// Render Diagram with Mermaid
async function renderDiagram() {
  const code = codeInput.value.trim();
  if (!code) {
    mermaidOutput.innerHTML = '';
    setStatus('Ready', false);
    hideError();
    return;
  }

  const renderId = ++currentRenderId;
  const uniqueId = 'mermaid_svg_' + renderId;

  try {
    // Validate first
    await mermaid.parse(code);

    // Render SVG
    const { svg } = await mermaid.render(uniqueId, code);

    if (renderId !== currentRenderId) return;

    mermaidOutput.innerHTML = svg;
    hideError();
    setStatus('Valid ERD', false);
    applyContainerBackground();
  } catch (err) {
    if (renderId !== currentRenderId) return;
    showError(err.message || String(err));
    setStatus('Syntax Error', true);
  }
}

function setStatus(text, isError) {
  statusText.textContent = text;
  if (isError) {
    statusDot.classList.add('error');
  } else {
    statusDot.classList.remove('error');
  }
}

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.add('show');
}

function hideError() {
  errorBox.classList.remove('show');
}

function applyContainerBackground() {
  const bg = bgColorSelect.value;
  if (bg === 'transparent') {
    mermaidOutput.style.backgroundColor = 'rgba(15, 23, 42, 0.4)';
    mermaidOutput.style.border = '1px dashed rgba(255, 255, 255, 0.2)';
  } else {
    mermaidOutput.style.backgroundColor = bg;
    mermaidOutput.style.border = '1px solid var(--border-color)';
  }
}

// Pan & Zoom Logic
function updateTransform() {
  canvasStage.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
  zoomLabel.textContent = `${Math.round(scale * 100)}%`;
}

function fitToScreen() {
  const svg = mermaidOutput.querySelector('svg');
  if (!svg) return;

  const rect = svg.getBoundingClientRect();
  const containerRect = canvasContainer.getBoundingClientRect();

  if (rect.width === 0 || rect.height === 0) return;

  const padding = 80;
  const availWidth = containerRect.width - padding;
  const availHeight = containerRect.height - padding;

  const scaleX = availWidth / (rect.width / scale);
  const scaleY = availHeight / (rect.height / scale);

  scale = Math.min(Math.max(Math.min(scaleX, scaleY), 0.2), 2.0);

  // Center stage
  const svgW = (rect.width / (scale || 1)) * scale;
  const svgH = (rect.height / (scale || 1)) * scale;

  panX = Math.round((containerRect.width - svgW) / 2);
  panY = Math.round((containerRect.height - svgH) / 2);

  updateTransform();
}

canvasContainer.addEventListener('mousedown', (e) => {
  if (e.target.closest('#error-box')) return;
  isPanning = true;
  startX = e.clientX - panX;
  startY = e.clientY - panY;
});

window.addEventListener('mousemove', (e) => {
  if (!isPanning) return;
  panX = e.clientX - startX;
  panY = e.clientY - startY;
  updateTransform();
});

window.addEventListener('mouseup', () => {
  isPanning = false;
});

canvasContainer.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
    const newScale = Math.min(Math.max(scale * zoomFactor, 0.1), 5.0);

    const rect = canvasContainer.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    panX = mouseX - (mouseX - panX) * (newScale / scale);
    panY = mouseY - (mouseY - panY) * (newScale / scale);
    scale = newScale;

    updateTransform();
  },
  { passive: false }
);

btnZoomIn.addEventListener('click', () => {
  scale = Math.min(scale * 1.2, 5.0);
  updateTransform();
});

btnZoomOut.addEventListener('click', () => {
  scale = Math.max(scale / 1.2, 0.1);
  updateTransform();
});

btnZoomReset.addEventListener('click', () => {
  scale = 1.0;
  panX = 0;
  panY = 0;
  updateTransform();
});

btnZoomFit.addEventListener('click', fitToScreen);

// PNG Generation from SVG
async function generatePngDataUrl() {
  const svgEl = mermaidOutput.querySelector('svg');
  if (!svgEl) {
    throw new Error('No diagram rendered to export.');
  }

  const exportScale = parseFloat(exportScaleSelect.value) || 2;
  const bgColor = bgColorSelect.value;
  const padding = parseInt(paddingSelect.value, 10) || 40;

  // Clone SVG
  const clone = svgEl.cloneNode(true);

  // Measure SVG bounds
  const bbox = svgEl.getBBox();
  let width = Math.ceil(bbox.width) || 800;
  let height = Math.ceil(bbox.height) || 600;

  const totalWidth = width + padding * 2;
  const totalHeight = height + padding * 2;

  clone.setAttribute('viewBox', `${bbox.x} ${bbox.y} ${bbox.width} ${bbox.height}`);
  clone.setAttribute('width', width);
  clone.setAttribute('height', height);
  clone.style.width = width + 'px';
  clone.style.height = height + 'px';
  clone.style.maxWidth = 'none';

  // Create standalone SVG wrapper
  const outerSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  outerSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  outerSvg.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  outerSvg.setAttribute('width', totalWidth);
  outerSvg.setAttribute('height', totalHeight);
  outerSvg.setAttribute('viewBox', `0 0 ${totalWidth} ${totalHeight}`);

  if (bgColor && bgColor !== 'transparent') {
    const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bgRect.setAttribute('x', '0');
    bgRect.setAttribute('y', '0');
    bgRect.setAttribute('width', '100%');
    bgRect.setAttribute('height', '100%');
    bgRect.setAttribute('fill', bgColor);
    outerSvg.appendChild(bgRect);
  }

  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('transform', `translate(${padding}, ${padding})`);
  g.appendChild(clone);
  outerSvg.appendChild(g);

  const serializer = new XMLSerializer();
  let svgString = serializer.serializeToString(outerSvg);

  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(totalWidth * exportScale);
        canvas.height = Math.round(totalHeight * exportScale);
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.scale(exportScale, exportScale);
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(blobUrl);
        resolve(canvas.toDataURL('image/png'));
      } catch (err) {
        URL.revokeObjectURL(blobUrl);
        reject(err);
      }
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(blobUrl);
      reject(new Error('Failed to rasterize SVG into Canvas: ' + err));
    };
    img.src = blobUrl;
  });
}

// Toast notification helper
function showToast(title, msg, filePath = '') {
  toastTitle.textContent = title;
  toastMsg.textContent = msg;
  lastSavedFilePath = filePath;
  if (filePath) {
    toastActionBtn.style.display = 'block';
  } else {
    toastActionBtn.style.display = 'none';
  }
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 5000);
}

toastActionBtn.addEventListener('click', async () => {
  if (lastSavedFilePath) {
    await OpenInFileManager(lastSavedFilePath);
  }
});

// Export Action Handlers
btnQuickSave.addEventListener('click', async () => {
  try {
    const dataUrl = await generatePngDataUrl();
    const filename = (filenameInput.value.trim() || 'EzERD_diagram') + '.png';
    const savedPath = await SavePNGToDownloads(dataUrl, filename);
    showToast('Saved to Downloads', savedPath, savedPath);
  } catch (err) {
    alert('Export Error: ' + err.message);
  }
});

btnExportPng.addEventListener('click', async () => {
  try {
    const dataUrl = await generatePngDataUrl();
    const defaultFilename = (filenameInput.value.trim() || 'EzERD_diagram') + '.png';
    const savedPath = await SavePNGDialog(dataUrl, defaultFilename);
    if (savedPath) {
      showToast('PNG Exported', savedPath, savedPath);
    }
  } catch (err) {
    alert('Export Error: ' + err.message);
  }
});

btnCopyPng.addEventListener('click', async () => {
  try {
    const dataUrl = await generatePngDataUrl();
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': blob })
    ]);
    showToast('Copied to Clipboard', 'High-res PNG is in your clipboard!');
  } catch (err) {
    alert('Clipboard copy error: ' + err.message);
  }
});

btnExportSvg.addEventListener('click', async () => {
  try {
    const svgEl = mermaidOutput.querySelector('svg');
    if (!svgEl) throw new Error('No diagram rendered.');
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgEl);
    const defaultFilename = (filenameInput.value.trim() || 'EzERD_diagram') + '.svg';
    const savedPath = await SaveSVGDialog(svgString, defaultFilename);
    if (savedPath) {
      showToast('SVG Exported', savedPath, savedPath);
    }
  } catch (err) {
    alert('SVG Export Error: ' + err.message);
  }
});

btnOpenFile.addEventListener('click', async () => {
  try {
    const content = await ReadDiagramFile();
    if (content) {
      codeInput.value = content;
      updateLineNumbers();
      renderDiagram();
      setTimeout(fitToScreen, 100);
    }
  } catch (err) {
    alert('Failed to read file: ' + err.message);
  }
});

btnSaveFile.addEventListener('click', async () => {
  try {
    const content = codeInput.value;
    const defaultFilename = (filenameInput.value.trim() || 'diagram') + '.mmd';
    const savedPath = await SaveDiagramFile(content, defaultFilename);
    if (savedPath) {
      showToast('Code Saved', savedPath, savedPath);
    }
  } catch (err) {
    alert('Failed to save file: ' + err.message);
  }
});

// Settings Changes
bgColorSelect.addEventListener('change', () => {
  applyContainerBackground();
});

mermaidThemeSelect.addEventListener('change', () => {
  initMermaid(mermaidThemeSelect.value);
  renderDiagram();
});

// App Initialization
window.addEventListener('DOMContentLoaded', () => {
  initMermaid('dark');
  setupSampleDropdown();

  // Load Bracelet sample by default
  const defaultSample = SAMPLES.bracelet;
  codeInput.value = defaultSample.code.trim();
  filenameInput.value = defaultSample.filename;
  updateLineNumbers();
  renderDiagram();

  setTimeout(fitToScreen, 300);
});
