let particles;
let previewGraphics;
let lastM, lastN, lastPreviewThickness;
let pane;

// Parameters controlled by Tweakpane
const params = {
  m: 4,
  n: 5,
  vibration: 0.070,
  particles: 1400,
  previewThickness: 1
};

// chladni frequency params
let a = 1, b = 1;
// vibration strength params
let minWalk = 0.002;

const settings = {
  nParticles: 10000,
  canvasSize: [600, 600],
  previewSize: 75,
  drawHeatmap: false
}

const pi = 3.1415926535;

// chladni 2D closed-form solution - returns between -1 and 1
const chladni = (x, y, a, b, m, n) =>
  a * sin(pi * n * x) * sin(pi * m * y)
  + b * sin(pi * m * x) * sin(pi * n * y);


/* Initialization */

const DOMinit = () => {
  let canvas = createCanvas(...settings.canvasSize);
  canvas.parent('sketch-container');

  // Create preview canvas
  previewGraphics = createGraphics(settings.previewSize, settings.previewSize);
  const previewCanvas = previewGraphics.canvas;
  previewCanvas.style.display = 'block';
  document.getElementById('preview-container').appendChild(previewCanvas);

  // Setup Tweakpane
  setupTweakpane();
}

const setupTweakpane = () => {
  pane = new Tweakpane.Pane({
    title: 'Chladni Patterns'
  });

  // Frequency folder
  const freqFolder = pane.addFolder({ title: 'Frequency' });
  freqFolder.addInput(params, 'm', { min: 1, max: 10, step: 1 });
  freqFolder.addInput(params, 'n', { min: 1, max: 10, step: 1 });

  // Simulation folder
  const simFolder = pane.addFolder({ title: 'Simulation' });
  simFolder.addInput(params, 'vibration', { min: 0.01, max: 0.1, step: 0.001 });
  simFolder.addInput(params, 'particles', { min: 1000, max: 10000, step: 100 });

  // Preview folder
  const previewFolder = pane.addFolder({ title: 'Preview' });
  previewFolder.addInput(params, 'previewThickness', { min: 0.5, max: 3, step: 0.25, label: 'thickness' });
}

const setupParticles = () => {
  particles = [];
  for (let i = 0; i < settings.nParticles; i++) {
    particles[i] = new Particle();
  }
}


/* Particle dynamics */

class Particle {
  constructor() {
    this.x = random(0, 1);
    this.y = random(0, 1);
    this.stochasticAmplitude;
    this.updateOffsets();
  }

  move() {
    let eq = chladni(this.x, this.y, a, b, params.m, params.n);
    this.stochasticAmplitude = params.vibration * abs(eq);

    if (this.stochasticAmplitude <= minWalk) this.stochasticAmplitude = minWalk;

    this.x += random(-this.stochasticAmplitude, this.stochasticAmplitude);
    this.y += random(-this.stochasticAmplitude, this.stochasticAmplitude);

    this.updateOffsets();
  }

  updateOffsets() {
    if (this.x <= 0) this.x = 0;
    if (this.x >= 1) this.x = 1;
    if (this.y <= 0) this.y = 0;
    if (this.y >= 1) this.y = 1;

    this.xOff = width * this.x;
    this.yOff = height * this.y;
  }

  show() {
    point(this.xOff, this.yOff)
  }
}

const moveParticles = () => {
  let movingParticles = particles.slice(0, params.particles);

  for (let particle of movingParticles) {
    particle.move();
    particle.show();
  }
}

const drawHeatmap = () => {
  if (settings.drawHeatmap) {
    let res = 3;
    for (let i = 0; i <= width; i += res) {
      for (let j = 0; j <= height; j += res) {
        let eq = chladni(i / width, j / height, a, b, params.m, params.n);
        noStroke();
        fill((eq + 1) * 127.5);
        square(i, j, res);
      }
    }
  }
}

/* Preview - draws nodal lines using marching squares */
const drawPreview = () => {
  const pg = previewGraphics;
  const size = settings.previewSize;
  const padding = 5;
  const drawSize = size - padding * 2;
  const res = 1;

  pg.clear();
  pg.stroke(255);
  pg.strokeWeight(params.previewThickness);
  pg.noFill();

  // Draw border
  pg.rect(padding, padding, drawSize, drawSize);

  // Interpolation helper
  const interp = (v1, v2) => {
    if (v1 === v2) return 0.5;
    return v1 / (v1 - v2);
  };

  // Marching squares to find zero crossings
  for (let i = 0; i < drawSize; i += res) {
    for (let j = 0; j < drawSize; j += res) {
      const x0 = i / drawSize;
      const y0 = j / drawSize;
      const x1 = (i + res) / drawSize;
      const y1 = (j + res) / drawSize;

      const v00 = chladni(x0, y0, a, b, params.m, params.n);
      const v10 = chladni(x1, y0, a, b, params.m, params.n);
      const v01 = chladni(x0, y1, a, b, params.m, params.n);
      const v11 = chladni(x1, y1, a, b, params.m, params.n);

      let caseIndex = 0;
      if (v00 > 0) caseIndex |= 1;
      if (v10 > 0) caseIndex |= 2;
      if (v11 > 0) caseIndex |= 4;
      if (v01 > 0) caseIndex |= 8;

      const top = interp(v00, v10);
      const bottom = interp(v01, v11);
      const left = interp(v00, v01);
      const right = interp(v10, v11);

      const drawLine = (lx1, ly1, lx2, ly2) => {
        pg.line(
          padding + i + lx1 * res,
          padding + j + ly1 * res,
          padding + i + lx2 * res,
          padding + j + ly2 * res
        );
      };

      const xc = (x0 + x1) / 2;
      const yc = (y0 + y1) / 2;
      const vc = chladni(xc, yc, a, b, params.m, params.n);

      switch (caseIndex) {
        case 0: case 15:
          break;
        case 1: case 14:
          drawLine(0, left, top, 0);
          break;
        case 2: case 13:
          drawLine(top, 0, 1, right);
          break;
        case 3: case 12:
          drawLine(0, left, 1, right);
          break;
        case 4: case 11:
          drawLine(1, right, bottom, 1);
          break;
        case 5:
          if (vc > 0) {
            drawLine(0, left, bottom, 1);
            drawLine(top, 0, 1, right);
          } else {
            drawLine(0, left, top, 0);
            drawLine(1, right, bottom, 1);
          }
          break;
        case 6: case 9:
          drawLine(top, 0, bottom, 1);
          break;
        case 7: case 8:
          drawLine(0, left, bottom, 1);
          break;
        case 10:
          if (vc > 0) {
            drawLine(0, left, top, 0);
            drawLine(1, right, bottom, 1);
          } else {
            drawLine(0, left, bottom, 1);
            drawLine(top, 0, 1, right);
          }
          break;
      }
    }
  }
}

const wipeScreen = () => {
  clear();
  stroke(255);
}


/* Timing */

function setup() {
  DOMinit();
  setupParticles();
  drawPreview();
  lastM = params.m;
  lastN = params.n;
  lastPreviewThickness = params.previewThickness;
}

function draw() {
  wipeScreen();

  // Redraw preview when relevant params change
  if (params.m !== lastM || params.n !== lastN ||
      params.previewThickness !== lastPreviewThickness) {
    drawPreview();
    lastM = params.m;
    lastN = params.n;
    lastPreviewThickness = params.previewThickness;
  }

  drawHeatmap();
  moveParticles();
}
