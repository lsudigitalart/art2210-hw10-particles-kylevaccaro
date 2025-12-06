
// Fibonacci / golden-angle spiral

class Particle {
  constructor(i, cx, cy, scale, radiusExp = 0.5, maxRadius = 1000) {
    this.i = i;
    this.cx = cx;
    this.cy = cy;
    this.scale = scale || 4;
    this.radiusExp = radiusExp;
    this.maxRadius = maxRadius;

    this.goldenAngle = Math.PI * (3 - Math.sqrt(5));
    this.angle = this.i * this.goldenAngle;
    this.radius = this.scale * pow(this.i + 1, this.radiusExp);

    this.baseX = this.cx + this.radius * Math.cos(this.angle);
    this.baseY = this.cy + this.radius * Math.sin(this.angle);

    const sizeFromRadius = map(this.radius, 0, this.maxRadius, 3.0, 7.5);
    this.baseSize = constrain(sizeFromRadius * random(0.75, 1.35), 3.0, 10);
    this.hue = (this.i * 0.7) % 360;
    this.sat = random(30, 95);
    this.bri = random(40, 100);
    this.intensity = random(0.9, 2.2);
    this.alpha = map(this.radius, 0, this.maxRadius, 0.45, 0.95);

    this.noiseOffset = random(1000);
    this.glitchTimer = random(120, 1200);
    this.glitchPhase = 0;
  }

  update(t) {
    const rotSpeed = 0.0006 + (this.i % 7) * 0.00006;
    const ang = this.angle + t * rotSpeed;

    const n = noise(this.noiseOffset + t * 0.0008);
    const wobbleAmt = map(this.radius, 0, this.maxRadius, 6, 22);
    const radialWobble = map(n, 0, 1, -wobbleAmt, wobbleAmt);
    const r = max(0, this.radius + radialWobble);

    this.x = this.cx + r * Math.cos(ang);
    this.y = this.cy + r * Math.sin(ang);

    const jitterBase = (noise(this.noiseOffset + 123.4 + t * 0.001) - 0.5) * 16;
    const jitterScale = map(this.radius, 0, this.maxRadius, 0.6, 2.0);
    const jitter = jitterBase * jitterScale;
    this.x += jitter * sin(t * 0.0015 + this.i * 0.6) * this.intensity;
    this.y += jitter * cos(t * 0.0012 + this.i * 0.3) * this.intensity;

    if (random() < 0.012 * this.intensity) {
      this.x += random(-120, 120) * this.intensity;
      this.y += random(-120, 120) * this.intensity;
    }

    try {
      if (typeof globalBurst !== 'undefined' && globalBurst > 0) {
        const outward = globalBurst * (0.5 + noise(this.noiseOffset + t * 0.002));
        const nearFactor = 1 / (0.8 + this.radius * 0.01);
        this.x += cos(this.angle) * outward * 18 * nearFactor * this.intensity;
        this.y += sin(this.angle) * outward * 18 * nearFactor * this.intensity;
      }
    } catch (e) {}

    this.glitchTimer -= 1;
    if (this.glitchTimer <= 0) {
      this.glitchPhase = floor(random(3, 14) * this.intensity);
      this.glitchTimer = random(40, 600) / this.intensity;
    }
    if (this.glitchPhase > 0) this.glitchPhase -= 1;

    this.pulse = 0.6 + 0.4 * sin(t * 0.005 + this.i * 0.12);
  }

  display() {
    push();
    colorMode(HSB, 360, 100, 100, 1);
    noStroke();

    blendMode(ADD);
    fill(this.hue, this.sat, this.bri, 0.06 * this.alpha * this.intensity);
    ellipse(this.x, this.y, this.baseSize * 4.0 * this.pulse * this.intensity, this.baseSize * 4.0 * this.pulse * this.intensity);

    const renderSize = this.baseSize * (1 + 0.8 * sin(frameCount * 0.06 + this.i * 0.24)) * this.pulse * this.intensity;
    fill(this.hue, this.sat, this.bri, 0.95 * this.alpha);
    ellipse(this.x, this.y, renderSize, renderSize);

    if (this.glitchPhase > 0) {
      const g = this.glitchPhase;
      const amt = 1.2 + this.intensity * 2.0;
      fill((this.hue + 8 + g * 3) % 360, this.sat, min(100, this.bri + 10), 0.7 * this.alpha);
      ellipse(this.x + g * amt, this.y - g * amt * 0.4, renderSize * 0.95, renderSize * 0.95);
      fill((this.hue + 120 + g * 4) % 360, this.sat, min(100, this.bri + 20), 0.55 * this.alpha);
      ellipse(this.x - g * amt * 1.6, this.y + g * amt * 0.6, renderSize * 0.9, renderSize * 0.9);
      fill((this.hue + 220 + g * 5) % 360, this.sat, min(100, this.bri + 30), 0.4 * this.alpha);
      ellipse(this.x + g * amt * 0.4, this.y + g * amt * 1.2, renderSize * 1.05, renderSize * 1.05);
    }

    pop();
  }

  getRelative() {
    return { rx: this.x - this.cx, ry: this.y - this.cy };
  }

  displayAt(x, y, opts = {}) {
    const hueShift = opts.hueShift || 0;
    const alphaMul = typeof opts.alphaMul === 'number' ? opts.alphaMul : 1;

    push();
    colorMode(HSB, 360, 100, 100, 1);
    noStroke();

    blendMode(ADD);
    fill((this.hue + hueShift) % 360, this.sat, this.bri, 0.06 * this.alpha * this.intensity * alphaMul);
    ellipse(x, y, this.baseSize * 4.0 * this.pulse * this.intensity, this.baseSize * 4.0 * this.pulse * this.intensity);

    const renderSize = this.baseSize * (1 + 0.8 * sin(frameCount * 0.06 + this.i * 0.24)) * this.pulse * this.intensity;
    fill((this.hue + hueShift) % 360, this.sat, this.bri, 0.95 * this.alpha * alphaMul);
    ellipse(x, y, renderSize, renderSize);

    if (this.glitchPhase > 0) {
      const g = this.glitchPhase;
      const amt = 1.2 + this.intensity * 2.0;
      fill((this.hue + 8 + g * 3 + hueShift) % 360, this.sat, min(100, this.bri + 10), 0.7 * this.alpha * alphaMul);
      ellipse(x + g * amt, y - g * amt * 0.4, renderSize * 0.95, renderSize * 0.95);
      fill((this.hue + 120 + g * 4 + hueShift) % 360, this.sat, min(100, this.bri + 20), 0.55 * this.alpha * alphaMul);
      ellipse(x - g * amt * 1.6, y + g * amt * 0.6, renderSize * 0.9, renderSize * 0.9);
      fill((this.hue + 220 + g * 5 + hueShift) % 360, this.sat, min(100, this.bri + 30), 0.4 * this.alpha * alphaMul);
      ellipse(x + g * amt * 0.4, y + g * amt * 1.2, renderSize * 1.05, renderSize * 1.05);
    }

    pop();
  }
}

try { module && (module.exports = Particle); } catch (e) {}
