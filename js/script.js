// Add scrolled class to navbar on page scroll
const navbar = document.querySelector(".et-navbar");
window.addEventListener("scroll", () => {
    if (window.scrollY > 24) {
        navbar.classList.add("scrolled");
    } else {
        navbar.classList.remove("scrolled");
    }
});

// Close Bootstrap offcanvas drawer smoothly when a nav link is clicked on mobile
const mobileNavDrawerEl = document.getElementById("mobileNavDrawer");
const navLinks = document.querySelectorAll("#mobileNavDrawer .nav-link");

navLinks.forEach((link) => {
    link.addEventListener("click", () => {
        if (window.innerWidth < 992 && mobileNavDrawerEl) {
            const offcanvasInstance = bootstrap.Offcanvas.getInstance(mobileNavDrawerEl);
            if (offcanvasInstance) {
                offcanvasInstance.hide();
            }
        }
    });
});

// Initialize Swiper (fixed grabCursor and slidesPerView typos)
const swiper = new Swiper(".slider-wrapper", {
    loop: true,
    grabCursor: true,
    spaceBetween: 24,

    pagination: {
        el: ".swiper-pagination",
        clickable: true,
        dynamicBullets: true,
    },

    navigation: {
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev",
    },

    breakpoints: {
        0: {
            slidesPerView: 1,
        },
        768: {
            slidesPerView: 2,
        },
        1024: {
            slidesPerView: 3,
        },
    },
});

// Helper for Bootstrap Toast notifications
function showToast(message) {
    const toastEl = document.getElementById("etToast");
    const toastBody = document.getElementById("etToastBody");
    if (!toastEl || !toastBody) return;
    toastBody.textContent = message;
    const toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 3500 });
    toast.show();
}

// Pre-fill Order Modal with clicked drink
const orderModalEl = document.getElementById("orderModal");
const orderTitleSpan = document.getElementById("selectedDrinkTitle");
const orderDrinkRadios = document.querySelectorAll('input[name="orderDrink"]');

orderDrinkRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
        if (radio.checked && orderTitleSpan) {
            orderTitleSpan.textContent = radio.value;
        }
    });
});

if (orderModalEl) {
    orderModalEl.addEventListener("show.bs.modal", (event) => {
        const triggerBtn = event.relatedTarget;
        const drink = triggerBtn ? triggerBtn.getAttribute("data-drink") : "Coffee";
        if (orderTitleSpan && drink) orderTitleSpan.textContent = drink;
        orderDrinkRadios.forEach((radio) => {
            radio.checked = radio.value === drink;
        });
    });
}

const orderForm = document.getElementById("orderForm");
if (orderForm) {
    orderForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const selectedRadio = document.querySelector('input[name="orderDrink"]:checked');
        const drink = selectedRadio ? selectedRadio.value : "Coffee";
        const customer = document.getElementById("orderCustomerName").value.trim();
        const modalInstance = bootstrap.Modal.getInstance(orderModalEl);
        if (modalInstance) modalInstance.hide();
        orderForm.reset();
        showToast(`Order received: ${drink} for ${customer}.`);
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
        showToast("ส่งข้อความเรียบร้อยแล้ว ทีมงาน ET Coffee จะติดต่อกลับโดยเร็วครับ!");
    });
}
