
/* ========================================
   PHASE 5 - FAMILY MEMORY GALLERY
======================================== */

const memoryCards = document.querySelectorAll(".memory-card");
const photoButtons = document.querySelectorAll(".memory-image-button");

const viewer = document.querySelector("#photoViewer");
const viewerImage = document.querySelector("#viewerImage");
const viewerTitle = document.querySelector("#viewerTitle");
const viewerDescription = document.querySelector("#viewerDescription");
const viewerCounter = document.querySelector("#viewerCounter");

const closeButton = document.querySelector("#viewerClose");
const previousButton = document.querySelector("#viewerPrevious");
const nextButton = document.querySelector("#viewerNext");

let currentPhotoIndex = 0;
let previousFocusedElement = null;
let touchStartX = 0;

const galleryPhotos = Array.from(memoryCards).map((card) => {

    const image = card.querySelector("img");

    return {
        image: image.src,
        title: card.querySelector("h3").textContent,
        description: card.querySelector("p").textContent,
        alt: image.alt
    };

});


// ========================================
// 1. OPEN PHOTO VIEWER
// ========================================

function openViewer(index) {

    if (index < 0 || index >= galleryPhotos.length) {
        return;
    }

    currentPhotoIndex = index;

    previousFocusedElement = document.activeElement;

    updateViewer();

    viewer.hidden = false;
    viewer.setAttribute("aria-hidden", "false");

    document.body.classList.add("viewer-open");

    closeButton.focus();

}


// ========================================
// 2. UPDATE VIEWER CONTENT
// ========================================

function updateViewer() {

    const photo = galleryPhotos[currentPhotoIndex];
    const card = memoryCards[currentPhotoIndex];

    viewerImage.src = photo.image;
    viewerImage.alt = photo.alt;

    viewerTitle.textContent = card.querySelector("h3").textContent;
    viewerDescription.textContent = card.querySelector("p").textContent;

    viewerCounter.textContent =
        `${currentPhotoIndex + 1} / ${galleryPhotos.length}`;

}


// ========================================
// 3. CLOSE PHOTO VIEWER
// ========================================

function closeViewer() {

    viewer.hidden = true;
    viewer.setAttribute("aria-hidden", "true");

    viewerImage.src = "";

    document.body.classList.remove("viewer-open");

    if (previousFocusedElement) {
        previousFocusedElement.focus();
    }

}


// ========================================
// 4. NEXT PHOTO
// ========================================

function showNextPhoto() {

    currentPhotoIndex =
        (currentPhotoIndex + 1) % galleryPhotos.length;

    updateViewer();

}


// ========================================
// 5. PREVIOUS PHOTO
// ========================================

function showPreviousPhoto() {

    currentPhotoIndex =
        (currentPhotoIndex - 1 + galleryPhotos.length)
        % galleryPhotos.length;

    updateViewer();

}


// ========================================
// 6. CONNECT PHOTO BUTTONS
// ========================================

photoButtons.forEach((button) => {

    button.addEventListener("click", () => {

        const index = Number(button.dataset.photoIndex);

        openViewer(index);

    });

});


// ========================================
// 7. VIEWER BUTTONS
// ========================================

closeButton.addEventListener("click", closeViewer);

nextButton.addEventListener("click", showNextPhoto);

previousButton.addEventListener("click", showPreviousPhoto);


// ========================================
// 8. CLICK OUTSIDE IMAGE TO CLOSE
// ========================================

viewer.addEventListener("click", (event) => {

    if (event.target === viewer) {
        closeViewer();
    }

});


// ========================================
// 9. KEYBOARD CONTROLS
// ========================================

document.addEventListener("keydown", (event) => {

    if (viewer.hidden) {
        return;
    }

    if (event.key === "Escape") {
        closeViewer();
    }

    if (event.key === "ArrowRight") {
        showNextPhoto();
    }

    if (event.key === "ArrowLeft") {
        showPreviousPhoto();
    }

});


// ========================================
// 10. MOBILE SWIPE CONTROLS
// ========================================

viewer.addEventListener("touchstart", (event) => {

    touchStartX = event.changedTouches[0].screenX;

}, { passive: true });

viewer.addEventListener("touchend", (event) => {

    const touchEndX = event.changedTouches[0].screenX;
    const difference = touchEndX - touchStartX;

    if (Math.abs(difference) < 50) {
        return;
    }

    if (difference < 0) {
        showNextPhoto();
    } else {
        showPreviousPhoto();
    }

}, { passive: true });


// ========================================
// 11. MISSING PHOTO FALLBACK
// ========================================

memoryCards.forEach((card) => {

    const image = card.querySelector("img");

    image.addEventListener("error", () => {

    card.classList.add("photo-missing");

    const button = card.querySelector(".memory-image-button");

    button.disabled = true;
    button.setAttribute("aria-label", "Photo not available");

});

});


// ========================================
// 12. STARTUP
// ========================================

console.log(
    `Family memory gallery initialized with ${galleryPhotos.length} photo slots.`
);
