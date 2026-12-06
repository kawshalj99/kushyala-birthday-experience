
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

// ========================================
// 1. ELEMENTS AND SETTINGS
// ========================================

const container = document.querySelector("#cakeCanvas");
const loadingElement = document.querySelector("#cakeLoading");
const wishButton = document.querySelector("#wishButton");
const relightButton = document.querySelector("#relightButton");
const instructionElement = document.querySelector("#cakeInstruction");
const birthdayWish = document.querySelector("#birthdayWish");

if (!container) {
    throw new Error("Cake container was not found.");
}

const isMobile = window.matchMedia("(max-width: 600px)").matches;

let scene;
let camera;
let renderer;
let cakeGroup;

let candles = [];
let flames = [];

let animationFrame;
let candlesExtinguished = false;

let pointerDown = false;
let previousPointerX = 0;
let targetRotation = 0;

// ========================================
// 2. SCENE INITIALIZATION
// ========================================

function initializeCake() {

    scene = new THREE.Scene();

    scene.background = new THREE.Color("#090B1A");

    camera = new THREE.PerspectiveCamera(
        38,
        container.clientWidth / container.clientHeight,
        0.1,
        100
    );

    camera.position.set(4.3, 4.1, 6.3);
    camera.lookAt(0, 1.1, 0);

    renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: false
    });

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75)
    );

    renderer.setSize(
        container.clientWidth,
        container.clientHeight
    );

    renderer.shadowMap.enabled = !isMobile;

    if (!isMobile) {
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;

    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    container.appendChild(renderer.domElement);

    // Cake group
    cakeGroup = new THREE.Group();
    scene.add(cakeGroup);

    // Lighting
    addLighting();

    // Cake construction
    createCakePlate();
    createCakeLayers();
    createCandles();
    createDecorations();

    // Controls
    setupInteraction();

    // Resize
    window.addEventListener("resize", resizeCake, {
        passive: true
    });

    // Start animation
    animate();

    loadingElement.hidden = true;

}


// ========================================
// 3. LIGHTING
// ========================================

function addLighting() {

    const ambientLight = new THREE.AmbientLight(
        "#FFFFFF",
        1.5
    );

    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(
        "#FFE5B3",
        3
    );

    mainLight.position.set(4, 7, 5);

    if (!isMobile) {
        mainLight.castShadow = true;
        mainLight.shadow.mapSize.set(512, 512);
    }

    scene.add(mainLight);

    const goldLight = new THREE.PointLight(
        "#DCA75B",
        18,
        12
    );

    goldLight.position.set(-4, 3, -3);
    scene.add(goldLight);

}


// ========================================
// 4. CAKE PLATE
// ========================================

function createCakePlate() {

    const plateGeometry = new THREE.CylinderGeometry(
        2.05,
        2.05,
        0.14,
        64
    );

    const plateMaterial = new THREE.MeshStandardMaterial({
        color: "#C89C55",
        metalness: 0.75,
        roughness: 0.24
    });

    const plate = new THREE.Mesh(
        plateGeometry,
        plateMaterial
    );

    plate.position.y = 0.07;
    plate.receiveShadow = true;

    cakeGroup.add(plate);

    // Dark underside
    const baseGeometry = new THREE.CylinderGeometry(
        1.9,
        1.9,
        0.1,
        64
    );

    const baseMaterial = new THREE.MeshStandardMaterial({
        color: "#25243A",
        roughness: 0.5
    });

    const base = new THREE.Mesh(
        baseGeometry,
        baseMaterial
    );

    base.position.y = -0.035;

    cakeGroup.add(base);

}


// ========================================
// 5. CAKE LAYERS
// ========================================

function createCakeLayer(radius, height, y, color) {

    const geometry = new THREE.CylinderGeometry(
        radius * 0.95,
        radius,
        height,
        64
    );

    const material = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.62,
        metalness: 0.02
    });

    const cake = new THREE.Mesh(
        geometry,
        material
    );

    cake.position.y = y + height / 2;

    cake.castShadow = true;
    cake.receiveShadow = true;

    cakeGroup.add(cake);

    // Frosting top
    const frostingGeometry = new THREE.CylinderGeometry(
        radius * 0.95,
        radius * 0.95,
        0.075,
        64
    );

    const frostingMaterial = new THREE.MeshStandardMaterial({
        color: "#FFF0D6",
        roughness: 0.4
    });

    const frosting = new THREE.Mesh(
        frostingGeometry,
        frostingMaterial
    );

    frosting.position.y = y + height - 0.015;

    cakeGroup.add(frosting);

    // Gold decorative ring
    const ringGeometry = new THREE.TorusGeometry(
        radius * 0.97,
        0.025,
        8,
        64
    );

    const ringMaterial = new THREE.MeshStandardMaterial({
        color: "#D5A653",
        metalness: 0.75,
        roughness: 0.28
    });

    const ring = new THREE.Mesh(
        ringGeometry,
        ringMaterial
    );

    ring.rotation.x = Math.PI / 2;
    ring.position.y = y + height - 0.06;

    cakeGroup.add(ring);

}


// ========================================
// 6. BUILD THREE CAKE LAYERS
// ========================================


function createCakeLayers() {

    // Bottom tier - Strawberry pink
    createCakeLayer(
        1.65,
        0.78,
        0.15,
        "#F7B6C8"
    );

    // Middle tier - Mint green
    createCakeLayer(
        1.27,
        0.7,
        0.93,
        "#A9E5D1"
    );

    // Top tier - Lavender
    createCakeLayer(
        0.88,
        0.62,
        1.63,
        "#C9B6F0"
    );

}



// ========================================
// 7. CREATE CANDLES
// ========================================

function createCandles() {

    const candlePositions = [
        [-0.55, 2.56, -0.35],
        [0.0, 2.56, -0.55],
        [0.55, 2.56, -0.35],
        [-0.3, 2.56, 0.35],
        [0.3, 2.56, 0.35]
    ];

    candlePositions.forEach((position, index) => {

        const candleGeometry = new THREE.CylinderGeometry(
            0.065,
            0.065,
            0.62,
            16
        );

        const candleColors = [
            "#FF6B8A",
            "#FFD166",
            "#6ED6C3",
            "#72B7FF",
            "#B68CFF"
        ];

        const candleMaterial = new THREE.MeshStandardMaterial({
            color: candleColors[index % candleColors.length],
            roughness: 0.38
        });

        const candle = new THREE.Mesh(
            candleGeometry,
            candleMaterial
        );

        candle.position.set(
            position[0],
            position[1],
            position[2]
        );

        candle.castShadow = true;

        cakeGroup.add(candle);
        candles.push(candle);

        createFlame(
            position[0],
            position[1] + 0.34,
            position[2]
        );

    });

}


// ========================================
// 8. CREATE CANDLE FLAMES
// ========================================

function createFlame(x, y, z) {

    const flameGroup = new THREE.Group();

    // Outer orange flame
    const outerGeometry = new THREE.SphereGeometry(
        0.105,
        12,
        12
    );

    const outerMaterial = new THREE.MeshBasicMaterial({
        color: "#FF8A24"
    });

    const outerFlame = new THREE.Mesh(
        outerGeometry,
        outerMaterial
    );

    outerFlame.scale.set(0.75, 1.7, 0.75);

    // Inner yellow flame
    const innerGeometry = new THREE.SphereGeometry(
        0.065,
        12,
        12
    );

    const innerMaterial = new THREE.MeshBasicMaterial({
        color: "#FFECA5"
    });

    const innerFlame = new THREE.Mesh(
        innerGeometry,
        innerMaterial
    );

    innerFlame.position.y = -0.015;
    innerFlame.scale.set(0.8, 1.35, 0.8);

    flameGroup.add(outerFlame);
    flameGroup.add(innerFlame);

    flameGroup.position.set(x, y, z);

    cakeGroup.add(flameGroup);

    flames.push({
        group: flameGroup,
        outer: outerFlame,
        inner: innerFlame,
        visible: true,
        flickerOffset: Math.random() * 10
    });

}


// ========================================
// 9. GOLD DECORATIONS
// ========================================


function createDecorations() {

    // Gold decoration material
    const decorationMaterial = new THREE.MeshStandardMaterial({
        color: "#D9AB60",
        metalness: 0.72,
        roughness: 0.3
    });

    // Gold balls around the bottom tier
    for (let i = 0; i < 20; i++) {

        const angle = (i / 20) * Math.PI * 2;

        const ballGeometry = new THREE.SphereGeometry(
            0.055,
            10,
            10
        );

        const ball = new THREE.Mesh(
            ballGeometry,
            decorationMaterial
        );

        ball.position.set(
            Math.cos(angle) * 1.53,
            0.4,
            Math.sin(angle) * 1.53
        );

        cakeGroup.add(ball);
    }

    // Colourful candy sprinkles
    const candyColors = [
        "#FF5C8A",
        "#FFD166",
        "#06D6A0",
        "#4CC9F0",
        "#B388FF",
        "#FF8C42"
    ];

    const sprinkleGeometry = new THREE.SphereGeometry(
        0.045,
        8,
        8
    );

    // Sprinkle positions for all three tiers
    const tiers = [
        {
            radius: 1.58,
            bottom: 0.32,
            top: 0.76,
            count: 28
        },
        {
            radius: 1.22,
            bottom: 1.08,
            top: 1.48,
            count: 22
        },
        {
            radius: 0.84,
            bottom: 1.78,
            top: 2.12,
            count: 16
        }
    ];

    tiers.forEach((tier, tierIndex) => {

        for (let i = 0; i < tier.count; i++) {

            const angle =
                (i / tier.count) * Math.PI * 2;

            const y =
                tier.bottom +
                (Math.sin(i * 2.4) + 1) / 2 *
                (tier.top - tier.bottom);

            const candyMaterial = new THREE.MeshStandardMaterial({
                color: candyColors[
                    (i + tierIndex * 2) % candyColors.length
                ],
                roughness: 0.35,
                metalness: 0.05
            });

            const sprinkle = new THREE.Mesh(
                sprinkleGeometry,
                candyMaterial
            );

            sprinkle.position.set(
                Math.cos(angle) * tier.radius,
                y,
                Math.sin(angle) * tier.radius
            );

            sprinkle.scale.set(1, 0.85, 1);

            cakeGroup.add(sprinkle);
        }
    });

    // Gold cake topper
    const topperGeometry = new THREE.TorusGeometry(
        0.22,
        0.025,
        8,
        32
    );

    const topper = new THREE.Mesh(
        topperGeometry,
        decorationMaterial
    );

    topper.position.set(0, 2.35, 0);
    topper.rotation.x = Math.PI / 2;

    cakeGroup.add(topper);

}



// ========================================
// 10. INTERACTION - ROTATE CAKE
// ========================================

function setupInteraction() {

    const canvas = renderer.domElement;

    canvas.style.touchAction = "pan-y";

    canvas.addEventListener("pointerdown", (event) => {

        pointerDown = true;
        previousPointerX = event.clientX;

    });

    window.addEventListener("pointerup", () => {
        pointerDown = false;
    });

    window.addEventListener("pointermove", (event) => {

        if (!pointerDown) {
            return;
        }

        const difference = event.clientX - previousPointerX;

        targetRotation += difference * 0.008;

        previousPointerX = event.clientX;

    });

}


// ========================================
// 11. ANIMATION LOOP
// ========================================

const clock = new THREE.Clock();

function animate() {

    animationFrame = requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();

    // Smooth cake rotation
    cakeGroup.rotation.y += (
        targetRotation - cakeGroup.rotation.y
    ) * 0.06;

    if (!pointerDown) {
        targetRotation += 0.0008;
    }

    // Candle flame movement
    flames.forEach((flame) => {

        if (!flame.visible) {
            return;
        }

        const flicker = Math.sin(
            elapsed * 9 + flame.flickerOffset
        );

        const scale = 1 + flicker * 0.09;

        flame.group.scale.set(
            scale,
            scale,
            scale
        );

    });

    renderer.render(scene, camera);

}


// ========================================
// 12. BLOW OUT CANDLES
// ========================================

function blowOutCandles() {

    if (candlesExtinguished) {
        return;
    }

    candlesExtinguished = true;

    // Play the candle-blowing sound effect.
    window.dispatchEvent(
        new Event("birthday:candles-blown-out")
    );

    flames.forEach((flame, index) => {

        window.setTimeout(() => {

            flame.visible = false;
            flame.group.visible = false;

        }, index * 160);

    });

    wishButton.hidden = true;
    relightButton.hidden = false;

    instructionElement.textContent =
        currentCakeLanguage === "si"
            ? "ඔබගේ පැතුම ඉටුවේවා!"
            : "Your wish has been sent into the universe!";

    birthdayWish.hidden = false;

    launchConfetti();

    // Play the celebration sound after the candles go out.
    window.setTimeout(() => {

        window.dispatchEvent(
            new Event("birthday:wish-completed")
        );

    }, 900);

}


// ========================================
// 13. RELIGHT CANDLES
// ========================================

function relightCandles() {

    candlesExtinguished = false;

    flames.forEach((flame) => {

        flame.visible = true;
        flame.group.visible = true;

    });

    wishButton.hidden = false;
    relightButton.hidden = true;

    birthdayWish.hidden = true;

    instructionElement.textContent =
        currentCakeLanguage === "si"
            ? "ඔබ වෙනුවෙන් විශේෂ උපන්දින කේක් එකක් සූදානම්!"
            : "Your special birthday cake is ready!";

}


// ========================================
// 14. CONFETTI CELEBRATION
// ========================================

function launchConfetti() {

    const colors = [
        "#E8BE75",
        "#F8E6C6",
        "#FFFFFF",
        "#D49B49",
        "#A78BFA"
    ];

    const count = isMobile ? 55 : 100;

    for (let i = 0; i < count; i++) {

        const piece = document.createElement("span");

        piece.className = "confetti-piece";

        piece.style.left = `${Math.random() * 100}%`;

        piece.style.backgroundColor =
            colors[Math.floor(Math.random() * colors.length)];

        piece.style.animationDelay =
            `${Math.random() * 1.2}s`;

        piece.style.animationDuration =
            `${2.5 + Math.random() * 2}s`;

        piece.style.setProperty(
            "--confetti-x",
            `${(Math.random() - 0.5) * 180}px`
        );

        container.appendChild(piece);

        window.setTimeout(() => {
            piece.remove();
        }, 5500);

    }

}


// ========================================
// 15. RESIZE
// ========================================

function resizeCake() {

    if (!renderer || !camera) {
        return;
    }

    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) {
        return;
    }

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);

}


// ========================================
// 16. BUTTON EVENTS
// ========================================

let currentCakeLanguage = "en";

wishButton.addEventListener("click", blowOutCandles);
relightButton.addEventListener("click", relightCandles);


// ========================================
// 17. LANGUAGE SUPPORT FOR CAKE
// ========================================

document.addEventListener("click", (event) => {

    const languageButton = event.target.closest("[data-language]");

    if (!languageButton) {
        return;
    }

    currentCakeLanguage = languageButton.dataset.language;

    if (!candlesExtinguished) {

        instructionElement.textContent =
            currentCakeLanguage === "si"
                ? "ඔබ වෙනුවෙන් විශේෂ උපන්දින කේක් එකක් සූදානම්!"
                : "Your special birthday cake is ready!";

    } else {

        instructionElement.textContent =
            currentCakeLanguage === "si"
                ? "ඔබගේ පැතුම ඉටුවේවා!"
                : "Your wish has been sent into the universe!";

    }

});


// ========================================
// 18. START
// ========================================

try {

    initializeCake();

} catch (error) {

    console.error("Unable to initialize the 3D cake:", error);

    loadingElement.textContent =
        "The 3D cake could not load. Please refresh the page.";

}


// ========================================
// 19. CLEANUP
// ========================================

window.addEventListener("beforeunload", () => {

    cancelAnimationFrame(animationFrame);

    if (renderer) {
        renderer.dispose();
    }

});
