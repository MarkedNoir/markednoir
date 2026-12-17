// =========================================================
// 1. NAVBAR SCROLL, MOBILE MENU & SCROLL INDICATOR
// =========================================================
const navbar = document.getElementById("navbar");
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const navLinks = document.getElementById("navLinks");
const heroFooter = document.querySelector(".hero-footer"); // Grabs the scroll arrow container

window.addEventListener("scroll", () => {
  // Navbar background change
  if (window.scrollY > 40) {
    navbar.classList.add("scrolled");
  } else {
    navbar.classList.remove("scrolled");
  }

  // Fade out scroll indicator arrow
  if (heroFooter) {
    if (window.scrollY > 100) {
      heroFooter.style.opacity = "0";
      heroFooter.style.pointerEvents = "none"; // Prevents clicking when invisible
    } else {
      heroFooter.style.opacity = "1";
      heroFooter.style.pointerEvents = "auto";
    }
  }
});

mobileMenuBtn.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});

// Close mobile menu when a link is clicked
document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
  });
});

// =========================================================
// 3. GALLERY CATEGORY FILTERING
// =========================================================
const filterButtons = document.querySelectorAll(".filter-btn[data-filter]");
const galleryCards = document.querySelectorAll(".gallery-card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selectedCategory = button.getAttribute("data-filter");

    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");

    galleryCards.forEach((card) => {
      const cardCategory = card.getAttribute("data-category");
      if (selectedCategory === "all" || cardCategory === selectedCategory) {
        card.classList.remove("hidden");
      } else {
        card.classList.add("hidden");
      }
    });
  });
});

// =========================================================
// 4. FULL-SCREEN LIGHTBOX & SLIDESHOW VIEWER
// =========================================================
const lightbox = document.getElementById("lightbox");
const lightboxImageContainer = document.getElementById("lightboxImageContainer");
const lightboxTitle = document.getElementById("lightboxTitle");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxBottomBar = document.querySelector(".lightbox-bottom-bar");

const playAllBtn = document.getElementById("playAllBtn");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");
const lightboxPlayToggle = document.getElementById("lightboxPlayToggle");

let visibleCards = [];
let currentIndex = 0;
let isPlaying = false;
let slideInterval = null;
let isAnimating = false;
let controlsTimeout = null;
const SLIDE_TIME = 4500;
const CONTROLS_HIDE_DELAY = 3000;

function updateVisibleCards() {
  visibleCards = Array.from(galleryCards).filter((card) => !card.classList.contains("hidden"));
}

// --- Auto-Hide Controls ---
function resetControlsTimer() {
  clearTimeout(controlsTimeout);
  if (!lightbox.classList.contains("open")) return;

  controlsTimeout = setTimeout(() => {
    // Keep the bar visible if a desktop cursor is resting directly on it
    if (lightboxBottomBar && lightboxBottomBar.matches(":hover")) return;
    lightbox.classList.add("controls-hidden");
  }, CONTROLS_HIDE_DELAY);
}

function showControls() {
  lightbox.classList.remove("controls-hidden");
  resetControlsTimer();
}

function hideControls() {
  clearTimeout(controlsTimeout);
  lightbox.classList.add("controls-hidden");
}

// Rotate landscape photos 90deg on portrait phones so they fill the whole screen
function applySmartOrientation(img) {
  const isPortraitPhone = window.innerWidth < window.innerHeight && window.innerWidth <= 768;
  const isLandscapePhoto = img.naturalWidth > img.naturalHeight;

  if (isPortraitPhone && isLandscapePhoto) {
    img.classList.add("rotated-landscape");
  } else {
    img.classList.remove("rotated-landscape");
  }
}

// Re-check orientation if the user physically rotates their phone
window.addEventListener("resize", () => {
  if (!lightbox.classList.contains("open")) return;
  lightboxImageContainer.querySelectorAll(".lightbox-layer").forEach(applySmartOrientation);
});

function enterFullscreen() {
  if (lightbox.requestFullscreen) {
    lightbox.requestFullscreen().catch(() => {});
  } else if (lightbox.webkitRequestFullscreen) {
    lightbox.webkitRequestFullscreen();
  }
}

function exitFullscreen() {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  } else if (document.webkitFullscreenElement) {
    document.webkitExitFullscreen();
  }
}

function showPhoto(index, direction = "next") {
  if (visibleCards.length === 0 || isAnimating) return;

  const isOpening = !lightbox.classList.contains("open");
  currentIndex = (index + visibleCards.length) % visibleCards.length;
  const card = visibleCards[currentIndex];

  const newImg = document.createElement("img");
  newImg.className = "lightbox-layer";

  if (isOpening) {
    newImg.classList.add("card-center");
  } else {
    newImg.classList.add(direction === "next" ? "card-off-right" : "card-off-left");
  }

  newImg.src = card.getAttribute("data-src");
  lightboxTitle.textContent = card.getAttribute("data-title");

  newImg.onload = () => {
    applySmartOrientation(newImg);

    const oldImages = Array.from(lightboxImageContainer.children);
    lightboxImageContainer.appendChild(newImg);

    if (isOpening) return;

    isAnimating = true;
    void newImg.offsetWidth;

    newImg.classList.remove("card-off-right", "card-off-left");
    newImg.classList.add("card-center");

    oldImages.forEach((img) => {
      img.classList.add("card-exit-fade");
    });

    setTimeout(() => {
      oldImages.forEach((img) => img.remove());
      isAnimating = false;
    }, 900);
  };

  // Preload next photo silently
  const nextIndex = (currentIndex + 1) % visibleCards.length;
  const preloadImg = new Image();
  preloadImg.src = visibleCards[nextIndex].getAttribute("data-src");
}

function openLightboxAt(index, autoplay = false) {
  updateVisibleCards();
  if (visibleCards.length === 0) return;

  showPhoto(index, "next");
  lightbox.classList.add("open");
  document.body.style.overflow = "hidden";
  enterFullscreen();
  showControls();

  if (autoplay) startSlideshow();
  else stopSlideshow();
}

function startSlideshow() {
  isPlaying = true;
  lightboxPlayToggle.innerHTML = "&#10074;&#10074;";
  clearInterval(slideInterval);
  slideInterval = setInterval(() => {
    showPhoto(currentIndex + 1, "next");
  }, SLIDE_TIME);
}

function stopSlideshow() {
  isPlaying = false;
  lightboxPlayToggle.innerHTML = "&#9654;";
  clearInterval(slideInterval);
}

function closeLightbox() {
  clearTimeout(controlsTimeout);
  lightbox.classList.remove("open", "controls-hidden");
  document.body.style.overflow = "";
  stopSlideshow();
  exitFullscreen();
  setTimeout(() => {
    lightboxImageContainer.innerHTML = "";
    isAnimating = false;
  }, 300);
}

// --- Event Listeners ---
galleryCards.forEach((card) => {
  card.addEventListener("click", () => {
    updateVisibleCards();
    const clickedIndex = visibleCards.indexOf(card);
    openLightboxAt(clickedIndex, false);
  });
});

playAllBtn.addEventListener("click", () => {
  openLightboxAt(0, true);
});

// Tap or click the photo to toggle controls immediately
lightboxImageContainer.addEventListener("click", () => {
  if (lightbox.classList.contains("controls-hidden")) {
    showControls();
  } else {
    hideControls();
  }
});

// Reveal controls on real mouse movement (ignores touch ghost events)
lightbox.addEventListener("pointermove", (event) => {
  if (event.pointerType === "mouse" && lightbox.classList.contains("open")) {
    showControls();
  }
});

// Restart fade countdown once the cursor moves off the bottom bar
if (lightboxBottomBar) {
  lightboxBottomBar.addEventListener("mouseleave", resetControlsTimer);
}

lightboxPrev.addEventListener("click", (event) => {
  event.stopPropagation();
  stopSlideshow();
  resetControlsTimer();
  showPhoto(currentIndex - 1, "prev");
});

lightboxNext.addEventListener("click", (event) => {
  event.stopPropagation();
  stopSlideshow();
  resetControlsTimer();
  showPhoto(currentIndex + 1, "next");
});

lightboxPlayToggle.addEventListener("click", (event) => {
  event.stopPropagation();
  resetControlsTimer();
  if (isPlaying) stopSlideshow();
  else startSlideshow();
});

lightboxClose.addEventListener("click", closeLightbox);

// Sync if the user presses Escape to exit native fullscreen
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement && lightbox.classList.contains("open")) {
    closeLightbox();
  }
});

document.addEventListener("keydown", (event) => {
  if (!lightbox.classList.contains("open")) return;
  if (event.key === "Escape") closeLightbox();
  else if (event.key === "ArrowRight") {
    stopSlideshow();
    showPhoto(currentIndex + 1, "next");
  } else if (event.key === "ArrowLeft") {
    stopSlideshow();
    showPhoto(currentIndex - 1, "prev");
  } else if (event.key === " ") {
    event.preventDefault();
    if (isPlaying) stopSlideshow();
    else startSlideshow();
  }
});

// --- Touch Swipe Navigation (Left/Up = Next, Right/Down = Prev) ---
let touchStartX = 0;
let touchStartY = 0;
let touchEndX = 0;
let touchEndY = 0;
let isPinching = false;
const SWIPE_THRESHOLD = 50;

lightbox.addEventListener(
  "touchstart",
  (event) => {
    if (event.touches.length > 1) {
      isPinching = true;
    } else {
      isPinching = false;
      touchStartX = event.changedTouches[0].clientX;
      touchStartY = event.changedTouches[0].clientY;
    }
  },
  { passive: true },
);

lightbox.addEventListener(
  "touchend",
  (event) => {
    if (isPinching) {
      if (event.touches.length === 0) isPinching = false;
      return;
    }
    touchEndX = event.changedTouches[0].clientX;
    touchEndY = event.changedTouches[0].clientY;
    handleSwipeGesture();
  },
  { passive: true },
);

function handleSwipeGesture() {
  // Pause swipe navigation while the user is pinch-zoomed in to inspect detail
  if (window.visualViewport && window.visualViewport.scale > 1.05) return;

  const diffX = touchEndX - touchStartX;
  const diffY = touchEndY - touchStartY;

  // Whichever axis got the longer drag wins
  const primaryDiff = Math.abs(diffX) > Math.abs(diffY) ? diffX : diffY;

  if (Math.abs(primaryDiff) < SWIPE_THRESHOLD) return;

  stopSlideshow();

  if (primaryDiff < 0) {
    // Swiped Left or Up -> Next photo
    showPhoto(currentIndex + 1, "next");
  } else {
    // Swiped Right or Down -> Previous photo
    showPhoto(currentIndex - 1, "prev");
  }
}

// =========================================================
// 5. EMAIL COPY & CONTACT FORM (markednoir@gmail.com)
// =========================================================
const STUDIO_EMAIL = "markednoir@gmail.com";
const copyEmailBtn = document.getElementById("copyEmailBtn");
const contactForm = document.getElementById("contactForm");
const formFeedback = document.getElementById("formFeedback");

copyEmailBtn.addEventListener("click", () => {
  navigator.clipboard.writeText(STUDIO_EMAIL).then(() => {
    copyEmailBtn.textContent = "Copied!";
    setTimeout(() => {
      copyEmailBtn.textContent = "Copy Email Address";
    }, 2000);
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("senderName").value.trim();
  const email = document.getElementById("senderEmail").value.trim();
  const subjectType = document.getElementById("inquiryType").value;
  const message = document.getElementById("senderMessage").value.trim();

  const subject = encodeURIComponent(`${subjectType} — from ${name}`);
  const body = encodeURIComponent(`Name: ${name}\nReply Email: ${email}\nInquiry: ${subjectType}\n\nMessage:\n${message}`);

  // Opens user's email program addressed to markednoir@gmail.com
  window.location.href = `mailto:${STUDIO_EMAIL}?subject=${subject}&body=${body}`;
  formFeedback.textContent = "Opening your email app addressed to markednoir@gmail.com...";
});

// =========================================================
// 6. CLOSE MOBILE MENU ON OUTSIDE CLICK
// =========================================================
document.addEventListener("click", (event) => {
  // First, check if the menu is actually open
  if (navLinks.classList.contains("open")) {
    // Check if the click happened OUTSIDE the menu AND outside the hamburger button
    if (!navLinks.contains(event.target) && !mobileMenuBtn.contains(event.target)) {
      navLinks.classList.remove("open");
    }
  }
});

// =========================================================
// 7. DELETE WHEN PORTRAITS ARE AVAILABLE HERE AND CSS AND HTML
// =========================================================
const portraitsBtn = document.getElementById("portraitsBtn");
const toast = document.getElementById("toastNotification");
let toastTimeout;

portraitsBtn.addEventListener("click", () => {
  // Clear any active dismiss timer
  clearTimeout(toastTimeout);

  // Show the toast
  toast.classList.add("is-visible");

  // Auto-hide after 3 seconds
  toastTimeout = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 3000);
});
