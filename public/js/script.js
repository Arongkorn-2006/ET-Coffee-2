// Close Bootstrap offcanvas drawer when a nav link is clicked on mobile
const mobileNavDrawerEl = document.getElementById("mobileNavDrawer");
document.querySelectorAll("#mobileNavDrawer .nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    if (window.innerWidth < 992 && mobileNavDrawerEl) {
      const instance = bootstrap.Offcanvas.getInstance(mobileNavDrawerEl);
      if (instance) instance.hide();
    }
  });
});

// Initialize Swiper for Testimonials
if (typeof Swiper !== "undefined" && document.querySelector(".slider-wrapper")) {
  new Swiper(".slider-wrapper", {
    loop: true,
    grabCursor: true,
    spaceBetween: 24,
    pagination: {
      el: ".swiper-pagination",
      clickable: true,
    },
    navigation: {
      nextEl: ".swiper-button-next",
      prevEl: ".swiper-button-prev",
    },
    breakpoints: {
      0: { slidesPerView: 1 },
      768: { slidesPerView: 2 },
      1024: { slidesPerView: 3 },
    },
  });
}

// Gallery Lightbox Modal
const galleryModalEl = document.getElementById("galleryModal");
if (galleryModalEl) {
  galleryModalEl.addEventListener("show.bs.modal", (event) => {
    const trigger = event.relatedTarget;
    if (!trigger) return;
    const imgSrc = trigger.getAttribute("data-img");
    const caption = trigger.getAttribute("data-caption") || "Gallery Preview";
    const modalImg = document.getElementById("galleryModalImage");
    const modalLabel = document.getElementById("galleryModalLabel");
    if (modalImg && imgSrc) modalImg.src = imgSrc;
    if (modalLabel) modalLabel.textContent = caption;
  });
}

document.querySelectorAll(".gallery-item").forEach((item) => {
  item.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      item.click();
    }
  });
});

// Contact form submit feedback
const contactForm = document.getElementById("contactForm");
if (contactForm) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    contactForm.reset();
    window.ETCoffee?.showToast(
      "ส่งข้อความเรียบร้อยแล้ว ทีมงาน ET Coffee จะติดต่อกลับโดยเร็วครับ!"
    );
  });
}
