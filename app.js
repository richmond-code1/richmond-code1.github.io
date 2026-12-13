// 1. Dark Mode Toggle
const themeToggle = document.getElementById("theme-toggle");
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  themeToggle.textContent = document.body.classList.contains("dark-mode") ? "☀️" : "🌙";
});

// 2. Mobile Navigation Hamburger Toggle
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("active");
});

// 3. Sign In / Sign Up / Guest (saved in the browser with localStorage)
const guestBtn = document.getElementById("guest-btn");
const authModal = document.getElementById("auth-modal");
const authForm = document.getElementById("auth-form");
const authName = document.getElementById("auth-name");
const authEmail = document.getElementById("auth-email");
const authPassword = document.getElementById("auth-password");
const heroGreeting = document.getElementById("hero-greeting");
let signUpMode = false;

// Greeting depends on the time of day (Kapampangan/Filipino style)
function timeGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Mayap a abak";      // good morning
  if (h < 18) return "Mayap a gatpanapun"; // good afternoon
  return "Mayap a bengi";                  // good evening
}

function currentUser() {
  try { return localStorage.getItem("mkk-user") || "Guest"; } catch (e) { return "Guest"; }
}

function refreshGreeting() {
  const user = currentUser();
  guestBtn.textContent = `👤 ${user}`;
  heroGreeting.textContent = `${timeGreeting()}, ${user}! Welcome to Mon's Kapampangan Kitchen. Mekeni, mangan tana! 🍲`;
}

function setAuthMode(signUp) {
  signUpMode = signUp;
  authName.classList.toggle("hidden", !signUp);
  document.getElementById("auth-title").textContent = signUp ? "Create Account" : "Welcome Back!";
  document.getElementById("auth-subtitle").textContent = signUp ? "Join us and order your favorite Kapampangan dishes." : "Sign in and enjoy the taste of home.";
  document.getElementById("auth-submit").textContent = signUp ? "Sign Up" : "Sign In";
  document.getElementById("auth-switch-text").textContent = signUp ? "Already have an account?" : "Don't have an account?";
  document.getElementById("auth-switch-link").textContent = signUp ? "Sign In" : "Sign Up";
}

guestBtn.addEventListener("click", () => {
  if (currentUser() !== "Guest") {
    if (confirm(`Sign out ${currentUser()}?`)) {
      try { localStorage.removeItem("mkk-user"); } catch (e) {}
      refreshGreeting();
    }
    return;
  }
  setAuthMode(false);
  authModal.classList.add("open");
});

document.getElementById("auth-switch-link").addEventListener("click", (e) => {
  e.preventDefault();
  setAuthMode(!signUpMode);
});

authForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = authEmail.value.trim();
  const name = (signUpMode && authName.value.trim()) || email.split("@")[0];
  try { localStorage.setItem("mkk-user", name); } catch (err) {}
  authForm.reset();
  authModal.classList.remove("open");
  refreshGreeting();
});

document.getElementById("close-auth-modal").addEventListener("click", () => authModal.classList.remove("open"));
document.getElementById("continue-guest").addEventListener("click", () => authModal.classList.remove("open"));
refreshGreeting();

// 4. Menu Category Filter
const filterBtns = document.querySelectorAll(".filter-btn");
const menuItems = document.querySelectorAll(".menu-item");
const menuCount = document.getElementById("menu-count");

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const filter = btn.getAttribute("data-filter");
    let visibleCount = 0;

    menuItems.forEach((item) => {
      if (filter === "all" || item.getAttribute("data-category") === filter) {
        item.style.display = "flex";
        visibleCount++;
      } else {
        item.style.display = "none";
      }
    });

    menuCount.textContent = `Showing ${visibleCount} Kapampangan menu item${visibleCount === 1 ? "" : "s"}`;
  });
});

// 5. Interactive Order Modal & Price Calculator
const orderModal = document.getElementById("order-modal");
const confirmModal = document.getElementById("confirm-modal");
const orderBtns = document.querySelectorAll(".order-btn");
const modalDishName = document.getElementById("modal-dish-name");
const orderQtyInput = document.getElementById("order-qty");
const modalTotalPrice = document.getElementById("modal-total-price");

let currentDishPrice = 0;
let currentDishName = "";

function updateTotal() {
  const qty = parseInt(orderQtyInput.value) || 1;
  modalTotalPrice.textContent = `₱${currentDishPrice * qty}`;
}

orderBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentDishName = btn.getAttribute("data-name");
    currentDishPrice = parseInt(btn.getAttribute("data-price"));

    modalDishName.textContent = `${currentDishName} (₱${currentDishPrice})`;
    orderQtyInput.value = 1;
    updateTotal();
    orderModal.classList.add("open");
  });
});

orderQtyInput.addEventListener("input", updateTotal);

document.getElementById("close-order-modal").addEventListener("click", () => {
  orderModal.classList.remove("open");
});

// Confirm Order -> Show Order Receipt Popup
document.getElementById("confirm-order-btn").addEventListener("click", () => {
  const qty = parseInt(orderQtyInput.value) || 1;
  const orderType = document.querySelector('input[name="order-type"]:checked').value;
  const randomOrderNum = Math.floor(1000 + Math.random() * 9000);

  document.getElementById("order-ref").textContent = `Order #MK-${randomOrderNum}`;
  document.getElementById("order-summary-text").textContent =
    `${qty}x ${currentDishName} (${orderType}). Total: ₱${currentDishPrice * qty}. Dakal a salamat!`;

  orderModal.classList.remove("open");
  confirmModal.classList.add("open");
});

document.getElementById("close-confirm-modal").addEventListener("click", () => {
  confirmModal.classList.remove("open");
});

document.getElementById("done-btn").addEventListener("click", () => {
  confirmModal.classList.remove("open");
});

// 6. Contact Form Submission
const contactForm = document.getElementById("contact-form");
const contactFeedback = document.getElementById("contact-feedback");

contactForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const senderName = document.getElementById("sender-name").value.trim();
  contactFeedback.textContent = `Dakal a salamat, ${senderName}! Your message has been sent.`;
  contactForm.reset();
});

// 7. Food photo fallback: if a photo is missing, show a dish emoji instead (never a wrong photo)
document.querySelectorAll(".food-img img").forEach((img) => {
  const useFallback = () => {
    const backups = (img.getAttribute("data-fallback") || "").split(" ").filter(Boolean);
    if (backups.length) {    // try the next photo link in the list
      img.setAttribute("data-fallback", backups.slice(1).join(" "));
      img.src = backups[0];
    } else {                 // no photo at all -> show the dish emoji
      img.parentElement.classList.add("no-photo");
    }
  };
  img.addEventListener("error", useFallback);
  if (img.complete && img.naturalWidth === 0) useFallback();
});

// 8. Close modals with the Escape key or by clicking the dark background
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    orderModal.classList.remove("open");
    confirmModal.classList.remove("open");
    authModal.classList.remove("open");
  }
});
[orderModal, confirmModal, authModal].forEach((modal) => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("open");
  });
});

// 9. Close the mobile menu after tapping a link
navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => navLinks.classList.remove("active"));
});

// 10. Highlight the nav link of the section you are viewing
const sections = document.querySelectorAll("header#home, main section[id]");
window.addEventListener("scroll", () => {
  let current = "home";
  sections.forEach((s) => { if (window.scrollY >= s.offsetTop - 120) current = s.id; });
  navLinks.querySelectorAll("a").forEach((a) => {
    a.classList.toggle("current", a.getAttribute("href") === "#" + current);
  });
});
