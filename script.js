const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Canvas para vista de detalle
const planetCanvas = document.getElementById('planet-canvas');
const planetCtx = planetCanvas.getContext('2d');

// --- COLORES REALISTAS ---
const colors = {
    sun: '#FFD700',
    mercury: '#A5A5A5',
    venus: '#E3BB76',
    earth: '#2271B3',
    mars: '#E27B58',
    jupiter: '#D39C7E',
    saturn: '#C5AB6E',
    uranus: '#BBE1E4',
    neptune: '#6081FF',
    orbit: 'rgba(255, 255, 255, 0.1)',
    focus: '#FFFFFF'
};

let centerX = canvas.width / 2;
let centerY = canvas.height / 2;

// Rotación del sistema
let rotationX = 0;
let rotationY = 0;
let hoveredPlanet = null;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    centerX = canvas.width / 2;
    centerY = canvas.height / 2;
    if (planetCanvas) {
        planetCanvas.width = planetCanvas.clientWidth;
        planetCanvas.height = planetCanvas.clientHeight;
    }
    // Regenerar estrellas de fondo en caso de redimensionar para mantener buena cobertura
    backgroundStars.length = 0;
    for (let i = 0; i < 120; i++) {
        backgroundStars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 2 + 0.5,
            alpha: Math.random() * 0.7 + 0.3,
            color: ['#FFFFFF', '#B9E0FF', '#FFD6A5', '#FFABAB', '#C9F7FF'][Math.floor(Math.random() * 5)]
        });
    }
}

// Para vista de detalle
let currentPlanet = null;
let planetRotationX = 0;
let planetRotationY = 0;
let galacticParticles = [];

// Partículas galácticas para vista de detalle
class GalacticParticle {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * planetCanvas.width;
        this.y = Math.random() * planetCanvas.height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.size = Math.random() * 2 + 0.5;
        // Colores de la Vía Láctea: azules, blancos, amarillos, rojos
        const colors = ['#FFFFFF', '#B0C4DE', '#FFD700', '#FF6347', '#87CEEB', '#F0E68C'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.brightness = Math.random() * 0.8 + 0.2;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > planetCanvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > planetCanvas.height) this.vy *= -1;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.brightness;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Inicializar partículas galácticas
for (let i = 0; i < 200; i++) {
    galacticParticles.push(new GalacticParticle());
}

// Partículas para fondo
let particles = [];
const maxParticles = 50;

class Particle {
    constructor() {
        this.reset();
    }

    reset() {
        // Aparecer desde bordes aleatorios
        const side = Math.floor(Math.random() * 4);
        if (side === 0) { // arriba
            this.x = Math.random() * canvas.width;
            this.y = -10;
        } else if (side === 1) { // derecha
            this.x = canvas.width + 10;
            this.y = Math.random() * canvas.height;
        } else if (side === 2) { // abajo
            this.x = Math.random() * canvas.width;
            this.y = canvas.height + 10;
        } else { // izquierda
            this.x = -10;
            this.y = Math.random() * canvas.height;
        }
        this.vx = (Math.random() - 0.5) * 4;
        this.vy = (Math.random() - 0.5) * 4;
        this.size = Math.random() * 3 + 1;
        const colorSet = ['#FFFFFF', '#C8E8FF', '#FFD773', '#FF9ECF', '#87CEEB', '#E5D5FF', '#B7FFC3'];
        this.color = colorSet[Math.floor(Math.random() * colorSet.length)];
        this.life = Math.random() * 200 + 120;
        this.maxLife = this.life;
        this.type = Math.random() > 0.75 ? 'comet' : 'star'; // 25% cometas
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life--;
        if (this.life <= 0 || this.x < -20 || this.x > canvas.width + 20 || this.y < -20 || this.y > canvas.height + 20) {
            this.reset();
        }
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.life / this.maxLife;
        ctx.fillStyle = this.color;
        if (this.type === 'comet') {
            // Dibujar cometa con cola
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            // Cola
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x - this.vx * 10, this.y - this.vy * 10);
            ctx.strokeStyle = this.color;
            ctx.lineWidth = this.size / 2;
            ctx.stroke();
        } else {
            // Estrella fugaz
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}

// Inicializar partículas
for (let i = 0; i < maxParticles; i++) {
    particles.push(new Particle());
}

// Fondo estelar fijo para profundidad
const backgroundStars = [];
for (let i = 0; i < 120; i++) {
    backgroundStars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 0.5,
        alpha: Math.random() * 0.7 + 0.3,
        color: ['#FFFFFF', '#B9E0FF', '#FFD6A5', '#FFABAB', '#C9F7FF'][Math.floor(Math.random() * 5)]
    });
}

// Distancias reducidas para que Neptuno no se corte
let planetsData = [
    { name: 'Sol', radius: 28, color: colors.sun, type: 'star' },
    { name: 'Mercurio', dist: 55, radius: 3, speed: 0.02, color: colors.mercury },
    { name: 'Venus', dist: 80, radius: 5, speed: 0.015, color: colors.venus },
    { name: 'Tierra', dist: 105, radius: 6, speed: 0.01, color: colors.earth },
    { name: 'Marte', dist: 130, radius: 5, speed: 0.008, color: colors.mars },
    { name: 'Júpiter', dist: 175, radius: 16, speed: 0.005, color: colors.jupiter },
    { name: 'Saturno', dist: 225, radius: 14, speed: 0.003, color: colors.saturn, hasRings: true },
    { name: 'Urano', dist: 270, radius: 10, speed: 0.002, color: colors.uranus },
    { name: 'Neptuno', dist: 310, radius: 9, speed: 0.001, color: colors.neptune }
];

let planets = planetsData.map(p => ({ ...p, angle: Math.random() * Math.PI * 2 }));
let selectedPlanet = null;
let inDetailView = false;

// Información de planetas
const planetInfo = {
    'Sol': { 
        desc: 'La estrella central de nuestro sistema solar, fuente de energía y vida.', 
        facts: ['Temperatura superficial: 5,778 K', 'Radio: 696,340 km', 'Tipo: Estrella enana amarilla', 'Edad: Aproximadamente 4.6 mil millones de años'],
        history: 'El Sol se formó hace unos 4.6 mil millones de años a partir de una nube de gas y polvo. Es una estrella de secuencia principal que fusiona hidrógeno en helio en su núcleo.',
        discovered: 'Conocido desde la antigüedad por todas las civilizaciones.'
    },
    'Mercurio': { 
        desc: 'El planeta más cercano al Sol, con temperaturas extremas.', 
        facts: ['Temperatura: -173°C a 427°C', 'Radio: 2,439 km', 'Sin atmósfera significativa', 'Órbita: 88 días terrestres'],
        history: 'Mercurio es el planeta más pequeño del sistema solar y el más cercano al Sol. Su nombre viene del dios romano del comercio.',
        discovered: 'Conocido desde la antigüedad, observado por primera vez con telescopio por Galileo en 1610.'
    },
    'Venus': { 
        desc: 'El planeta más caliente debido a su efecto invernadero extremo.', 
        facts: ['Temperatura: 462°C', 'Radio: 6,051 km', 'Atmósfera densa de CO2', 'Día: 243 días terrestres'],
        history: 'Venus es el segundo planeta desde el Sol y el más brillante en el cielo nocturno. Su atmósfera es 90 veces más densa que la de la Tierra.',
        discovered: 'Conocido desde la antigüedad, Galileo observó fases en 1610.'
    },
    'Tierra': { 
        desc: 'Nuestro hogar, el único planeta conocido con vida.', 
        facts: ['Temperatura: -89°C a 58°C', 'Radio: 6,371 km', 'Único con vida conocida', 'Luna: 1 satélite natural'],
        history: 'La Tierra se formó hace 4.54 mil millones de años. Es el quinto planeta más grande y el tercero desde el Sol.',
        discovered: 'Siempre conocido como hogar de la humanidad.'
    },
    'Marte': { 
        desc: 'El planeta rojo, con características similares a la Tierra.', 
        facts: ['Temperatura: -87°C a -5°C', 'Radio: 3,389 km', 'Tiene dos lunas: Fobos y Deimos', 'Día: 24.6 horas'],
        history: 'Marte es el cuarto planeta desde el Sol. Su nombre viene del dios romano de la guerra. Ha sido explorado por múltiples misiones.',
        discovered: 'Conocido desde la antigüedad, telescopio por Galileo en 1610.'
    },
    'Júpiter': { 
        desc: 'El gigante gaseoso más grande del sistema solar.', 
        facts: ['Temperatura: -108°C', 'Radio: 69,911 km', 'Tiene 79 lunas conocidas', 'Gran Mancha Roja: Tormenta gigante'],
        history: 'Júpiter es el quinto planeta desde el Sol y el más grande. Su nombre viene del rey de los dioses romanos.',
        discovered: 'Conocido desde la antigüedad, Galileo observó bandas y zonas en 1610.'
    },
    'Saturno': { 
        desc: 'Famoso por sus espectaculares anillos de hielo y roca.', 
        facts: ['Temperatura: -139°C', 'Radio: 58,232 km', 'Tiene 82 lunas', 'Anillos: Compuestos de hielo y roca'],
        history: 'Saturno es el sexto planeta desde el Sol. Su nombre viene del dios romano de la agricultura.',
        discovered: 'Conocido desde la antigüedad, Galileo observó anillos en 1610.'
    },
    'Urano': { 
        desc: 'El planeta que rota de lado, con un eje inclinado.', 
        facts: ['Temperatura: -197°C', 'Radio: 25,362 km', 'Rota de lado (eje inclinado 98°)', 'Tiene 27 lunas conocidas'],
        history: 'Urano es el séptimo planeta desde el Sol. Su nombre viene del dios griego del cielo.',
        discovered: 'Descubierto por William Herschel en 1781.'
    },
    'Neptuno': { 
        desc: 'El planeta más lejano, con vientos supersónicos.', 
        facts: ['Temperatura: -201°C', 'Radio: 24,622 km', 'Vientos de hasta 2,100 km/h', 'Tiene 14 lunas conocidas'],
        history: 'Neptuno es el octavo y último planeta del sistema solar. Su nombre viene del dios romano del mar.',
        discovered: 'Descubierto por Urbain Le Verrier y John Couch Adams en 1846.'
    }
};

function draw() {
    drawBackground();

    // Dibujar partículas en movimiento del espacio profundo
    particles.forEach(p => {
        p.update();
        p.draw();
    });

    const orbitScaleX = 1.4;
    const orbitScaleY = 0.45;
    const tilt = 0.7 + Math.sin(rotationY * 0.9) * 0.18;
    const globalRotation = rotationX;

    planets.forEach(p => {
        if (p.type !== 'star') {
            if (!(selectedPlanet && p === selectedPlanet)) {
                p.angle += p.speed;
            }
            const angle = p.angle + globalRotation;
            p.currentX = centerX + Math.cos(angle) * p.dist * orbitScaleX;
            p.currentY = centerY + Math.sin(angle) * p.dist * orbitScaleY * tilt;

            ctx.beginPath();
            ctx.ellipse(centerX, centerY, p.dist * orbitScaleX, p.dist * orbitScaleY * tilt, 0, 0, Math.PI * 2);
            ctx.strokeStyle = colors.orbit;
            ctx.lineWidth = 1;
            ctx.stroke();
        } else {
            p.currentX = centerX;
            p.currentY = centerY;
        }
    });

    planets.forEach(p => {
        ctx.save();
        ctx.translate(p.currentX, p.currentY);

        const isSelected = selectedPlanet && p === selectedPlanet;
        const isHovered = hoveredPlanet && p === hoveredPlanet;
        const scale = isSelected ? 2.2 : isHovered ? 1.8 : (selectedPlanet ? 0.7 : 1);

        ctx.shadowBlur = isSelected || isHovered ? 45 : 15;
        ctx.shadowColor = p.color;
        ctx.fillStyle = p.color;

        ctx.beginPath();
        ctx.arc(0, 0, p.radius * scale, 0, Math.PI * 2);
        ctx.fill();

        if (p.hasRings) {
            ctx.beginPath();
            ctx.ellipse(0, 0, p.radius * 2.4 * scale, p.radius * 0.7 * scale, 0, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(197, 171, 110, 0.4)';
            ctx.lineWidth = 2 * scale;
            ctx.stroke();
        }

        if (isSelected) {
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 14px Arial';
            ctx.fillText(p.name, p.radius * scale + 10, 5);
        }

        ctx.restore();
    });

    if (hoveredPlanet && !inDetailView) {
        ctx.save();
        ctx.fillStyle = '#E9F2FF';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(hoveredPlanet.name, hoveredPlanet.currentX, hoveredPlanet.currentY - 34);
        ctx.restore();
    }

    requestAnimationFrame(draw);
}

// Interacción
window.addEventListener('mousemove', (e) => {
    if (inDetailView) return;
    hoveredPlanet = null;
    planets.forEach(p => {
        const d = Math.hypot(e.clientX - p.currentX, e.clientY - p.currentY);
        if (d < p.radius * 2 + 12) {
            hoveredPlanet = p;
        }
    });
});

window.addEventListener('mousedown', (e) => {
    if (inDetailView) return;
    planets.forEach(p => {
        const d = Math.hypot(e.clientX - p.currentX, e.clientY - p.currentY);
        if (d < p.radius * 2 + 12) {
            selectedPlanet = p;
            showDetailView(p);
        }
    });
});

window.addEventListener('mouseleave', () => {
    hoveredPlanet = null;
});

function showDetailView(planet) {
    inDetailView = true;
    currentPlanet = planet;
    planetRotationX = 0;
    planetRotationY = 0;

    document.getElementById('canvas').style.display = 'none';
    document.getElementById('detail-view').style.display = 'flex';

    resizeCanvas();
    planetCanvas.width = planetCanvas.clientWidth;
    planetCanvas.height = planetCanvas.clientHeight;
    galacticParticles.forEach(p => p.reset());

    const info = planetInfo[planet.name];
    const infoDisplay = document.getElementById('info-display');
    infoDisplay.innerHTML = `
        <h2>${planet.name}</h2>
        <p><strong>Descripción:</strong> ${info.desc}</p>
        <p><strong>Historia:</strong> ${info.history}</p>
        <p><strong>Descubierto:</strong> ${info.discovered}</p>
        <h3>Datos Científicos:</h3>
        <ul>
            ${info.facts.map(fact => `<li>${fact}</li>`).join('')}
        </ul>
    `;

    // Iniciar animación del planeta
    animatePlanet();
}

function animatePlanet() {
    if (!inDetailView) return;

    planetCtx.clearRect(0, 0, planetCanvas.width, planetCanvas.height);

    const planetBg = planetCtx.createRadialGradient(
        planetCanvas.width * 0.35,
        planetCanvas.height * 0.3,
        20,
        planetCanvas.width * 0.5,
        planetCanvas.height * 0.5,
        planetCanvas.width * 0.8
    );
    planetBg.addColorStop(0, '#091120');
    planetBg.addColorStop(0.4, '#040813');
    planetBg.addColorStop(1, '#000000');
    planetCtx.fillStyle = planetBg;
    planetCtx.fillRect(0, 0, planetCanvas.width, planetCanvas.height);

    // Dibujar fondo galáctico
    galacticParticles.forEach(p => {
        p.update();
        p.draw(planetCtx);
    });

    // Dibujar planeta con rotación
    const centerX = planetCanvas.width / 2;
    const centerY = planetCanvas.height / 2;
    const radius = Math.min(centerX, centerY) * 0.6;

    planetCtx.save();
    planetCtx.translate(centerX, centerY);
    planetCtx.rotate(planetRotationX);
    planetCtx.rotate(planetRotationY);

    planetCtx.fillStyle = currentPlanet.color;
    planetCtx.shadowBlur = 50;
    planetCtx.shadowColor = currentPlanet.color;
    planetCtx.beginPath();
    planetCtx.arc(0, 0, radius, 0, Math.PI * 2);
    planetCtx.fill();

    if (currentPlanet.hasRings) {
        planetCtx.beginPath();
        planetCtx.ellipse(0, 0, radius * 2.4, radius * 0.7, 0, 0, Math.PI * 2);
        planetCtx.strokeStyle = 'rgba(197, 171, 110, 0.4)';
        planetCtx.lineWidth = 3;
        planetCtx.stroke();
    }

    planetCtx.fillStyle = '#FFFFFF';
    planetCtx.font = 'bold 24px Arial';
    planetCtx.textAlign = 'center';
    planetCtx.fillText(currentPlanet.name, 0, radius + 40);

    planetCtx.restore();

    requestAnimationFrame(animatePlanet);
}

function hideDetailView() {
    inDetailView = false;
    document.getElementById('canvas').style.display = 'block';
    document.getElementById('detail-view').style.display = 'none';
}

document.getElementById('back-btn').addEventListener('click', hideDetailView);

// Controles de rotación
window.addEventListener('keydown', (e) => {
    const speed = 0.05;
    if (inDetailView) {
        // Rotación del planeta en vista de detalle
        if (e.key === 'w' || e.key === 'W') planetRotationY -= speed;
        if (e.key === 's' || e.key === 'S') planetRotationY += speed;
        if (e.key === 'a' || e.key === 'A') planetRotationX -= speed;
        if (e.key === 'd' || e.key === 'D') planetRotationX += speed;
    } else {
        // Rotación del sistema solar
        if (e.key === 'w' || e.key === 'W') rotationY -= speed;
        if (e.key === 's' || e.key === 'S') rotationY += speed;
        if (e.key === 'a' || e.key === 'A') rotationX -= speed;
        if (e.key === 'd' || e.key === 'D') rotationX += speed;
    }
});

window.addEventListener('resize', () => {
    resizeCanvas();
});

window.addEventListener('load', () => {
    resizeCanvas();
    draw();
});

function drawBackground() {
    const gradient = ctx.createRadialGradient(centerX, centerY, 80, centerX, centerY, Math.max(canvas.width, canvas.height));
    gradient.addColorStop(0, '#081422');
    gradient.addColorStop(0.25, '#050811');
    gradient.addColorStop(0.6, '#02040b');
    gradient.addColorStop(1, '#000000');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    backgroundStars.forEach(star => {
        ctx.save();
        ctx.globalAlpha = star.alpha;
        ctx.fillStyle = star.color;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });

    ctx.save();
    ctx.translate(centerX, centerY);
    for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.018 - i * 0.003})`;
        ctx.lineWidth = 2;
        ctx.ellipse(0, 0, canvas.width * (0.12 + i * 0.07), canvas.height * (0.06 + i * 0.04), Math.PI / 24 * i, 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.restore();
}