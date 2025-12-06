

let particles = [];
const NUM_PARTICLES = 620; // tame density a bit
let globalGlitch = 0; // canvas shake
let globalBurst = 0; 
const RADIUS_EXP = 0.5; 

function initParticles(cx, cy, scale) {
	particles = [];
	// estimate maxRadius for alpha/size mapping inside Particle
	const maxRadius = scale * pow(NUM_PARTICLES + 1, RADIUS_EXP);
	for (let i = 0; i < NUM_PARTICLES; i++) {
		particles.push(new Particle(i, cx, cy, scale, RADIUS_EXP, maxRadius));
	}
}

function setup() {
	
	const size = min(windowWidth, windowHeight, 900);
	createCanvas(size, size);
	pixelDensity(1);

	colorMode(HSB, 360, 100, 100, 1);
	noStroke();

	
	background(4, 4, 6);

	
	const cx = width / 2;
	const cy = height / 2;
	const maxRadius = min(width, height) * 0.48; // leave a small margin
	const scale = (maxRadius / sqrt(NUM_PARTICLES)) * 0.98;

	initParticles(cx, cy, scale);

	}

function draw() {
		// translucent overlay 
			push();
			blendMode(BLEND);
			// very low overlay alpha 
			fill(0, 0, 0, 0.02);
			rect(0, 0, width, height);
			pop();

	// time value
	const t = millis();

					
					const SYMMETRY = 5; 
			const COUNTER_HUE_SHIFT = 160; 
			const COUNTER_ALPHA = 0.55;

			// apply brief canvas shake when glitching
			if (globalGlitch > 0) {
				translate(random(-globalGlitch, globalGlitch), random(-globalGlitch, globalGlitch));
				globalGlitch = max(0, globalGlitch - 0.8);
			}

			// center for relative positions
			const cx = width / 2;
			const cy = height / 2;

			for (let p of particles) {
				p.update(t);
				const rel = p.getRelative();

				// draw symmetric copies
				for (let k = 0; k < SYMMETRY; k++) {
					push();
					translate(cx, cy);
					rotate((k * TWO_PI) / SYMMETRY);
					// primary copy
					p.displayAt(rel.rx, rel.ry);

					
					push();
					rotate(0.18);
					scale(-1, 1);
					p.displayAt(rel.rx, rel.ry, { hueShift: COUNTER_HUE_SHIFT, alphaMul: COUNTER_ALPHA });
					pop();

					pop();
				}
			}

		// occasional global glitch bursts to amplify chaos
			if (frameCount % 120 === 0) {
				// more frequent chance to explode
				if (random() < 0.85) {
					globalGlitch = random(6, 28);
					
					globalBurst = random(1.2, 6.5);
					// quick bright flash
					push();
					blendMode(ADD);
					fill(0, 0, 100, 0.06);
					rect(0, 0, width, height);
					pop();
				}
			}

			
			if (globalBurst > 0) {
				globalBurst = max(0, globalBurst - 0.06);
			}
}

function windowResized() {
	const size = min(windowWidth, windowHeight, 900);
	resizeCanvas(size, size);
	
	const cx = width / 2;
	const cy = height / 2;
	const maxRadius = min(width, height) * 0.48;
	const scale = (maxRadius / sqrt(NUM_PARTICLES)) * 0.98;
	initParticles(cx, cy, scale);
}

