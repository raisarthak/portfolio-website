/* =====================================================
   PERSONAL PORTFOLIO — JAVASCRIPT
   ===================================================== */


/* ================= MOBILE NAVIGATION ================= */

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.querySelector(".nav-links");

menuToggle.addEventListener("click", () => {

    navLinks.classList.toggle("active");

    if (navLinks.classList.contains("active")) {
        menuToggle.textContent = "✕";
    } else {
        menuToggle.textContent = "☰";
    }

});


/* Close mobile menu when clicking a link */

const navItems = document.querySelectorAll(".nav-links a");

navItems.forEach((item) => {

    item.addEventListener("click", () => {

        navLinks.classList.remove("active");

        menuToggle.textContent = "☰";

    });

});


/* ================= DARK / LIGHT MODE ================= */

const themeToggle = document.getElementById("themeToggle");

const savedTheme = localStorage.getItem("portfolio-theme");

if (savedTheme === "light") {

    document.body.classList.add("light-mode");

    themeToggle.textContent = "☀️";

} else {

    themeToggle.textContent = "🌙";

}


themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("light-mode");

    const isLightMode =
        document.body.classList.contains("light-mode");

    if (isLightMode) {

        themeToggle.textContent = "☀️";

        localStorage.setItem(
            "portfolio-theme",
            "light"
        );

    } else {

        themeToggle.textContent = "🌙";

        localStorage.setItem(
            "portfolio-theme",
            "dark"
        );

    }

});


/* ================= SCROLL TO TOP ================= */

const scrollTopButton =
    document.getElementById("scrollTop");


window.addEventListener("scroll", () => {

    if (window.scrollY > 500) {

        scrollTopButton.classList.add("show");

    } else {

        scrollTopButton.classList.remove("show");

    }

});


scrollTopButton.addEventListener("click", () => {

    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

});



/* ================= CONTACT FORM ================= */

const contactForm =
    document.getElementById("contactForm");

contactForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const name =
        document.getElementById("name").value.trim();

    const email =
        document.getElementById("email").value.trim();

    const message =
        document.getElementById("message").value.trim();


    /* Check fields */

    if (!name || !email || !message) {

        alert("Please fill in all the fields.");

        return;

    }


    /* Basic email validation */

    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {

        alert("Please enter a valid email address.");

        return;

    }


    /* Disable button while sending */

    const submitButton =
        contactForm.querySelector("button[type='submit']");

    submitButton.disabled = true;

    submitButton.textContent = "Sending...";


    try {

        const formData =
            new FormData(contactForm);


        const response =
            await fetch(
                "https://formspree.io/f/xaewlakw",
                {
                    method: "POST",
                    body: formData,
                    headers: {
                        Accept: "application/json"
                    }
                }
            );


        if (response.ok) {

            alert(
                `Thank you, ${name}! Your message has been sent successfully.`
            );

            contactForm.reset();

        } else {

            alert(
                "Something went wrong. Please try again."
            );

        }

    } catch (error) {

        alert(
            "Unable to send your message. Please check your internet connection and try again."
        );

    }


    /* Restore button */

    submitButton.disabled = false;

    submitButton.textContent = "Send Message →";

});



/* ================= ACTIVE NAVIGATION ================= */

const sections =
    document.querySelectorAll("section[id]");


window.addEventListener("scroll", () => {

    const scrollPosition =
        window.scrollY + 150;


    sections.forEach((section) => {

        const sectionTop =
            section.offsetTop;

        const sectionHeight =
            section.offsetHeight;

        const sectionId =
            section.getAttribute("id");


        if (
            scrollPosition >= sectionTop &&
            scrollPosition < sectionTop + sectionHeight
        ) {

            navItems.forEach((link) => {

                link.style.color = "";

                link.style.fontWeight = "";

            });


            const activeLink =
                document.querySelector(
                    `.nav-links a[href="#${sectionId}"]`
                );


            if (activeLink) {

                activeLink.style.color =
                    "var(--accent)";

                activeLink.style.fontWeight =
                    "600";

            }

        }

    });

});


/* ================= SCROLL REVEAL ANIMATION ================= */

const revealElements =
    document.querySelectorAll(
        ".section-heading, .about-text, .about-info, .skill-card, .project-card, .resume-content, .contact-info, .contact-form"
    );


const revealObserver =
    new IntersectionObserver(

        (entries) => {

            entries.forEach((entry) => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("revealed");

                    revealObserver.unobserve(
                        entry.target
                    );

                }

            });

        },

        {
            threshold: 0.12
        }

    );


revealElements.forEach((element) => {

    element.classList.add("reveal");

    revealObserver.observe(element);

});


/* ================= TYPING EFFECT ================= */

const professionElement =
    document.querySelector(".hero h2 span");


const professions = [

    "Web Developer",

    "Frontend Developer",

    "Programmer",

    "Tech Enthusiast"

];


let professionIndex = 0;

let characterIndex = 0;

let deleting = false;


function typeProfession() {

    const currentProfession =
        professions[professionIndex];


    if (!deleting) {

        professionElement.textContent =
            currentProfession.substring(
                0,
                characterIndex + 1
            );

        characterIndex++;


        if (
            characterIndex ===
            currentProfession.length
        ) {

            deleting = true;

            setTimeout(
                typeProfession,
                1800
            );

            return;

        }

    } else {

        professionElement.textContent =
            currentProfession.substring(
                0,
                characterIndex - 1
            );

        characterIndex--;


        if (characterIndex === 0) {

            deleting = false;

            professionIndex =
                (professionIndex + 1) %
                professions.length;

        }

    }


    const typingSpeed =
        deleting ? 60 : 100;


    setTimeout(
        typeProfession,
        typingSpeed
    );

}


typeProfession();


/* ================= CURRENT YEAR ================= */

const copyright =
    document.querySelector(".copyright");


if (copyright) {

    copyright.textContent =
        `© ${new Date().getFullYear()} Sarthak Rai. All Rights Reserved.`;

}