/**
 * GENERATOR TEMPLATE
 * Reference for p5.js best practices and code structure principles.
 *
 * This file demonstrates patterns and principles - NOT a copy-paste template.
 * Use these concepts to build unique algorithms that express the algorithmic philosophy.
 *
 * IMPORTANT: Embed your algorithm inline in the HTML artifact.
 * Do NOT create separate .js files.
 */

// ============================================
// SEEDED RANDOMNESS - ALWAYS USE THIS PATTERN
// ============================================

/**
 * Art Blocks Pattern for Reproducibility
 * Every generative artwork MUST be reproducible from a seed.
 */

let seed = 12345;

function initializeSeed(newSeed) {
    seed = newSeed;
    randomSeed(seed);
    noiseSeed(seed);
}

// CRITICAL: Call randomSeed() and noiseSeed() at the start of every regeneration
// Same seed must ALWAYS produce identical output


// ============================================
// PARAMETER STRUCTURE - DESIGN THOUGHTFULLY
// ============================================

/**
 * Parameters should emerge from the algorithmic philosophy.
 * Ask: "What qualities of this system should be adjustable?"
 *
 * Categories to consider:
 * - Quantities: How many elements?
 * - Scales: How big? How fast?
 * - Probabilities: How likely is each behavior?
 * - Ratios: What proportions?
 * - Thresholds: When does behavior change?
 */

const params = {
    // Always include seed
    seed: 12345,

    // Quantity parameters
    elementCount: 1000,     // How many particles/elements?

    // Scale parameters
    noiseScale: 0.005,      // How smooth is the noise?
    velocityScale: 2.0,     // How fast do things move?
    sizeRange: [2, 10],     // Min/max element sizes

    // Probability parameters
    spawnChance: 0.1,       // Probability of spawning new elements
    decayChance: 0.01,      // Probability of element death

    // Ratio parameters
    aspectRatio: 1.0,       // Width to height ratio
    densityFactor: 0.5,     // How packed are elements?

    // Threshold parameters
    interactionRadius: 50,  // Distance for element interaction
    velocityThreshold: 5,   // Speed threshold for behavior change

    // Color parameters
    palette: ['#d97706', '#1a1a1a', '#6b6b6b'],
    backgroundColor: '#faf9f7'
};


// ============================================
// PARTICLE/AGENT CLASS PATTERN
// ============================================

/**
 * For systems with many similar entities, use a class.
 * Each particle/agent maintains its own state and behavior.
 */

class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.age = 0;
        this.maxAge = random(100, 500);

        // Initialize with seeded random values
        this.size = random(params.sizeRange[0], params.sizeRange[1]);
        this.color = random(params.palette);
    }

    update() {
        // Update based on forces/fields
        const angle = noise(
            this.x * params.noiseScale,
            this.y * params.noiseScale,
            frameCount * 0.01
        ) * TWO_PI * 2;

        this.vx = cos(angle) * params.velocityScale;
        this.vy = sin(angle) * params.velocityScale;

        this.x += this.vx;
        this.y += this.vy;
        this.age++;

        // Wrap around edges
        this.wrapEdges();
    }

    wrapEdges() {
        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;
    }

    isDead() {
        return this.age > this.maxAge;
    }

    display() {
        noStroke();
        fill(this.color);
        ellipse(this.x, this.y, this.size);
    }
}


// ============================================
// VECTOR FIELD PATTERN
// ============================================

/**
 * For flow-based systems, compute a vector field.
 * Can be based on noise, mathematical functions, or both.
 */

function getFieldVector(x, y, time = 0) {
    // Noise-based field
    const noiseVal = noise(
        x * params.noiseScale,
        y * params.noiseScale,
        time * 0.01
    );
    const angle = noiseVal * TWO_PI * 2;

    return createVector(cos(angle), sin(angle));
}

function getComplexFieldVector(x, y) {
    // Mathematical field - sine waves creating interference
    const freq1 = 0.02;
    const freq2 = 0.03;

    const vx = sin(y * freq1) + cos(x * freq2);
    const vy = cos(x * freq1) + sin(y * freq2);

    const vec = createVector(vx, vy);
    vec.normalize();
    return vec;
}


// ============================================
// ACCUMULATION PATTERN
// ============================================

/**
 * For art that builds up over time, draw many iterations
 * with low opacity to create density maps.
 */

function accumulativeDrawing() {
    // Don't clear background - let trails accumulate
    // background(params.backgroundColor); // Commented out

    // Very low opacity for gradual buildup
    stroke(0, 0, 0, 5); // Alpha of 5 out of 255

    for (let p of particles) {
        const oldX = p.x;
        const oldY = p.y;

        p.update();

        // Draw line from old to new position
        line(oldX, oldY, p.x, p.y);
    }
}


// ============================================
// RECURSIVE STRUCTURE PATTERN
// ============================================

/**
 * For fractal-like or self-similar structures,
 * use recursion with decreasing scale.
 */

function drawBranch(x, y, angle, length, depth) {
    if (depth <= 0 || length < 2) return;

    // Calculate end point
    const endX = x + cos(angle) * length;
    const endY = y + sin(angle) * length;

    // Draw this branch
    strokeWeight(depth * 0.5);
    line(x, y, endX, endY);

    // Spawn child branches with variation
    const branchAngle = PI / 6 + random(-0.2, 0.2); // ~30 degrees with noise
    const lengthRatio = 0.7 + random(-0.1, 0.1);    // Golden ratio-ish

    drawBranch(endX, endY, angle - branchAngle, length * lengthRatio, depth - 1);
    drawBranch(endX, endY, angle + branchAngle, length * lengthRatio, depth - 1);
}


// ============================================
// COLOR HARMONY PATTERNS
// ============================================

/**
 * Thoughtful color selection - not random RGB.
 * Use HSB mode for more intuitive color relationships.
 */

function setupColorHarmony() {
    colorMode(HSB, 360, 100, 100, 100);
}

// Analogous colors - neighbors on color wheel
function getAnalogousColor(baseHue) {
    const offset = random(-30, 30);
    return color((baseHue + offset + 360) % 360, random(60, 90), random(70, 95));
}

// Complementary accent
function getComplementaryColor(baseHue) {
    return color((baseHue + 180) % 360, random(70, 90), random(80, 95));
}

// Color from velocity/speed
function velocityToColor(velocity, maxVelocity) {
    const speed = velocity.mag();
    const t = constrain(speed / maxVelocity, 0, 1);

    // Slow = cool/dark, Fast = warm/bright
    const hue = lerp(220, 30, t);  // Blue to orange
    const sat = lerp(40, 90, t);
    const bri = lerp(30, 95, t);

    return color(hue, sat, bri);
}


// ============================================
// PERFORMANCE OPTIMIZATION
// ============================================

/**
 * For smooth real-time animation, optimize:
 */

// Spatial partitioning for interaction detection
class SpatialGrid {
    constructor(cellSize) {
        this.cellSize = cellSize;
        this.grid = new Map();
    }

    clear() {
        this.grid.clear();
    }

    getKey(x, y) {
        const cx = floor(x / this.cellSize);
        const cy = floor(y / this.cellSize);
        return `${cx},${cy}`;
    }

    add(particle) {
        const key = this.getKey(particle.x, particle.y);
        if (!this.grid.has(key)) {
            this.grid.set(key, []);
        }
        this.grid.get(key).push(particle);
    }

    getNearby(x, y) {
        const nearby = [];
        const cx = floor(x / this.cellSize);
        const cy = floor(y / this.cellSize);

        // Check surrounding cells
        for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
                const key = `${cx + dx},${cy + dy}`;
                if (this.grid.has(key)) {
                    nearby.push(...this.grid.get(key));
                }
            }
        }
        return nearby;
    }
}


// ============================================
// SETUP AND DRAW STRUCTURE
// ============================================

let particles = [];

function setup() {
    createCanvas(800, 800);
    setupColorHarmony();
    initializeSeed(params.seed);
    initializeSystem();

    // For static art:
    // noLoop();

    // For animated art, let draw() run
}

function initializeSystem() {
    particles = [];
    for (let i = 0; i < params.elementCount; i++) {
        particles.push(new Particle(
            random(width),
            random(height)
        ));
    }
}

function draw() {
    // Your generative algorithm here

    // Example: accumulative particle system
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.update();
        p.display();

        if (p.isDead()) {
            particles.splice(i, 1);
            // Optionally spawn a new one
            particles.push(new Particle(random(width), random(height)));
        }
    }
}

function regenerate() {
    clear();
    background(params.backgroundColor);
    initializeSeed(params.seed);
    initializeSystem();

    // For static art, draw once:
    // draw();
}


// ============================================
// UTILITY FUNCTIONS
// ============================================

// Map a value to a position in an array
function mapToArray(value, min, max, arr) {
    const index = floor(map(value, min, max, 0, arr.length - 0.001));
    return arr[constrain(index, 0, arr.length - 1)];
}

// Smooth step function for easing
function smoothstep(x) {
    return x * x * (3 - 2 * x);
}

// Distance with wraparound (toroidal topology)
function toroidalDistance(x1, y1, x2, y2, w, h) {
    let dx = abs(x2 - x1);
    let dy = abs(y2 - y1);
    if (dx > w / 2) dx = w - dx;
    if (dy > h / 2) dy = h - dy;
    return sqrt(dx * dx + dy * dy);
}

// Golden ratio for pleasing proportions
const PHI = 1.618033988749895;

function goldenSubdivide(length) {
    return length / PHI;
}


// ============================================
// REMEMBER
// ============================================

/**
 * 1. ALWAYS use seeded randomness
 * 2. Parameters emerge from the philosophy
 * 3. Build unique algorithms, don't copy patterns
 * 4. Embed everything inline in the HTML artifact
 * 5. Every seed should produce unique but reproducible output
 * 6. Craftsmanship matters - tune every parameter carefully
 */
