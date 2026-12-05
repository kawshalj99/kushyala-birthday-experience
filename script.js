
import { translations } from "./js/translations.js";

// ========================================
// 1. LANGUAGE SWITCHING
// ========================================

const languageButtons = document.querySelectorAll(".language-button");
const translatableElements = document.querySelectorAll("[data-i18n]");

let currentLanguage = "en";

function changeLanguage(language) {

    if (!translations[language]) {
        console.error("Language not found:", language);
        return;
    }

    currentLanguage = language;

    translatableElements.forEach((element) => {

        const key = element.dataset.i18n;
        const translatedText = translations[language][key];

        if (translatedText !== undefined) {
            element.textContent = translatedText;
        }

    });

    languageButtons.forEach((button) => {

        const isActive = button.dataset.language === language;

        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));

    });

    document.documentElement.lang = language === "si" ? "si" : "en";
    document.body.classList.toggle("sinhala-mode", language === "si");
}

languageButtons.forEach((button) => {

    button.addEventListener("click", () => {
        changeLanguage(button.dataset.language);
    });

});

changeLanguage(currentLanguage);


// ========================================
// 2. CINEMATIC PAGE TRANSITION
// ========================================

const enterButton = document.querySelector(".primary-button");
const experienceSection = document.querySelector("#experience");

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

if (enterButton && experienceSection) {

    enterButton.addEventListener("click", (event) => {

        event.preventDefault();

        document.body.classList.add("is-entering");

        window.setTimeout(() => {

            experienceSection.scrollIntoView({
                behavior: reducedMotion ? "auto" : "smooth"
            });

            document.body.classList.remove("is-entering");

        }, reducedMotion ? 0 : 350);

    });

}


// ========================================
// 3. GOLDEN PARTICLE ANIMATION
// ========================================

const canvas = document.querySelector("#particleCanvas");
const ctx = canvas?.getContext("2d");

if (canvas && ctx && !reducedMotion) {

    let particles = [];
    let canvasWidth = 0;
    let canvasHeight = 0;
    let animationFrame;

    const isMobile = window.matchMedia("(max-width: 600px)").matches;

    const particleCount = isMobile ? 35 : 75;

    // Create one particle
    function createParticle() {

        return {
            x: Math.random() * canvasWidth,
            y: Math.random() * canvasHeight,

            radius: Math.random() * 1.8 + 0.5,

            speedY: Math.random() * 0.35 + 0.08,
            speedX: (Math.random() - 0.5) * 0.25,

            opacity: Math.random() * 0.6 + 0.2,
            phase: Math.random() * Math.PI * 2
        };

    }

    // Resize canvas to fit the hero
    function resizeCanvas() {

        const rect = canvas.getBoundingClientRect();

        canvasWidth = rect.width;
        canvasHeight = rect.height;

        const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);

        canvas.width = Math.floor(canvasWidth * pixelRatio);
        canvas.height = Math.floor(canvasHeight * pixelRatio);

        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

        particles = Array.from(
            { length: particleCount },
            createParticle
        );

    }

    // Draw and animate particles
    function animateParticles() {

        ctx.clearRect(0, 0, canvasWidth, canvasHeight);

        particles.forEach((particle) => {

            particle.y -= particle.speedY;
            particle.x += particle.speedX;

            particle.phase += 0.025;

            const glow = Math.sin(particle.phase) * 0.15;
            const opacity = Math.max(
                0.05,
                Math.min(1, particle.opacity + glow)
            );

            // Reset particle when it leaves the screen
            if (particle.y < -10) {
                particle.y = canvasHeight + 10;
                particle.x = Math.random() * canvasWidth;
            }

            if (particle.x < -10) {
                particle.x = canvasWidth + 10;
            }

            if (particle.x > canvasWidth + 10) {
                particle.x = -10;
            }

            // Draw golden particle
            ctx.beginPath();

            ctx.arc(
                particle.x,
                particle.y,
                particle.radius,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = `rgba(232, 190, 117, ${opacity})`;
            ctx.shadowBlur = 8;
            ctx.shadowColor = "rgba(232, 190, 117, 0.6)";

            ctx.fill();

        });

        ctx.shadowBlur = 0;

        animationFrame = requestAnimationFrame(animateParticles);

    }

    resizeCanvas();
    animateParticles();

    window.addEventListener("resize", resizeCanvas, {
        passive: true
    });

    // Pause animation when the browser tab is hidden
    document.addEventListener("visibilitychange", () => {

        if (document.hidden) {

            cancelAnimationFrame(animationFrame);

        } else {

            animateParticles();

        }

    });

}

console.log("Birthday experience initialized successfully!");



// Load the interactive 3D cake
import("./js/cake.js").catch((error) => {
    console.error("Unable to load the cake module:", error);
});

// Load the family memory gallery
import("./js/gallery.js").catch((error) => {
    console.error("Unable to load the family gallery:", error);
});


// Load the interactive birthday letter
import("./js/letter.js").catch((error) => {
    console.error("Unable to load the birthday letter:", error);
});
