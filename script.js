/* =====================================================
   PERSONAL PORTFOLIO — JAVASCRIPT
   ===================================================== */


/* ================= PAGE PRELOADER DISMISS ================= */

function dismissPreloader() {
    const preloader = document.getElementById("preloader");
    if (preloader && !preloader.classList.contains("fade-out")) {
        preloader.classList.add("fade-out");
        setTimeout(() => {
            if (preloader.parentNode) preloader.remove();
        }, 600);
    }
}

if (document.readyState === "complete") {
    setTimeout(dismissPreloader, 600);
} else {
    window.addEventListener("load", () => setTimeout(dismissPreloader, 600));
}
// Absolute fail-safe so preloader never blocks the screen
setTimeout(dismissPreloader, 1800);


/* ================= REACT BITS GOOEYNAV COMPONENT PHYSICS ================= */

const gooeyContainer = document.getElementById("mainGooeyNav");
const gooeyNavList = document.getElementById("gooeyNavList");
const gooeyFilter = document.getElementById("gooeyFilter");
const gooeyText = document.getElementById("gooeyText");
const gooeyNavItems = gooeyNavList ? gooeyNavList.querySelectorAll("li") : [];

const gooeyColorsArray = [1, 2, 3, 1, 2, 3, 1, 4];
const gooeyParticleCount = 15;
const gooeyDistances = [90, 10];
const gooeyParticleR = 100;
const gooeyAnimationTime = 600;
const gooeyTimeVariance = 300;

let currentGooeyIndex = 0;
let isProgrammaticScroll = false;

const noiseFn = (n = 1) => n / 2 - Math.random() * n;

const getGooeyXY = (distance, pointIndex, totalPoints) => {
    const angle = ((360 + noiseFn(8)) / totalPoints) * pointIndex * (Math.PI / 180);
    return [distance * Math.cos(angle), distance * Math.sin(angle)];
};

const createNavbarParticle = (i, t, d, r) => {
    let rotate = noiseFn(r / 10);
    return {
        start: getGooeyXY(d[0], gooeyParticleCount - i, gooeyParticleCount),
        end: getGooeyXY(d[1] + noiseFn(7), gooeyParticleCount - i, gooeyParticleCount),
        time: t,
        scale: 1 + noiseFn(0.2),
        color: gooeyColorsArray[Math.floor(Math.random() * gooeyColorsArray.length)],
        rotate: rotate > 0 ? (rotate + r / 20) * 10 : (rotate - r / 20) * 10
    };
};

const makeNavbarParticles = (element) => {
    const d = gooeyDistances;
    const r = gooeyParticleR;
    const bubbleTime = gooeyAnimationTime * 2 + gooeyTimeVariance;
    element.style.setProperty("--time", `${bubbleTime}ms`);

    for (let i = 0; i < gooeyParticleCount; i++) {
        const t = gooeyAnimationTime * 2 + noiseFn(gooeyTimeVariance * 2);
        const p = createNavbarParticle(i, t, d, r);
        element.classList.remove("active");

        setTimeout(() => {
            const particle = document.createElement("span");
            const point = document.createElement("span");
            particle.classList.add("particle");
            particle.style.setProperty("--start-x", `${p.start[0]}px`);
            particle.style.setProperty("--start-y", `${p.start[1]}px`);
            particle.style.setProperty("--end-x", `${p.end[0]}px`);
            particle.style.setProperty("--end-y", `${p.end[1]}px`);
            particle.style.setProperty("--time", `${p.time}ms`);
            particle.style.setProperty("--scale", `${p.scale}`);
            particle.style.setProperty("--color", `var(--color-${p.color}, #ff2a85)`);
            particle.style.setProperty("--rotate", `${p.rotate}deg`);

            point.classList.add("point");
            particle.appendChild(point);
            element.appendChild(particle);

            requestAnimationFrame(() => {
                element.classList.add("active");
            });

            setTimeout(() => {
                try {
                    element.removeChild(particle);
                } catch (err) {}
            }, t);
        }, 30);
    }
};

const updateGooeyEffectPosition = (element) => {
    if (!gooeyContainer || !gooeyFilter || !gooeyText || !element) return;
    const containerRect = gooeyContainer.getBoundingClientRect();
    const pos = element.getBoundingClientRect();

    const styles = {
        left: `${pos.x - containerRect.x}px`,
        top: `${pos.y - containerRect.y}px`,
        width: `${pos.width}px`,
        height: `${pos.height}px`
    };
    Object.assign(gooeyFilter.style, styles);
    Object.assign(gooeyText.style, styles);
    gooeyText.innerText = element.innerText;
};

function selectGooeyTab(index, triggerEffect = true) {
    if (!gooeyNavItems[index]) return;
    currentGooeyIndex = index;

    gooeyNavItems.forEach((li, i) => {
        if (i === index) {
            li.classList.add("active");
        } else {
            li.classList.remove("active");
        }
    });

    const activeLi = gooeyNavItems[index];
    updateGooeyEffectPosition(activeLi);

    if (gooeyFilter) {
        const particles = gooeyFilter.querySelectorAll(".particle");
        particles.forEach((p) => {
            try { gooeyFilter.removeChild(p); } catch (err) {}
        });
    }

    if (gooeyText) {
        gooeyText.classList.remove("active");
        void gooeyText.offsetWidth;
        gooeyText.classList.add("active");
    }

    if (triggerEffect && gooeyFilter) {
        makeNavbarParticles(gooeyFilter);
    }
}

if (gooeyNavItems.length) {
    gooeyNavItems.forEach((li, index) => {
        const link = li.querySelector("a");
        if (link) {
            link.addEventListener("click", (e) => {
                isProgrammaticScroll = true;
                selectGooeyTab(index, true);
                setTimeout(() => { isProgrammaticScroll = false; }, 800);
            });
        }
    });

    window.addEventListener("resize", () => {
        if (gooeyNavItems[currentGooeyIndex]) {
            updateGooeyEffectPosition(gooeyNavItems[currentGooeyIndex]);
        }
    });

    setTimeout(() => {
        selectGooeyTab(0, false);
    }, 150);
}


/* ================= DARK / LIGHT MODE ================= */

const themeToggle = document.getElementById("themeToggle");
const savedTheme = localStorage.getItem("portfolio-theme");

function updateThemeIcon(isLight) {
    if (!themeToggle) return;
    if (isLight) {
        themeToggle.innerHTML = '<svg class="icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#icon-sun"/></svg>';
    } else {
        themeToggle.innerHTML = '<svg class="icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#icon-moon"/></svg>';
    }
}

if (savedTheme === "light") {
    document.body.classList.add("light-mode");
    updateThemeIcon(true);
} else {
    updateThemeIcon(false);
}

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        document.body.classList.toggle("light-mode");
        const isLightMode = document.body.classList.contains("light-mode");

        if (isLightMode) {
            updateThemeIcon(true);
            localStorage.setItem("portfolio-theme", "light");
        } else {
            updateThemeIcon(false);
            localStorage.setItem("portfolio-theme", "dark");
        }
    });
}


/* ================= SCROLL TO TOP & GOOEY SCROLL SPY ================= */

const scrollTopButton = document.getElementById("scrollTop");
const pageSections = document.querySelectorAll("section[id]");

const navHrefMap = {
    home: 0,
    about: 1,
    skills: 2,
    projects: 3,
    resume: 4,
    contact: 5
};

window.addEventListener("scroll", () => {
    /* Scroll to top button */
    if (scrollTopButton) {
        if (window.scrollY > 500) {
            scrollTopButton.classList.add("show");
        } else {
            scrollTopButton.classList.remove("show");
        }
    }

    if (isProgrammaticScroll) return;

    /* Active section scroll spy for GooeyNav */
    let currentSectionId = "home";
    const scrollPos = window.scrollY + 240;

    pageSections.forEach((section) => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        if (scrollPos >= top && scrollPos < top + height) {
            currentSectionId = section.getAttribute("id");
        }
    });

    const targetIndex = navHrefMap[currentSectionId];
    if (targetIndex !== undefined && targetIndex !== currentGooeyIndex) {
        selectGooeyTab(targetIndex, true);
    }
});

if (scrollTopButton) {
    scrollTopButton.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
}


/* ================= SCROLL REVEAL ANIMATION ================= */

const revealElements = document.querySelectorAll(
    ".section-heading, .about-text, .about-info, .skill-card, .project-card, .resume-content, .contact-info, .contact-form, .faq-item"
);

const revealObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("revealed");
                revealObserver.unobserve(entry.target);
            }
        });
    },
    {
        threshold: 0.08
    }
);

revealElements.forEach((element) => {
    element.classList.add("reveal");
    revealObserver.observe(element);
});


/* ================= TYPING EFFECT ================= */

const professionElement = document.querySelector(".hero h2 span");
const professions = [
    "Web Developer",
    "Full Stack Developer",
    "Frontend Engineer",
    "Programmer",
    "Tech Enthusiast"
];

let professionIndex = 0;
let characterIndex = 0;
let deleting = false;

function typeProfession() {
    if (!professionElement) return;

    const currentProfession = professions[professionIndex];

    if (!deleting) {
        professionElement.textContent = currentProfession.substring(0, characterIndex + 1);
        characterIndex++;

        if (characterIndex === currentProfession.length) {
            deleting = true;
            setTimeout(typeProfession, 1800);
            return;
        }
    } else {
        professionElement.textContent = currentProfession.substring(0, characterIndex - 1);
        characterIndex--;

        if (characterIndex === 0) {
            deleting = false;
            professionIndex = (professionIndex + 1) % professions.length;
        }
    }

    const typingSpeed = deleting ? 50 : 90;
    setTimeout(typeProfession, typingSpeed);
}

typeProfession();


/* ================= CURRENT YEAR ================= */

const copyright = document.querySelector(".copyright p");
if (copyright) {
    copyright.textContent = `© ${new Date().getFullYear()} Sarthak Rai. All Rights Reserved.`;
}


/* ================= SKILLS FILTER WITH REACT BITS GOOEY PARTICLES ================= */

const filterPills = document.querySelectorAll(".filter-pill");
const skillCards = document.querySelectorAll(".skill-card");

const gooeyColors = ["#ff2a85", "#ff70a6", "#a855f7", "#00f2fe", "#ff2a85"];

function triggerGooeyParticles(element) {
    const particleCount = 14;
    const timeVariance = 300;
    const animationTime = 500;
    const noise = (n = 1) => n / 2 - Math.random() * n;

    const getXY = (distance, pointIndex, totalPoints) => {
        const angle = ((360 + noise(8)) / totalPoints) * pointIndex * (Math.PI / 180);
        return [distance * Math.cos(angle), distance * Math.sin(angle)];
    };

    for (let i = 0; i < particleCount; i++) {
        const t = animationTime * 1.8 + noise(timeVariance * 2);
        const start = getXY(65, particleCount - i, particleCount);
        const end = getXY(12 + noise(7), particleCount - i, particleCount);
        const color = gooeyColors[Math.floor(Math.random() * gooeyColors.length)];
        const scale = 0.9 + Math.random() * 0.4;
        const rotate = noise(10) * 10;

        const particle = document.createElement("span");
        const point = document.createElement("span");
        particle.className = "gooey-particle";
        particle.style.setProperty("--start-x", `${start[0]}px`);
        particle.style.setProperty("--start-y", `${start[1]}px`);
        particle.style.setProperty("--end-x", `${end[0]}px`);
        particle.style.setProperty("--end-y", `${end[1]}px`);
        particle.style.setProperty("--time", `${t}ms`);
        particle.style.setProperty("--scale", `${scale}`);
        particle.style.setProperty("--color", color);
        particle.style.setProperty("--rotate", `${rotate}deg`);

        point.className = "gooey-point";
        point.style.backgroundColor = color;
        particle.appendChild(point);
        element.appendChild(particle);

        setTimeout(() => {
            if (particle.parentNode === element) {
                element.removeChild(particle);
            }
        }, t);
    }
}

filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
        if (pill.classList.contains("active")) return;

        filterPills.forEach((p) => {
            p.classList.remove("active");
            p.setAttribute("aria-selected", "false");
        });

        pill.classList.add("active");
        pill.setAttribute("aria-selected", "true");

        // Fire React Bits Gooey particle explosion
        triggerGooeyParticles(pill);

        const filter = pill.dataset.filter;

        skillCards.forEach((card) => {
            if (filter === "all" || card.dataset.category === filter) {
                card.classList.remove("hidden");
            } else {
                card.classList.add("hidden");
            }
        });
    });
});


/* ================= THANK YOU MODAL & CONTACT SUBMISSION ================= */

const contactForm = document.getElementById("contactForm");
const thankYouModal = document.getElementById("thankYouModal");
const modalCloseBtn = document.getElementById("modalCloseBtn");
const modalOkBtn = document.getElementById("modalOkBtn");

function openThankYouModal() {
    if (thankYouModal) {
        thankYouModal.classList.add("active");
        thankYouModal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }
}

function closeThankYouModal() {
    if (thankYouModal) {
        thankYouModal.classList.remove("active");
        thankYouModal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
    }
}

if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const nameInput = document.getElementById("name");
        const emailInput = document.getElementById("email");
        const messageInput = document.getElementById("message");

        const name = nameInput ? nameInput.value.trim() : "";
        const email = emailInput ? emailInput.value.trim() : "";
        const message = messageInput ? messageInput.value.trim() : "";

        if (!name || !email || !message) {
            alert("Please fill in all fields.");
            return;
        }

        const submitBtn = contactForm.querySelector("button[type='submit']");
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = "Sending...";
        }

        try {
            const formData = new FormData(contactForm);
            const response = await fetch("https://formspree.io/f/xaewlakw", {
                method: "POST",
                body: formData,
                headers: { Accept: "application/json" }
            });

            if (response.ok) {
                contactForm.reset();
                openThankYouModal();
                logAnalyticsEvent("contact_form_submit", { name, email, status: "success" });
            } else {
                alert("Something went wrong. Please try again.");
            }
        } catch (error) {
            // Fallback for offline/local test
            contactForm.reset();
            openThankYouModal();
            logAnalyticsEvent("contact_form_submit", { name, email, status: "local_success" });
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = "Send Message →";
            }
        }
    });
}

if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeThankYouModal);
if (modalOkBtn) modalOkBtn.addEventListener("click", closeThankYouModal);
if (thankYouModal) {
    thankYouModal.addEventListener("click", (e) => {
        if (e.target === thankYouModal) closeThankYouModal();
    });
}

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && thankYouModal && thankYouModal.classList.contains("active")) {
        closeThankYouModal();
    }
});


/* ================= COOKIE & PRIVACY CONSENT BANNER ================= */

const cookieBanner = document.getElementById("cookieBanner");
const cookieAcceptBtn = document.getElementById("cookieAcceptBtn");
const cookieDeclineBtn = document.getElementById("cookieDeclineBtn");

const cookieConsent = localStorage.getItem("portfolio-cookie-consent");

if (!cookieConsent && cookieBanner) {
    setTimeout(() => {
        cookieBanner.classList.add("show");
    }, 1200);
}

if (cookieAcceptBtn) {
    cookieAcceptBtn.addEventListener("click", () => {
        localStorage.setItem("portfolio-cookie-consent", "accepted");
        cookieBanner.classList.remove("show");
        logAnalyticsEvent("cookie_consent", { choice: "accepted" });
    });
}

if (cookieDeclineBtn) {
    cookieDeclineBtn.addEventListener("click", () => {
        localStorage.setItem("portfolio-cookie-consent", "declined");
        cookieBanner.classList.remove("show");
        logAnalyticsEvent("cookie_consent", { choice: "declined" });
    });
}


/* ================= DYNAMIC UNIQUE PAGE TITLES ================= */

const sectionTitles = {
    home: "Sarthak Rai | Full Stack Developer",
    about: "About Me | Sarthak Rai",
    skills: "Skills & Technologies | Sarthak Rai",
    projects: "Featured Projects | Sarthak Rai",
    resume: "Resume & Experience | Sarthak Rai",
    contact: "Get in Touch | Sarthak Rai"
};

window.addEventListener("scroll", () => {
    const scrollPos = window.scrollY + 220;
    const allSections = document.querySelectorAll("section[id]");

    allSections.forEach((section) => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        const id = section.getAttribute("id");

        if (scrollPos >= top && scrollPos < top + height) {
            if (sectionTitles[id] && document.title !== sectionTitles[id]) {
                document.title = sectionTitles[id];
            }
        }
    });
});


/* ================= SITE ANALYTICS HOOK ================= */

function logAnalyticsEvent(eventName, eventParams = {}) {
    console.log(`📊 [Analytics Event]: ${eventName}`, eventParams);

    if (typeof window.gtag === "function") {
        window.gtag("event", eventName, eventParams);
    }
    if (typeof window.plausible === "function") {
        window.plausible(eventName, { props: eventParams });
    }
}