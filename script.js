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

    if (gooeyFilter) {
        const particles = gooeyFilter.querySelectorAll(".particle");
        particles.forEach((p) => {
            try { gooeyFilter.removeChild(p); } catch (err) {}
        });
    }
}

window.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute("href");
    if (!href || href === "#") return;
    const target = document.getElementById(href.slice(1));
    if (!target) return;

    e.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    if (window.location.hash !== href) {
        history.pushState(null, "", href);
    }

    const navList = document.getElementById("gooeyNavList");
    if (navList) {
        const items = Array.from(navList.querySelectorAll("li"));
        const idx = items.findIndex((li) => li.querySelector(`a[href="${href}"]`));
        if (idx >= 0) {
            isProgrammaticScroll = true;
            selectGooeyTab(idx, true);
            setTimeout(() => { isProgrammaticScroll = false; }, 800);
        }
    }
}, true);

    window.addEventListener("resize", () => {
        if (gooeyNavItems[currentGooeyIndex]) {
            updateGooeyEffectPosition(gooeyNavItems[currentGooeyIndex]);
        }
    });

    setTimeout(() => {
        selectGooeyTab(0, false);
    }, 150);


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
    projects: 2,
    skills: 3,
    certifications: 4,
    contact: 5,
    resume: 6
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
    copyright.textContent = "© 2027 Sarthak Rai. All Rights Reserved.";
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
            title: "Certificate Course in Artificial Intelligence and Machine Learning using Python",
            issuer: "NIELIT",
            date: "January 1, 2027",
            skills: ["AI & Machine Learning", "Python", "30 Notional Hours"],
            description: "Successfully completed the online course Certificate Course in Artificial Intelligence and Machine Learning using Python through NDU.DIGITAL.",
            image: "images/certificates/nielit-ai-ml-python.png",
            file: "images/certificates/nielit-ai-ml-python.png"
        },
        {
            title: "GenAI Powered Data Analytics Job Simulation",
            issuer: "Tata / Forage",
            date: "January 2, 2027",
            skills: ["GenAI", "Data Analytics", "Risk Profiling"],
            description: "Completed a practical job simulation covering exploratory data analysis, predicting delinquency with AI, business reporting, and implementing an AI-driven collections strategy.",
            image: "images/certificates/tata-genai-data-analytics.png",
            file: "images/certificates/tata-genai-data-analytics.png"
        },
        {
            title: "Data Analysis with Python",
            issuer: "NIELIT",
            date: "January 2, 2027",
            skills: ["Data Analysis", "Python", "15 Notional Hours"],
            description: "Successfully completed the online course Data Analysis with Python through NDU.DIGITAL.",
            image: "images/certificates/nielit-data-analysis-python.png",
            file: "images/certificates/nielit-data-analysis-python.png"
        },
        {
            title: "Risk Job Simulation",
            issuer: "Goldman Sachs / Forage",
            date: "October 7, 2026",
            skills: ["Risk Analysis", "Client Profiling", "Real Estate"],
            description: "Completed a practical job simulation covering an introduction to risk and evaluating client profiles and real estate investments.",
            image: "images/certificates/goldman-sachs-risk-simulation.png",
            file: "images/certificates/goldman-sachs-risk-simulation.png"
        },
        {
            title: "Oracle Cloud Infrastructure Certified Foundations Associate",
            issuer: "Oracle",
            date: "24 Oct 2026",
            skills: ["Cloud Infrastructure", "OCI", "Cloud Foundations"],
            description: "Foundational certification in Oracle Cloud Infrastructure core services, security, and architecture.",
            image: "images/certificates/oracle-oci-foundations.png",
            file: "images/certificates/oracle-oci-foundations.png"
        },
        {
            title: "Getting Started with Cisco Packet Tracer",
            issuer: "Cisco Networking Academy",
            date: "24 Aug 2026",
            skills: ["Cisco Packet Tracer", "Networking"],
            description: "Hands-on introduction to simulating and configuring networks using Cisco Packet Tracer.",
            image: "images/certificates/cisco-getting-started-packet-tracer.png",
            file: "images/certificates/cisco-getting-started-packet-tracer.png"
        },
        {
            title: "Exploring Networking with Cisco Packet Tracer",
            issuer: "Cisco Networking Academy",
            date: "24 Aug 2026",
            skills: ["Networking", "Routing", "Cisco Packet Tracer"],
            description: "Practical exploration of network topologies, protocols, and device communication.",
            image: "images/certificates/cisco-networking-packet-tracer.png",
            file: "images/certificates/cisco-networking-packet-tracer.png"
        },
        {
            title: "CS207: Fundamentals of Machine Learning",
            issuer: "Saylor University",
            date: "24 Aug 2026",
            skills: ["Machine Learning", "Algorithms", "Data Science"],
            description: "Core concepts of supervised and unsupervised machine learning models and evaluation.",
            image: "images/certificates/saylor-machine-learning.png",
            file: "images/certificates/saylor-machine-learning.png"
        },
        {
            title: "Exploring Internet of Things with Cisco Packet Tracer",
            issuer: "Cisco Networking Academy",
            date: "24 Aug 2026",
            skills: ["IoT", "Cisco Packet Tracer", "Networking"],
            description: "Building and simulating connected IoT devices and smart environments.",
            image: "images/certificates/cisco-iot-packet-tracer.png",
            file: "images/certificates/cisco-iot-packet-tracer.png"
        },
        {
            title: "Python (Basic)",
            issuer: "HackerRank",
            date: "9 Aug 2025",
            skills: ["Python", "Problem Solving"],
            description: "Verified proficiency in Python fundamentals, data types, and problem solving.",
            image: "images/certificates/hackerrank-python-basic.png",
            file: "images/certificates/hackerrank-python-basic.png"
        },
        {
            title: "Introduction to Packet Tracer Exam",
            issuer: "Cisco Networking Academy",
            date: "24 Aug 2026",
            skills: ["Cisco Packet Tracer", "Networking"],
            description: "Assessment covering network simulation and Packet Tracer fundamentals.",
            image: "images/certificates/cisco-intro-packet-tracer-exam.png",
            file: "images/certificates/cisco-intro-packet-tracer-exam.png"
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
            const fileUrl = current.file || current.url;
            const verifyUrl = current.verifyUrl || "";
            const hasFile = Boolean(fileUrl);
            const hasVerify = Boolean(verifyUrl);
            const statusText = current.status || (hasFile ? "Verified" : "In Progress");
            certDetails.innerHTML = `
                <span class="cert-selected-label">SELECTED CREDENTIAL</span>
                <div class="cert-details-top">
                    <h3>${current.title}</h3>
                    <span class="cert-meta-date">${current.date}</span>
                </div>
                <div class="cert-meta-row">
                    <p class="cert-meta-issuer">${current.issuer}</p>
                    <span class="cert-status-badge">${statusText}</span>
                </div>
                <p class="cert-meta-desc">${current.description}</p>
                <div class="cert-meta-skills">
                    ${(current.skills || []).map((s) => `<span>${s}</span>`).join("")}
                </div>
                ${(hasFile || hasVerify) ? `
                    <div class="cert-actions-row">
                        ${hasFile ? `<a href="${fileUrl}" class="cert-view-btn" target="_blank" rel="noopener noreferrer">View Certificate &rarr;</a><a href="${fileUrl}" download class="cert-verify-link">Download Certificate</a>` : ""}
                        ${hasVerify ? `<a href="${verifyUrl}" class="cert-verify-link" target="_blank" rel="noopener noreferrer">Verify</a>` : ""}
                    </div>
                ` : ""}
            `;
        }

        let autoTimer = null;

        function startAuto() {
            if (prefersReducedMotion || autoTimer || CERTIFICATES.length <= 1) return;
            autoTimer = setInterval(() => {
                goTo(activeIndex + 1, false);
            }, 2200);
        }

        function stopAuto() {
            if (autoTimer) {
                clearInterval(autoTimer);
                autoTimer = null;
            }
        }

        function goTo(index, resetTimer = true) {
            activeIndex = (index + CERTIFICATES.length) % CERTIFICATES.length;
            renderCarousel();
            if (resetTimer) {
                stopAuto();
                startAuto();
            }
        }

        certCarousel.addEventListener("pointerenter", stopAuto);
        certCarousel.addEventListener("pointerleave", startAuto);
        certCarousel.addEventListener("focusin", stopAuto);
        certCarousel.addEventListener("focusout", startAuto);

        startAuto();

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

        // Mouse drag & touch swipe support
        let dragStartX = 0;
        let isDragging = false;
        certCarousel.addEventListener("pointerdown", (e) => {
            if (e.target.closest("button, a")) return;
            isDragging = true;
            dragStartX = e.clientX;
        });
        window.addEventListener("pointerup", (e) => {
            if (!isDragging) return;
            isDragging = false;
            const dx = e.clientX - dragStartX;
            if (Math.abs(dx) > 40) {
                goTo(dx < 0 ? activeIndex + 1 : activeIndex - 1);
            }
        });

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


/* ==========================================================================
   GYROSCOPE CURSOR (ZERO-LAG TIP + SPRING ROTATION)
   ========================================================================== */

(() => {
    const cursor = document.getElementById("gyroCursor");
    if (!cursor) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (prefersReducedMotion || isTouch) return;

    const REST_ANGLE = 0; // Tip at (2, 2) naturally points up-left
    let mouseX = -100;
    let mouseY = -100;
    let prevX = -100;
    let prevY = -100;

    let angle = REST_ANGLE;
    let targetAngle = REST_ANGLE;
    let angularVel = 0;

    let scale = 1;
    let targetScale = 1;
    let isHoveringInteractive = false;
    let isPressed = false;

    let idleTimer = null;
    let rafId = null;
    let lastTime = performance.now();

    function shortestAngleDiff(from, to) {
        let diff = ((to - from + 180) % 360 + 360) % 360 - 180;
        return diff < -180 ? diff + 360 : diff;
    }

    function updateScale() {
        targetScale = isPressed ? 0.88 : (isHoveringInteractive ? 1.16 : 1);
    }

    function render(now) {
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        // Spring physics for rotation
        const diff = shortestAngleDiff(angle, targetAngle);
        const stiffness = 220;
        const damping = 18;
        angularVel += (diff * stiffness - angularVel * damping) * dt;
        angle += angularVel * dt;

        // Smooth scale
        scale += (targetScale - scale) * Math.min(1, dt * 18);

        // Tip sits at (2px, 2px) inside the 22x22 SVG
        cursor.style.transform = `translate3d(${mouseX - 2}px, ${mouseY - 2}px, 0) rotate(${angle.toFixed(2)}deg) scale(${scale.toFixed(3)})`;

        const settling =
            Math.abs(diff) > 0.15 ||
            Math.abs(angularVel) > 0.5 ||
            Math.abs(targetScale - scale) > 0.005;

        if (settling) {
            rafId = requestAnimationFrame(render);
        } else {
            angle = targetAngle;
            scale = targetScale;
            cursor.style.transform = `translate3d(${mouseX - 2}px, ${mouseY - 2}px, 0) rotate(${angle.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
            rafId = null;
        }
    }

    function wake() {
        if (!rafId) {
            lastTime = performance.now();
            rafId = requestAnimationFrame(render);
        }
    }

    window.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;

        const inTextInput = Boolean(e.target.closest("input, textarea, select"));
        if (inTextInput) {
            cursor.classList.remove("is-active");
            document.body.classList.remove("has-custom-cursor");
            return;
        }

        mouseX = e.clientX;
        mouseY = e.clientY;

        if (!cursor.classList.contains("is-active")) {
            prevX = mouseX;
            prevY = mouseY;
            cursor.classList.add("is-active");
            document.body.classList.add("has-custom-cursor");
        }

        const dx = mouseX - prevX;
        const dy = mouseY - prevY;
        const dist = Math.hypot(dx, dy);

        // Ignore tiny movements to avoid jitter
        if (dist > 2) {
            // SVG arrowhead points up-left (-135deg in atan2), so add 135deg
            targetAngle = (Math.atan2(dy, dx) * 180) / Math.PI + 135;
            prevX = mouseX;
            prevY = mouseY;
        }

        isHoveringInteractive = Boolean(e.target.closest("a, button, [role='button']"));
        updateScale();

        // Immediate tip placement (zero lag)
        cursor.style.transform = `translate3d(${mouseX - 2}px, ${mouseY - 2}px, 0) rotate(${angle.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        wake();

        clearTimeout(idleTimer);
        idleTimer = setTimeout(() => {
            targetAngle = REST_ANGLE;
            wake();
        }, 160);
    }, { passive: true });

    window.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "touch") return;
        isPressed = true;
        updateScale();
        wake();
    }, { passive: true });

    window.addEventListener("pointerup", () => {
        isPressed = false;
        updateScale();
        wake();
    }, { passive: true });

    document.documentElement.addEventListener("pointerleave", () => {
        cursor.classList.remove("is-active");
        document.body.classList.remove("has-custom-cursor");
    });
})();


/* ==========================================================================
   CERTIFICATES LIGHTBOX (CLICK ACTIVE CERT OR VIEW BUTTON TO ENLARGE)
   ========================================================================== */

(() => {
    const track = document.getElementById("certTrack");
    if (!track) return;

    const lightbox = document.createElement("div");
    lightbox.className = "cert-lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "Certificate preview");
    lightbox.innerHTML = `<img src="" alt="Certificate preview">`;
    document.body.appendChild(lightbox);

    const lbImg = lightbox.querySelector("img");

    function openLightbox(src, alt) {
        if (!src) return;
        lbImg.src = src;
        lbImg.alt = alt || "Certificate preview";
        lightbox.classList.add("is-open");
    }

    function closeLightbox() {
        lightbox.classList.remove("is-open");
        lbImg.src = "";
    }

    track.addEventListener("click", (e) => {
        const slide = e.target.closest(".cert-slide.is-center");
        if (!slide) return;
        const img = slide.querySelector("img");
        if (img && img.src) openLightbox(img.src, img.alt);
    });

    lightbox.addEventListener("click", closeLightbox);
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && lightbox.classList.contains("is-open")) {
            closeLightbox();
        }
    });
})();


/* ==========================================================================
   MOBILE NAVBAR MENU & ACTIVE SECTION LABEL SYNC
   ========================================================================== */

(() => {
    const menuBtn = document.getElementById("mobileMenuBtn");
    const mobileMenu = document.getElementById("mobileNavMenu");
    const sectionLabel = document.getElementById("mobileSectionLabel");
    if (!menuBtn || !mobileMenu) return;

    const mobileItems = Array.from(mobileMenu.querySelectorAll("li"));
    const sectionNames = {
        home: "Home",
        about: "About",
        skills: "Skills",
        projects: "Projects",
        certifications: "Certificates",
        contact: "Contact"
    };

    function setOpen(open) {
        mobileMenu.classList.toggle("is-open", open);
        menuBtn.setAttribute("aria-expanded", String(open));
        mobileMenu.setAttribute("aria-hidden", String(!open));
    }

    menuBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        setOpen(!mobileMenu.classList.contains("is-open"));
    });

    mobileMenu.addEventListener("click", (e) => {
        if (e.target.closest("a")) setOpen(false);
    });

    document.addEventListener("click", (e) => {
        if (mobileMenu.classList.contains("is-open") && !e.target.closest(".gooey-nav-wrapper")) {
            setOpen(false);
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && mobileMenu.classList.contains("is-open")) {
            setOpen(false);
        }
    });

    function syncActive() {
        const activeDesktop = document.querySelector("#gooeyNavList li.active a");
        if (!activeDesktop) return;
        const href = activeDesktop.getAttribute("href") || "#home";
        const id = href.replace("#", "");
        if (sectionLabel && sectionNames[id]) {
            sectionLabel.textContent = sectionNames[id];
        }
        mobileItems.forEach((li) => {
            const a = li.querySelector("a");
            li.classList.toggle("active", Boolean(a && a.getAttribute("href") === href));
        });
    }

    const navList = document.getElementById("gooeyNavList");
    if (navList) {
        new MutationObserver(syncActive).observe(navList, {
            subtree: true,
            attributes: true,
            attributeFilter: ["class"]
        });
    }
    syncActive();
})();


/* ==========================================================================
   SKILLS ORBIT & INFO PANEL (PLAIN JS)
   ========================================================================== */

(() => {
    const wrap = document.getElementById("skillsOrbitWrap");
    const nodesContainer = document.getElementById("skillsOrbitNodes");
    const linesSvg = document.getElementById("skillsOrbitLines");
    const coreBtn = document.getElementById("skillsOrbitCore");
    const labelEl = document.getElementById("skillsOrbitLabel");
    const mobileGrid = document.getElementById("skillsMobileGrid");
    const infoPanel = document.getElementById("skillsInfoPanel");
    const skillsSection = document.getElementById("skills");
    if (!wrap || !nodesContainer || !linesSvg || !coreBtn || !mobileGrid || !infoPanel) return;

    const SKILLS_ORBIT_DATA = [
        { name: "Python", short: "Python", ring: 0, category: "Language", what: "A versatile, high-level programming language known for readable syntax and a rich ecosystem.", usedFor: ["Backend APIs & automation", "Data analysis with Pandas & NumPy", "Machine learning & deep learning"], projects: ["E-commerce Customer Behaviour Analysis"] },
        { name: "JavaScript", short: "JS", ring: 0, category: "Language", what: "The core scripting language of the web for building interactive, dynamic user experiences.", usedFor: ["DOM manipulation & UI logic", "Asynchronous API requests", "Full-stack web applications"], projects: ["WeatherWave"] },
        { name: "TypeScript", short: "TS", ring: 0, category: "Language", what: "A statically typed superset of JavaScript that catches errors early and scales cleanly.", usedFor: ["Type-safe frontend & backend code", "Clearer component interfaces", "Maintainable large codebases"], projects: [] },
        { name: "React", short: "React", ring: 0, category: "Frontend", what: "A component-based JavaScript library for building fast, reactive user interfaces.", usedFor: ["Reusable UI components", "Interactive dashboards", "Client-side state management"], projects: ["E-commerce Customer Behaviour Analysis"] },
        { name: "Node.js", short: "Node.js", ring: 0, category: "Backend", what: "An event-driven JavaScript runtime for executing server-side code outside the browser.", usedFor: ["RESTful API servers", "Real-time backend services", "Build tooling & scripts"], projects: [] },
        { name: "FastAPI", short: "FastAPI", ring: 0, category: "Backend", what: "A modern, high-performance Python web framework for building APIs with automatic OpenAPI docs.", usedFor: ["Fast asynchronous REST APIs", "Request validation with Pydantic", "Serving ML & analytics endpoints"], projects: ["E-commerce Customer Behaviour Analysis"] },
        { name: "MySQL", short: "MySQL", ring: 0, category: "Database", what: "A widely used open-source relational database management system based on SQL.", usedFor: ["Structured relational schemas", "Complex joins & aggregations", "Indexed query optimization"], projects: [] },
        { name: "HTML5", short: "HTML5", ring: 1, category: "Frontend", what: "The standard markup language for structuring semantic, accessible web pages.", usedFor: ["Semantic page structure", "Accessible landmarks & forms", "SEO-friendly documents"], projects: ["WeatherWave"] },
        { name: "CSS3", short: "CSS3", ring: 1, category: "Frontend", what: "The styling language used to design responsive layouts, themes, and animations.", usedFor: ["Responsive Grid & Flexbox layouts", "Custom properties & theming", "Smooth transitions & keyframes"], projects: ["WeatherWave"] },
        { name: "Tailwind CSS", short: "Tailwind", ring: 1, category: "Frontend", what: "A utility-first CSS framework for rapidly building custom, consistent interfaces.", usedFor: ["Rapid UI prototyping", "Consistent spacing & color scales", "Responsive component styling"], projects: ["E-commerce Customer Behaviour Analysis"] },
        { name: "Bootstrap", short: "Bootstrap", ring: 1, category: "Frontend", what: "A front-end toolkit with prebuilt responsive grid systems and UI components.", usedFor: ["Mobile-first grid layouts", "Quickly styling forms & modals", "Cross-browser UI consistency"], projects: [] },
        { name: "Express.js", short: "Express", ring: 1, category: "Backend", what: "A minimal, flexible Node.js web application framework for APIs and web servers.", usedFor: ["Routing & middleware pipelines", "REST API endpoints", "Server-side request handling"], projects: [] },
        { name: "Java", short: "Java", ring: 1, category: "Language", what: "A strongly typed, object-oriented programming language built for portability and reliability.", usedFor: ["Object-oriented system design", "Data structures & algorithms", "Backend application logic"], projects: [] },
        { name: "C / C++", short: "C/C++", ring: 1, category: "Language", what: "Low-level, high-performance languages offering fine-grained memory and hardware control.", usedFor: ["Algorithmic problem solving", "Systems & memory fundamentals", "Performance-critical code"], projects: [] },
        { name: "Git", short: "Git", ring: 1, category: "Tool", what: "A distributed version control system for tracking code changes and collaborating safely.", usedFor: ["Branching & merging workflows", "Commit history & rollbacks", "Team code collaboration"], projects: [] },
        { name: "GitHub", short: "GitHub", ring: 2, category: "Tool", what: "A cloud platform for hosting Git repositories, code reviews, and project workflows.", usedFor: ["Repository hosting & Pages", "Pull requests & issue tracking", "Portfolio project publishing"], projects: ["WeatherWave", "E-commerce Customer Behaviour Analysis"] },
        { name: "VS Code", short: "VS Code", ring: 2, category: "Tool", what: "A lightweight, extensible code editor with built-in debugging and Git integration.", usedFor: ["Daily code editing & linting", "Integrated terminal workflows", "Debugging web & Python apps"], projects: [] },
        { name: "Docker", short: "Docker", ring: 2, category: "Tool", what: "A containerization platform that packages applications and dependencies consistently.", usedFor: ["Reproducible dev environments", "Containerized backend services", "Consistent deployment builds"], projects: [] },
        { name: "Vercel", short: "Vercel", ring: 2, category: "Tool", what: "A cloud platform optimized for deploying frontend apps and serverless functions.", usedFor: ["Continuous Git deployments", "Hosting React dashboards", "Fast global edge delivery"], projects: ["E-commerce Customer Behaviour Analysis"] },
        { name: "Netlify", short: "Netlify", ring: 2, category: "Tool", what: "A web hosting and automation platform for modern static sites and serverless APIs.", usedFor: ["Automated site builds", "Static site hosting", "Preview deployments"], projects: [] },
        { name: "PyTorch", short: "PyTorch", ring: 2, category: "Tool", what: "An open-source deep learning framework with dynamic computation graphs.", usedFor: ["Building neural networks", "Training & evaluating models", "ML experimentation"], projects: [] },
        { name: "Scikit-learn", short: "Sklearn", ring: 2, category: "Tool", what: "A Python machine learning library for classical modeling, preprocessing, and evaluation.", usedFor: ["Classification & regression", "Clustering & segmentation", "Feature preprocessing"], projects: [] },
        { name: "NumPy", short: "NumPy", ring: 2, category: "Tool", what: "The foundational Python library for fast numerical computing and N-dimensional arrays.", usedFor: ["Vectorized math operations", "Matrix & array manipulation", "Data science pipelines"], projects: ["E-commerce Customer Behaviour Analysis"] }
    ];

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ringGroups = [[], [], []];
    SKILLS_ORBIT_DATA.forEach((s) => ringGroups[s.ring].push(s));

    const nodes = [];
    SKILLS_ORBIT_DATA.forEach((skill, idx) => {
        const list = ringGroups[skill.ring];
        const idxInRing = list.indexOf(skill);
        const baseAngle = (idxInRing / list.length) * Math.PI * 2;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "orbit-node";
        btn.textContent = skill.short;
        btn.setAttribute("aria-label", skill.name);
        nodesContainer.appendChild(btn);
        nodes.push({ skill, btn, baseAngle, x: 0, y: 0, idx });
    });

    const mobileButtons = [];

    let selectedIndex = 0;
    let isPaused = prefersReducedMotion;
    let isVisible = true;
    let rafId = null;
    let elapsed = 0;
    let lastTime = performance.now();

    const speeds = [0.28, -0.18, 0.12];
    const radiiPct = [0.19, 0.33, 0.47];

    function renderPanel(skill) {
        const projectsHtml = (skill.projects && skill.projects.length > 0)
            ? `<div class="skill-panel-section"><h4>In my projects</h4><div class="skill-panel-projects">${skill.projects.map((pr) => `<span>${pr}</span>`).join("")}</div></div>`
            : "";

        infoPanel.classList.remove("is-updating");
        void infoPanel.offsetWidth;
        infoPanel.classList.add("is-updating");
        infoPanel.innerHTML = `
            <div class="skill-panel-head">
                <h3>${skill.name}</h3>
                <span class="skill-panel-cat">${skill.category}</span>
            </div>
            <div class="skill-panel-section">
                <h4>What it is</h4>
                <p>${skill.what}</p>
            </div>
            <div class="skill-panel-section">
                <h4>Used for</h4>
                <ul class="skill-panel-list">
                    ${skill.usedFor.map((u) => `<li>${u}</li>`).join("")}
                </ul>
            </div>
            ${projectsHtml}
        `;
    }

    function updatePositions() {
        const w = wrap.clientWidth;
        const h = wrap.clientHeight;
        const cx = w / 2;
        const cy = h / 2;

        nodes.forEach((n) => {
            n.btn.style.display = "inline-flex";
            const r = Math.min(w, h) * radiiPct[n.skill.ring];
            const angle = n.baseAngle + elapsed * speeds[n.skill.ring];
            n.x = cx + Math.cos(angle) * r;
            n.y = cy + Math.sin(angle) * r;
            n.btn.style.left = `${n.x}px`;
            n.btn.style.top = `${n.y}px`;
        });

        const activeNode = nodes[selectedIndex];
        if (activeNode && w > 0) {
            linesSvg.innerHTML = `<line x1="${cx}" y1="${cy}" x2="${activeNode.x}" y2="${activeNode.y}" stroke="var(--accent)" stroke-width="1.8" stroke-opacity="0.85" />`;
        } else {
            linesSvg.innerHTML = "";
        }
    }

    function selectSkill(idx) {
        selectedIndex = idx;
        const skill = SKILLS_ORBIT_DATA[idx];
        nodes.forEach((n, i) => n.btn.classList.toggle("is-active", i === idx));
        mobileButtons.forEach((b, i) => b.classList.toggle("is-active", i === idx));
        if (labelEl) labelEl.textContent = skill.name;
        renderPanel(skill);
        updatePositions();
    }

    nodes.forEach((n) => {
        n.btn.addEventListener("click", () => selectSkill(n.idx));
        n.btn.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                selectSkill(n.idx);
            }
        });
    });

    mobileButtons.forEach((b, idx) => {
        b.addEventListener("click", () => selectSkill(idx));
    });

    coreBtn.addEventListener("click", () => {
        isPaused = !isPaused;
        coreBtn.setAttribute("aria-pressed", String(isPaused));
        if (!isPaused && !prefersReducedMotion) wake();
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && selectedIndex !== 0) {
            selectSkill(0);
        }
    });

    function frame(now) {
        if (isPaused || !isVisible || prefersReducedMotion) {
            rafId = null;
            return;
        }
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        elapsed += dt;
        updatePositions();
        rafId = requestAnimationFrame(frame);
    }

    function wake() {
        if (!rafId && !isPaused && isVisible && !prefersReducedMotion) {
            lastTime = performance.now();
            rafId = requestAnimationFrame(frame);
        }
    }

    if (skillsSection && typeof IntersectionObserver !== "undefined") {
        new IntersectionObserver((entries) => {
            isVisible = entries[0].isIntersecting;
            if (isVisible) wake();
        }, { threshold: 0.05 }).observe(skillsSection);
    }

    window.addEventListener("resize", updatePositions);
    selectSkill(0);
    wake();
})();


/* ==========================================================================
   TUBELIGHT LAMP SLIDER
   ========================================================================== */

(() => {
    const pill = document.getElementById("tubelightPill");
    const lamp = document.getElementById("tubelightLamp");
    const navList = document.getElementById("gooeyNavList");
    if (!pill || !lamp || !navList) return;

    function moveLamp() {
        const active = navList.querySelector("li.active a") || navList.querySelector("li a");
        if (!active) return;
        const pillRect = pill.getBoundingClientRect();
        const linkRect = active.getBoundingClientRect();
        const x = linkRect.left - pillRect.left;
        lamp.style.width = `${linkRect.width}px`;
        lamp.style.transform = `translateX(${x}px)`;
    }

    new MutationObserver(moveLamp).observe(navList, {
        subtree: true,
        attributes: true,
        attributeFilter: ["class"]
    });

    window.addEventListener("resize", moveLamp);
    document.fonts?.ready.then(moveLamp);
    moveLamp();
})();
