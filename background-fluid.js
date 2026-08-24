/**
 * AURELIA ESTATE - CONTINUOUS LIQUID GOLD & WHITE FLUID SIMULATION
 * High-performance, organic fluid wave generator combining multi-frequency
 * sine harmonic layers and fluid particle ribbons.
 */

(function() {
    const canvas = document.getElementById('fluid-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    let width, height, dpr;
    let time = 0;
    let mouse = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5, speed: 0 };
    let ripples = [];

    // Color Definitions (Sunrise Palette)
    const colors = {
        bgBase: '#FAF8F2',
        whiteRibbon: 'rgba(255, 255, 255, 0.75)',
        goldLight: 'rgba(252, 236, 181, 0.45)',
        goldMedium: 'rgba(224, 185, 85, 0.35)',
        goldRich: 'rgba(197, 160, 89, 0.25)',
        amberGlow: 'rgba(235, 175, 60, 0.18)'
    };

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
        ctx.scale(dpr, dpr);
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();

    // Mouse Interaction
    window.addEventListener('mousemove', (e) => {
        mouse.targetX = e.clientX / width;
        mouse.targetY = e.clientY / height;
        if (Math.random() > 0.85) {
            createRipple(e.clientX, e.clientY);
        }
    }, { passive: true });

    function createRipple(x, y) {
        if (ripples.length > 8) ripples.shift();
        ripples.push({
            x: x,
            y: y,
            radius: 10,
            maxRadius: 180 + Math.random() * 100,
            alpha: 0.25,
            decay: 0.003
        });
    }

    // Dynamic wave definitions
    const waves = [
        { frequency: 0.0018, speed: 0.007, amplitude: 90, phase: 0, colorStart: '#FFFFFF', colorEnd: 'rgba(248, 226, 158, 0.65)' },
        { frequency: 0.0025, speed: 0.009, amplitude: 120, phase: 2.2, colorStart: 'rgba(255, 255, 255, 0.9)', colorEnd: 'rgba(224, 185, 85, 0.4)' },
        { frequency: 0.0014, speed: 0.005, amplitude: 140, phase: 4.1, colorStart: 'rgba(252, 236, 181, 0.5)', colorEnd: 'rgba(197, 160, 89, 0.28)' },
        { frequency: 0.0032, speed: 0.012, amplitude: 80, phase: 1.5, colorStart: '#FFFFFF', colorEnd: 'rgba(255, 245, 215, 0.7)' },
        { frequency: 0.0020, speed: 0.006, amplitude: 110, phase: 3.5, colorStart: 'rgba(240, 205, 120, 0.35)', colorEnd: 'rgba(255, 255, 255, 0.5)' }
    ];

    function drawFluidWave(wave, index) {
        ctx.beginPath();
        const yOffset = height * (0.2 + (index * 0.16)) + Math.sin(time * wave.speed + wave.phase) * 35;
        
        ctx.moveTo(0, height);
        ctx.lineTo(0, yOffset);

        const step = 20;
        const totalPoints = Math.ceil(width / step);

        for (let i = 0; i <= totalPoints; i++) {
            const x = i * step;
            // Compound harmonic sine formulation for natural liquid behavior
            const sin1 = Math.sin(x * wave.frequency + time * wave.speed + wave.phase);
            const sin2 = Math.cos(x * (wave.frequency * 1.5) - time * (wave.speed * 0.8));
            const sin3 = Math.sin((x + yOffset) * 0.001 + time * 0.004);
            
            // Mouse gravity attraction
            const distX = (x / width) - mouse.x;
            const distY = (yOffset / height) - mouse.y;
            const mouseInfluence = Math.exp(-(distX * distX + distY * distY) * 6) * 45;

            const y = yOffset + (sin1 * wave.amplitude * 0.6) + (sin2 * wave.amplitude * 0.4) + (sin3 * 20) + mouseInfluence;
            
            ctx.lineTo(x, y);
        }

        ctx.lineTo(width, height);
        ctx.closePath();

        // Create liquid sunrise gradient
        const grad = ctx.createLinearGradient(0, yOffset - 100, width, yOffset + 300);
        grad.addColorStop(0, wave.colorStart);
        grad.addColorStop(0.5, wave.colorEnd);
        grad.addColorStop(1, 'rgba(250, 248, 242, 0.85)');

        ctx.fillStyle = grad;
        ctx.fill();
    }

    function renderRipples() {
        for (let i = ripples.length - 1; i >= 0; i--) {
            const r = ripples[i];
            r.radius += (r.maxRadius - r.radius) * 0.04;
            r.alpha -= r.decay;

            if (r.alpha <= 0) {
                ripples.splice(i, 1);
                continue;
            }

            ctx.beginPath();
            ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(212, 175, 55, ${r.alpha})`;
            ctx.lineWidth = 2.5;
            ctx.stroke();
        }
    }

    // Shimmering Golden Floating Micro-particles
    const particleCount = 38;
    const particles = [];

    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            size: Math.random() * 2.8 + 1.2,
            speedY: Math.random() * 0.4 + 0.15,
            speedX: (Math.random() - 0.5) * 0.3,
            opacity: Math.random() * 0.6 + 0.2,
            pulseSpeed: Math.random() * 0.02 + 0.01,
            pulseVal: Math.random() * Math.PI
        });
    }

    function renderParticles() {
        particles.forEach(p => {
            p.y -= p.speedY;
            p.x += p.speedX;
            p.pulseVal += p.pulseSpeed;

            if (p.y < -10) {
                p.y = height + 10;
                p.x = Math.random() * width;
            }

            const currentAlpha = (Math.sin(p.pulseVal) * 0.3 + 0.7) * p.opacity;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(212, 175, 55, ${currentAlpha})`;
            ctx.shadowColor = 'rgba(252, 236, 181, 0.8)';
            ctx.shadowBlur = 8;
            ctx.fill();
            ctx.shadowBlur = 0; // reset
        });
    }

    function animate() {
        time += 1;

        // Smooth mouse lag
        mouse.x += (mouse.targetX - mouse.x) * 0.05;
        mouse.y += (mouse.targetY - mouse.y) * 0.05;

        // Base clear with smooth wash
        ctx.clearRect(0, 0, width, height);

        // Fill pearl ivory substrate
        ctx.fillStyle = colors.bgBase;
        ctx.fillRect(0, 0, width, height);

        // Render each wave layer from background to foreground
        waves.forEach((wave, idx) => {
            drawFluidWave(wave, idx);
        });

        // Render interactive liquid ripples
        renderRipples();

        // Render floating sunrise golden particles
        renderParticles();

        requestAnimationFrame(animate);
    }

    animate();
})();
