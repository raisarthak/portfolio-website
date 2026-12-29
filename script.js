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
            particle.style.setProperty("--color", `var(--color-${p.color}, #E6A84B)`);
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
    certifications: 4,
    resume: 5,
    contact: 6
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
    ".section-heading, .about-text, .about-info, .resume-content, .contact-info, .contact-form, .faq-item"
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
    contactForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const nameInput = document.getElementById("name");
        const messageInput = document.getElementById("message");

        const name = nameInput ? nameInput.value.trim() : "";
        const message = messageInput ? messageInput.value.trim() : "";

        if (!name || !message) {
            alert("Please fill in your name and message.");
            return;
        }

        const subject = encodeURIComponent(`Portfolio Message from ${name}`);
        const body = encodeURIComponent(`Hi Sarthak,\n\n${message}\n\nBest,\n${name}`);
        window.location.href = `mailto:sarthakrai610@gmail.com?subject=${subject}&body=${body}`;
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
    certifications: "Certifications | Sarthak Rai",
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


/* ==========================================================================
   REDESIGNED SECTIONS: SKILLS BENTO, PROJECTS 3D TILT, CERTIFICATES CAROUSEL
   ========================================================================== */

(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------------- 1. STAGGERED ENTRANCE ---------------- */
    const staggerEls = document.querySelectorAll(".redesign-section [data-stagger]");
    if (staggerEls.length) {
        if (prefersReducedMotion) {
            staggerEls.forEach((el) => el.classList.add("is-visible"));
        } else {
            const staggerObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            const idx = entry.target.getAttribute("data-stagger") || "0";
                            entry.target.style.setProperty("--stagger-i", idx);
                            entry.target.classList.add("is-visible");
                            staggerObserver.unobserve(entry.target);
                        }
                    });
                },
                { threshold: 0.12 }
            );
            staggerEls.forEach((el) => staggerObserver.observe(el));
        }
    }

    /* ---------------- 2. SKILLS BENTO CURSOR GLOW ---------------- */
    const bentoCards = document.querySelectorAll(".bento-card");
    bentoCards.forEach((card) => {
        card.addEventListener("pointermove", (e) => {
            const rect = card.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            card.style.setProperty("--mx", `${x}%`);
            card.style.setProperty("--my", `${y}%`);
        });
    });

    /* ---------------- 3. PROJECTS DATA (myProjects) & 3D TILT ---------------- */
    // Add project objects here when ready:
    // { name, about, tech: [], image, live, code, pin: false }
    const myProjects = [];

    const projectsGrid = document.getElementById("projectsGrid");
    if (projectsGrid) {
        if (myProjects.length === 0) {
            projectsGrid.innerHTML = `
                <article class="glass-card project-coming-soon" data-stagger="0">
                    <span class="coming-badge">PROJECTS // QUEUED</span>
                    <h3>Coming Soon</h3>
                    <p>New full-stack and AI/ML projects are currently being prepared and will be published here shortly.</p>
                </article>
            `;
            const cs = projectsGrid.querySelector("[data-stagger]");
            if (cs) cs.classList.add("is-visible");
        } else {
            const featured = myProjects.filter((p) => p.pin === true).slice(0, 3);
            const featuredSet = new Set(featured);
            const others = myProjects.filter((p) => !featuredSet.has(p));

            const renderCard = (proj, i, isPinned) => {
                const thumb = proj.image
                    ? `<img src="${proj.image}" alt="${proj.name}" loading="lazy">`
                    : `<div class="project-cover-fallback"><span>${proj.name}</span></div>`;

                const pinBadge = isPinned
                    ? `<span class="project-badge project-pin-badge">Pinned</span>`
                    : "";

                const liveBtn = proj.live
                    ? `<a href="${proj.live}" class="project-btn project-btn-primary" target="_blank" rel="noopener noreferrer">Live Demo</a>`
                    : "";

                const codeBtn = proj.code
                    ? `<a href="${proj.code}" class="project-btn project-btn-secondary" target="_blank" rel="noopener noreferrer">Source Code</a>`
                    : "";

                const actions = (liveBtn || codeBtn)
                    ? `<div class="project-actions">${liveBtn}${codeBtn}</div>`
                    : "";

                return `
                    <article class="project-card" data-stagger="${i}">
                        <div class="project-glow" aria-hidden="true"></div>
                        <div class="project-thumb">
                            ${thumb}
                            ${pinBadge}
                        </div>
                        <div class="project-body">
                            <h3>${proj.name}</h3>
                            <p class="project-desc">${proj.about || ""}</p>
                            <div class="project-tags">
                                ${(proj.tech || []).map((t) => `<span>${t}</span>`).join("")}
                            </div>
                            ${actions}
                        </div>
                    </article>
                `;
            };

            let html = "";
            if (featured.length > 0) {
                html += `<h3 class="projects-group-heading">Featured projects</h3>`;
                html += featured.map((p, i) => renderCard(p, i, true)).join("");
            }
            if (others.length > 0) {
                html += `<h3 class="projects-group-heading">All projects</h3>`;
                html += others.map((p, i) => renderCard(p, featured.length + i, false)).join("");
            }

            projectsGrid.innerHTML = html;

            projectsGrid.querySelectorAll(".project-card").forEach((card) => {
                card.classList.add("is-visible");
                card.addEventListener("pointermove", (e) => {
                    const rect = card.getBoundingClientRect();
                    const x = ((e.clientX - rect.left) / rect.width) * 100;
                    const y = ((e.clientY - rect.top) / rect.height) * 100;
                    card.style.setProperty("--mx", `${x}%`);
                    card.style.setProperty("--my", `${y}%`);

                    if (!prefersReducedMotion && window.matchMedia("(hover: hover)").matches) {
                        const px = (e.clientX - rect.left) / rect.width - 0.5;
                        const py = (e.clientY - rect.top) / rect.height - 0.5;
                        card.style.transform = `perspective(900px) rotateX(${(-py * 8).toFixed(2)}deg) rotateY(${(px * 8).toFixed(2)}deg) translateY(-4px)`;
                    }
                });
                card.addEventListener("pointerleave", () => {
                    card.style.transform = "";
                });
            });
        }
    }

    /* ---------------- 4. CERTIFICATES 3D CURVED CAROUSEL ---------------- */
    const CERTIFICATES = [
        {
            title: "Coming Soon",
            issuer: "Verified Credentials",
            date: "TBA",
            skills: ["In Progress"],
            description: "Upcoming certifications and verified credentials will be showcased here.",
            url: ""
        },
        {
            title: "Coming Soon",
            issuer: "Cloud & Backend",
            date: "TBA",
            skills: ["In Progress"],
            description: "Cloud architecture and backend engineering certifications are on the way.",
            url: ""
        },
        {
            title: "Coming Soon",
            issuer: "AI & Machine Learning",
            date: "TBA",
            skills: ["In Progress"],
            description: "Machine learning and deep learning specializations will be added here.",
            url: ""
        }
    ];

    const certCarousel = document.getElementById("certCarousel");
    const certTrack = document.getElementById("certTrack");
    const certDetails = document.getElementById("certDetails");
    const certPrev = document.getElementById("certPrev");
    const certNext = document.getElementById("certNext");

    if (certCarousel && certTrack && certDetails && CERTIFICATES.length > 0) {
        let activeIndex = 0;

        certTrack.innerHTML = CERTIFICATES.map((cert, i) => `
            <div class="cert-slide" data-index="${i}" role="button" tabindex="0" aria-label="${cert.title}">
                ${cert.image
                    ? `<img src="${cert.image}" alt="${cert.title}" loading="lazy">`
                    : `<span class="cert-placeholder-pill">${cert.date}</span>
                       <h4>${cert.title}</h4>
                       <p>${cert.issuer}</p>`
                }
            </div>
        `).join("");

        const slides = Array.from(certTrack.querySelectorAll(".cert-slide"));

        function renderCarousel() {
            const total = slides.length;
            slides.forEach((slide, i) => {
                let offset = i - activeIndex;
                if (offset > total / 2) offset -= total;
                if (offset < -total / 2) offset += total;

                const absOffset = Math.abs(offset);
                const isCenter = offset === 0;
                const translateX = offset * 240;
                const translateZ = -absOffset * 130;
                const rotateY = offset * -24;
                const scale = isCenter ? 1 : Math.max(0.75, 1 - absOffset * 0.14);
                const opacity = absOffset > 2 ? 0 : Math.max(0.25, 1 - absOffset * 0.35);

                slide.classList.toggle("is-center", isCenter);
                slide.style.zIndex = String(10 - absOffset);
                slide.style.opacity = String(opacity);
                slide.style.transform = `translate(-50%, -50%) translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;
            });

            const current = CERTIFICATES[activeIndex];
            const hasUrl = Boolean(current.url);
            certDetails.innerHTML = `
                <div class="cert-details-top">
                    <h3>${current.title}</h3>
                    <span class="cert-meta-date">${current.date}</span>
                </div>
                <p class="cert-meta-issuer">${current.issuer}</p>
                <p class="cert-meta-desc">${current.description}</p>
                <div class="cert-meta-skills">
                    ${(current.skills || []).map((s) => `<span>${s}</span>`).join("")}
                </div>
                <a href="${hasUrl ? current.url : "#"}" class="cert-view-btn" ${hasUrl ? 'target="_blank" rel="noopener noreferrer"' : 'aria-disabled="true"'}>
                    View certificate &rarr;
                </a>
            `;
        }

        function goTo(index) {
            activeIndex = (index + CERTIFICATES.length) % CERTIFICATES.length;
            renderCarousel();
        }

        slides.forEach((slide, i) => {
            slide.addEventListener("click", () => goTo(i));
            slide.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    goTo(i);
                }
            });
        });

        if (certPrev) certPrev.addEventListener("click", () => goTo(activeIndex - 1));
        if (certNext) certNext.addEventListener("click", () => goTo(activeIndex + 1));

        certCarousel.addEventListener("keydown", (e) => {
            if (e.key === "ArrowLeft") goTo(activeIndex - 1);
            if (e.key === "ArrowRight") goTo(activeIndex + 1);
        });

        // Touch swipe support
        let touchStartX = 0;
        certCarousel.addEventListener("touchstart", (e) => {
            touchStartX = e.changedTouches[0].clientX;
        }, { passive: true });
        certCarousel.addEventListener("touchend", (e) => {
            const dx = e.changedTouches[0].clientX - touchStartX;
            if (Math.abs(dx) > 40) {
                goTo(dx < 0 ? activeIndex + 1 : activeIndex - 1);
            }
        }, { passive: true });

        renderCarousel();
    }
})();


/* ==========================================================================
   ELECTRIC BORDER (PLAIN JS RECREATION FOR CONTACT CHAT BOX)
   ========================================================================== */

(() => {
    const box = document.getElementById("electricContactBox");
    const canvas = document.getElementById("electricBorderCanvas");
    const contactSection = document.getElementById("contact");
    if (!box || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const COLOR = "#7df9ff";
    const RADIUS = 24;
    const PAD = 10;
    const STRANDS = 3;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let isVisible = true;
    let pointerX = -9999;
    let pointerY = -9999;
    let jolt = 0;

    function resize() {
        const rect = box.getBoundingClientRect();
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = rect.width + PAD * 2;
        height = rect.height + PAD * 2;
        canvas.width = Math.max(1, Math.floor(width * dpr));
        canvas.height = Math.max(1, Math.floor(height * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (prefersReducedMotion) drawStatic();
    }

    function getRoundedRectPoint(t, x, y, w, h, r) {
        const straightW = Math.max(0, w - 2 * r);
        const straightH = Math.max(0, h - 2 * r);
        const arcLen = (Math.PI * r) / 2;
        const total = 2 * (straightW + straightH) + 4 * arcLen;
        let d = ((t % 1) + 1) % 1 * total;

        if (d < straightW) return [x + r + d, y];
        d -= straightW;
        if (d < arcLen) {
            const a = -Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
            return [x + w - r + Math.cos(a) * r, y + r + Math.sin(a) * r];
        }
        d -= arcLen;
        if (d < straightH) return [x + w, y + r + d];
        d -= straightH;
        if (d < arcLen) {
            const a = (d / arcLen) * (Math.PI / 2);
            return [x + w - r + Math.cos(a) * r, y + h - r + Math.sin(a) * r];
        }
        d -= arcLen;
        if (d < straightW) return [x + w - r - d, y + h];
        d -= straightW;
        if (d < arcLen) {
            const a = Math.PI / 2 + (d / arcLen) * (Math.PI / 2);
            return [x + r + Math.cos(a) * r, y + h - r + Math.sin(a) * r];
        }
        d -= arcLen;
        if (d < straightH) return [x, y + h - r - d];
        d -= straightH;
        const a = Math.PI + (d / arcLen) * (Math.PI / 2);
        return [x + r + Math.cos(a) * r, y + r + Math.sin(a) * r];
    }

    function drawStatic() {
        ctx.clearRect(0, 0, width, height);
        const w = width - PAD * 2;
        const h = height - PAD * 2;
        if (w <= 0 || h <= 0) return;
        ctx.save();
        ctx.strokeStyle = COLOR;
        ctx.lineWidth = 1.5;
        ctx.shadowColor = COLOR;
        ctx.shadowBlur = 10;
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.roundRect(PAD, PAD, w, h, RADIUS);
        ctx.stroke();
        ctx.restore();
    }

    function render(now) {
        if (!isVisible || document.hidden || prefersReducedMotion) {
            rafId = null;
            return;
        }

        ctx.clearRect(0, 0, width, height);
        const w = width - PAD * 2;
        const h = height - PAD * 2;
        if (w > 0 && h > 0) {
            const steps = 110;
            const time = now * 0.004;
            jolt *= 0.9;

            for (let s = 0; s < STRANDS; s++) {
                ctx.save();
                ctx.strokeStyle = COLOR;
                ctx.lineWidth = s === 0 ? 1.8 : 1.1;
                ctx.globalAlpha = s === 0 ? 0.9 : 0.45;
                ctx.shadowColor = COLOR;
                ctx.shadowBlur = s === 0 ? 14 + jolt * 10 : 8;
                ctx.beginPath();

                for (let i = 0; i <= steps; i++) {
                    const t = i / steps;
                    const [bx, by] = getRoundedRectPoint(t, PAD, PAD, w, h, RADIUS);
                    const dx = bx - pointerX;
                    const dy = by - pointerY;
                    const dist = Math.hypot(dx, dy);
                    const surge = dist < 140 ? (1 - dist / 140) * 6.5 : 0;
                    const amp = 1.8 + surge + jolt * 6;
                    const n = Math.sin(t * 48 + time * (1.8 + s * 0.6) + s * 2.1) *
                              Math.cos(t * 23 - time * 1.3 + s);
                    const nx = bx + n * amp;
                    const ny = by + Math.cos(t * 37 + time * 2.1 + s) * amp;

                    if (i === 0) ctx.moveTo(nx, ny);
                    else ctx.lineTo(nx, ny);
                }

                ctx.closePath();
                ctx.stroke();
                ctx.restore();
            }
        }

        rafId = requestAnimationFrame(render);
    }

    function start() {
        if (!prefersReducedMotion && !rafId && isVisible && !document.hidden) {
            rafId = requestAnimationFrame(render);
        }
    }

    box.addEventListener("pointermove", (e) => {
        const rect = canvas.getBoundingClientRect();
        pointerX = e.clientX - rect.left;
        pointerY = e.clientY - rect.top;
    });

    box.addEventListener("pointerleave", () => {
        pointerX = -9999;
        pointerY = -9999;
    });

    box.addEventListener("click", () => {
        if (!prefersReducedMotion) jolt = 1;
    });

    if (typeof ResizeObserver !== "undefined") {
        new ResizeObserver(resize).observe(box);
    } else {
        window.addEventListener("resize", resize);
    }

    if (contactSection && typeof IntersectionObserver !== "undefined") {
        new IntersectionObserver((entries) => {
            isVisible = entries[0].isIntersecting;
            if (isVisible) start();
        }, { threshold: 0.05 }).observe(contactSection);
    }

    document.addEventListener("visibilitychange", () => {
        if (!document.hidden && isVisible) start();
    });

    resize();
    start();
})();
