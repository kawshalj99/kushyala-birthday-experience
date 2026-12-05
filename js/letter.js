/* ========================================
   PHASE 6 - PERSONAL BIRTHDAY LETTER
======================================== */

const envelope = document.querySelector("#letterEnvelope");
const openButton = document.querySelector("#letterOpenButton");
const paper = document.querySelector("#letterPaper");
const buttonLabel = openButton?.querySelector("[data-i18n]");

if (envelope && openButton && paper) {
    openButton.addEventListener("click", () => {
        const isOpening = !envelope.classList.contains("is-open");

        envelope.classList.toggle("is-open", isOpening);
        paper.classList.toggle("is-visible", isOpening);
        openButton.setAttribute("aria-expanded", String(isOpening));
        paper.setAttribute("aria-hidden", String(!isOpening));

        if (buttonLabel) {
            buttonLabel.dataset.i18n = isOpening ? "closeLetter" : "openLetter";
            // Read the selected language from the active language button.
            const activeLanguage = document.querySelector(".language-button.active")?.dataset.language || "en";
            import("./translations.js").then(({ translations }) => {
                buttonLabel.textContent = translations[activeLanguage][buttonLabel.dataset.i18n];
            });
        }
    });
}

console.log("Birthday letter initialized successfully!");
