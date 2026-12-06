
const backgroundMusic = document.getElementById("backgroundMusic");
const candleSound = document.getElementById("candleSound");
const celebrationSound = document.getElementById("celebrationSound");

const musicToggle = document.getElementById("musicToggle");
const musicMute = document.getElementById("musicMute");
const musicStatus = document.getElementById("musicStatus");

let musicStarted = false;

backgroundMusic.volume = 0.25;
candleSound.volume = 0.65;
celebrationSound.volume = 0.7;

// Start background music after the visitor enters the experience.
async function startBackgroundMusic() {
    if (musicStarted) return;

    try {
        await backgroundMusic.play();

        musicStarted = true;
        musicToggle.textContent = "Ⅱ";
        musicStatus.textContent = "Birthday Music Playing";
    } catch (error) {
        console.warn("Music playback could not start:", error);
        musicStatus.textContent = "Tap Play for Music";
    }
}

// Play or pause background music.
musicToggle.addEventListener("click", async () => {
    if (backgroundMusic.paused) {
        try {
            await backgroundMusic.play();
            musicStarted = true;
            musicToggle.textContent = "Ⅱ";
            musicStatus.textContent = "Birthday Music Playing";
        } catch (error) {
            console.warn("Unable to play music:", error);
        }
    } else {
        backgroundMusic.pause();
        musicToggle.textContent = "▶";
        musicStatus.textContent = "Music Paused";
    }
});

// Mute or unmute background music.
musicMute.addEventListener("click", () => {
    backgroundMusic.muted = !backgroundMusic.muted;

    musicMute.textContent = backgroundMusic.muted ? "🔇" : "🔊";
});

document.querySelectorAll("[data-audio-start]").forEach(button => {
    button.addEventListener("click", startBackgroundMusic);
});

// Sound effects.
function playSound(audioElement) {
    audioElement.currentTime = 0;
    audioElement.play().catch(error => {
        console.warn("Sound effect could not play:", error);
    });
}

// These events will be triggered by the cake interaction.
window.addEventListener("birthday:candles-blown-out", () => {
    playSound(candleSound);
});

window.addEventListener("birthday:wish-completed", () => {
    playSound(celebrationSound);
});

// Allow other JavaScript modules to start the music.
window.startBirthdayMusic = startBackgroundMusic;

