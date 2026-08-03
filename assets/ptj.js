/*==================== NAV MENU ====================*/
const navMenu = document.getElementById("nav-menu");
const navToggle = document.getElementById("nav-toggle");
const navClose = document.getElementById("nav-close");

if (navToggle) navToggle.addEventListener("click", () => navMenu.classList.add("show-menu"));
if (navClose) navClose.addEventListener("click", () => navMenu.classList.remove("show-menu"));

const navLinks = document.querySelectorAll(".nav__link");
navLinks.forEach(n => n.addEventListener("click", () => navMenu.classList.remove("show-menu")));

/*==================== SCROLL ACTIVE LINK ====================*/
const sections = document.querySelectorAll("section[id]");
function scrollActive() {
  const scrollY = window.pageYOffset;
  sections.forEach(current => {
    const sectionHeight = current.offsetHeight;
    const sectionTop = current.offsetTop - 80;
    const sectionId = current.getAttribute("id");
    const link = document.querySelector(`.nav__menu a[href*=${sectionId}]`);
    if (link) {
      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        link.classList.add("active-link");
      } else {
        link.classList.remove("active-link");
      }
    }
  });
}
window.addEventListener("scroll", scrollActive);

/*==================== SCROLL UP ====================*/
function scrollUp() {
  const scrollUpBtn = document.getElementById("scroll-up");
  if (scrollUpBtn) {
    if (this.scrollY >= 560) scrollUpBtn.classList.add("show-scroll");
    else scrollUpBtn.classList.remove("show-scroll");
  }
}
window.addEventListener("scroll", scrollUp);

/*==================== DARK / LIGHT THEME ====================*/
const themeButton = document.getElementById("theme-button");
const darkTheme = "dark-theme";
const iconTheme = "uil-sun";
const selectedTheme = localStorage.getItem("selected-theme");
const selectedIcon = localStorage.getItem("selected-icon");

const getCurrentTheme = () => document.body.classList.contains(darkTheme) ? "dark" : "light";
const getCurrentIcon = () => themeButton.classList.contains(iconTheme) ? "uil-moon" : "uil-sun";

if (selectedTheme) {
  document.body.classList[selectedTheme === "dark" ? "add" : "remove"](darkTheme);
  themeButton.classList[selectedIcon === "uil-moon" ? "add" : "remove"](iconTheme);
}

if (themeButton) {
  themeButton.addEventListener("click", () => {
    document.body.classList.toggle(darkTheme);
    themeButton.classList.toggle(iconTheme);
    localStorage.setItem("selected-theme", getCurrentTheme());
    localStorage.setItem("selected-icon", getCurrentIcon());
    updateParticleColor();
  });
}

/*==================== TYPEWRITER EFFECT ====================*/
// Uses CMS roles if loaded by content-loader.js, otherwise uses defaults
let roles = window._cmsRoles || ["IT Student", "Web Developer", "Data Science Enthusiast", "Problem Solver"];
let roleIndex = 0, charIndex = 0, isDeleting = false;
const typewriterEl = document.getElementById("typewriter");

// Allow content-loader.js to update roles after this script runs
window._setTypewriterRoles = function(newRoles) {
  if (Array.isArray(newRoles) && newRoles.length > 0) {
    roles = newRoles;
    roleIndex = 0;
    charIndex = 0;
    isDeleting = false;
  }
};

function type() {
  if (!typewriterEl) return;
  const currentRole = roles[roleIndex];
  if (isDeleting) {
    typewriterEl.textContent = currentRole.slice(0, charIndex - 1);
    charIndex--;
  } else {
    typewriterEl.textContent = currentRole.slice(0, charIndex + 1);
    charIndex++;
  }
  let speed = isDeleting ? 60 : 100;
  if (!isDeleting && charIndex === currentRole.length) {
    speed = 2000;
    isDeleting = true;
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false;
    roleIndex = (roleIndex + 1) % roles.length;
    speed = 400;
  }
  setTimeout(type, speed);
}
type();

/*==================== SKILLS ACCORDION ====================*/
const skillsCards = document.querySelectorAll(".skills__card");
skillsCards.forEach(card => {
  const header = card.querySelector(".skills__header");
  if (header) {
    header.addEventListener("click", () => {
      const isOpen = card.classList.contains("skills__open");
      skillsCards.forEach(c => {
        c.classList.remove("skills__open");
        c.classList.add("skills__close");
      });
      if (!isOpen) {
        card.classList.add("skills__open");
        card.classList.remove("skills__close");
        animateSkillBars(card);
      }
    });
  }
});

function animateSkillBars(card) {
  const bars = card.querySelectorAll(".skills__bar-fill");
  bars.forEach(bar => {
    const target = bar.getAttribute("data-width");
    setTimeout(() => { bar.style.width = target; }, 50);
  });
}

/*==================== SERVICES MODAL ====================*/
const modalViews = document.querySelectorAll(".services__modal");
const modalBtns = document.querySelectorAll(".services__button, .qual__detail-btn");
const modalCloses = document.querySelectorAll(".services__modal-close");

modalBtns.forEach((btn, i) => {
  btn.addEventListener("click", () => {
    if (modalViews[i]) modalViews[i].classList.add("active-modal");
  });
});
modalCloses.forEach(close => {
  close.addEventListener("click", () => {
    modalViews.forEach(v => v.classList.remove("active-modal"));
  });
});
modalViews.forEach(modal => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modalViews.forEach(v => v.classList.remove("active-modal"));
  });
});

/*==================== SCROLL REVEAL ====================*/
const revealElements = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");
window.revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      const bars = entry.target.querySelectorAll(".skills__bar-fill");
      bars.forEach(bar => {
        const target = bar.getAttribute("data-width");
        setTimeout(() => { bar.style.width = target; }, 200);
      });
    }
  });
}, { threshold: 0.1 });
revealElements.forEach(el => window.revealObserver.observe(el));

/*==================== PARTICLE BACKGROUND ====================*/
const bgCanvas = document.getElementById("bg-canvas");
let particleColor = [127, 127, 127];

function getParticleColor() {
  const style = getComputedStyle(document.body);
  const val = style.getPropertyValue("--particle-color").trim();
  return val ? val.split(",").map(v => parseInt(v.trim())) : [127, 127, 127];
}



function updateParticleColor() {
  particleColor = getParticleColor();
}

if (bgCanvas) {
  const ctx = bgCanvas.getContext("2d");
  let width = window.innerWidth, height = window.innerHeight;
  bgCanvas.width = width;
  bgCanvas.height = height;

  window.addEventListener("resize", () => {
    width = window.innerWidth;
    height = window.innerHeight;
    bgCanvas.width = width;
    bgCanvas.height = height;
  });

  let mouse = { x: width / 2, y: height / 2 };
  window.addEventListener("mousemove", e => { mouse.x = e.clientX; mouse.y = e.clientY; });

  const PARTICLE_COUNT = 16;
  const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.8,
    vy: (Math.random() - 0.5) * 0.8,
    radius: 1.5 + Math.random() * 2,
    opacity: 0.3 + Math.random() * 0.4,
  }));

  function drawParticles() {
    ctx.clearRect(0, 0, width, height);
    particleColor = getParticleColor();
    const [r, g, b] = particleColor;

    particles.forEach(p => {
      const dx = mouse.x - p.x, dy = mouse.y - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 150) {
        p.vx += (dx / dist) * 0.04;
        p.vy += (dy / dist) * 0.04;
      }
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.95;
      p.vy *= 0.95;
      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r},${g},${b},${p.opacity})`;
      ctx.fill();
    });

    // Draw connecting lines between nearby particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(${r},${g},${b},${0.12 * (1 - d / 120)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(drawParticles);
  }
  drawParticles();
}

/*==================== EMAILJS CONTACT FORM ====================*/
(function () {
  emailjs.init("YOUR_PUBLIC_KEY"); // Replace with your EmailJS public key
})();

const contactForm = document.getElementById("contact-form");
const formToast = document.getElementById("form-toast");

if (contactForm) {
  contactForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const btn = contactForm.querySelector(".form__submit");
    btn.textContent = "Sending...";
    btn.disabled = true;

    emailjs.sendForm("YOUR_SERVICE_ID", "YOUR_TEMPLATE_ID", contactForm)
      .then(() => {
        formToast.className = "form__toast form__toast--success";
        formToast.textContent = "✓ Message sent successfully! I'll get back to you soon.";
        contactForm.reset();
      })
      .catch(() => {
        formToast.className = "form__toast form__toast--error";
        formToast.textContent = "✕ Failed to send. Please email me directly at madeshs1007@gmail.com";
      })
      .finally(() => {
        btn.textContent = "Send Message";
        btn.disabled = false;
        setTimeout(() => { formToast.className = "form__toast"; }, 6000);
      });
  });
}