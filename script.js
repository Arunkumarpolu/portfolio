/*==================================================
STICKY HEADER
==================================================*/

const header = document.getElementById("header");

if (header) {

    window.addEventListener("scroll", () => {

        if (window.scrollY > 80) {
            header.classList.add("scrolled");
        } else {
            header.classList.remove("scrolled");
        }

    });

}


/*==================================================
SCROLL PROGRESS BAR
==================================================*/

const progressBar = document.getElementById("progress-bar");

if (progressBar) {
    let documentHeight = 0;
    let scrollableHeight = 0;
    const updateScrollableHeight = () => {
        scrollableHeight = Math.max(0, documentHeight - window.innerHeight);
    };

    if ("ResizeObserver" in window) {
        const documentSizeObserver = new ResizeObserver(entries => {
            documentHeight = entries[0].contentRect.height;
            updateScrollableHeight();
        });

        documentSizeObserver.observe(document.body);
        window.addEventListener("resize", updateScrollableHeight, { passive: true });
    } else {
        const measureDocumentHeight = () => {
            documentHeight = document.documentElement.scrollHeight;
            updateScrollableHeight();
        };

        window.addEventListener("load", measureDocumentHeight, { once: true });
        window.addEventListener("resize", measureDocumentHeight, { passive: true });
    }

    window.addEventListener("scroll", () => {

        const scrollTop = document.documentElement.scrollTop;

        const progress = scrollableHeight > 0
            ? (scrollTop / scrollableHeight) * 100
            : 0;

        progressBar.style.transform = `scaleX(${progress / 100})`;

    }, { passive: true });

}


/*==================================================
BACK TO TOP
==================================================*/

const whatsappFloat = document.querySelector(".whatsapp-float");
const heroSection = document.getElementById("hero");

if (whatsappFloat && heroSection && "IntersectionObserver" in window) {
    const heroObserver = new IntersectionObserver(entries => {
        whatsappFloat.classList.toggle(
            "is-in-hero",
            entries[0].isIntersecting
        );
    }, {
        rootMargin: "-20% 0px -20% 0px",
        threshold: 0
    });

    heroObserver.observe(heroSection);
}

const topBtn = document.getElementById("backToTop");

if (topBtn) {
    const updateBackToTopVisibility = () => {
        const isVisible = window.scrollY > 400;

        topBtn.classList.toggle("is-visible", isVisible);
        topBtn.setAttribute("aria-hidden", String(!isVisible));
        topBtn.tabIndex = isVisible ? 0 : -1;
    };

    updateBackToTopVisibility();
    window.addEventListener("scroll", updateBackToTopVisibility, { passive: true });
    topBtn.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

}


/*==================================================
MOBILE MENU
==================================================*/

const menuBtn = document.getElementById("menu-btn");
const mobileMenu = document.getElementById("mobile-menu");
const closeBtn = document.getElementById("close-menu");
const overlay = document.querySelector(".menu-overlay");

function closeMobileMenu(restoreFocus = false) {
    if (!mobileMenu) {
        return;
    }

    mobileMenu.classList.remove("active");
    mobileMenu.setAttribute("aria-hidden", "true");
    document.body.classList.remove("menu-open");
    document.body.style.overflow = "";

    if (overlay) {
        overlay.classList.remove("active");
    }

    if (menuBtn) {
        menuBtn.setAttribute("aria-expanded", "false");
        if (restoreFocus) {
            menuBtn.focus();
        }
    }
}

if (mobileMenu) {
    mobileMenu.setAttribute("aria-hidden", "true");
}

if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
        mobileMenu.classList.add("active");
        mobileMenu.setAttribute("aria-hidden", "false");
        if (overlay) {
            overlay.classList.add("active");
        }
        menuBtn.setAttribute("aria-expanded", "true");
        document.body.classList.add("menu-open");
        document.body.style.overflow = "hidden";

        if (closeBtn) {
            closeBtn.focus();
        }
    });

    mobileMenu.addEventListener("keydown", event => {
        if (event.key !== "Tab") {
            return;
        }

        const focusableElements = [
            ...mobileMenu.querySelectorAll(
                'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
        ].filter(element => element.getClientRects().length > 0);

        if (!focusableElements.length) {
            event.preventDefault();
            return;
        }

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (event.shiftKey && document.activeElement === firstElement) {
            event.preventDefault();
            lastElement.focus();
        } else if (!event.shiftKey && document.activeElement === lastElement) {
            event.preventDefault();
            firstElement.focus();
        }
    });
}

if (closeBtn && mobileMenu) {
    closeBtn.addEventListener("click", () => {
        closeMobileMenu(true);
    });
}

if (overlay && mobileMenu) {
    overlay.addEventListener("click", () => {
        closeMobileMenu(true);
    });
}

window.addEventListener("resize", () => {
    if (window.innerWidth > 1200) {
        const focusWasInMenu =
            mobileMenu && mobileMenu.contains(document.activeElement);

        closeMobileMenu();

        if (focusWasInMenu) {
            const desktopNavLink =
                document.querySelector(".navbar a");

            const logo =
                document.querySelector(".logo");

            (desktopNavLink || logo)?.focus();
        }
    }
});


/*==================================================
ACTIVE MENU
==================================================*/

const sections = document.querySelectorAll("section");
const navLinks = document.querySelectorAll('.nav-links a[href*="#"]');
const normalizePagePath = path => path.replace(/index\.html$/, "");
const currentPagePath = normalizePagePath(window.location.pathname);

function getSamePageTarget(anchor) {
    const targetUrl = new URL(anchor.href, window.location.href);

    if (
        targetUrl.origin !== window.location.origin ||
        normalizePagePath(targetUrl.pathname) !== currentPagePath ||
        !targetUrl.hash ||
        targetUrl.hash === "#"
    ) {
        return null;
    }

    return {
        hash: targetUrl.hash,
        element: document.getElementById(decodeURIComponent(targetUrl.hash.slice(1)))
    };
}


if (sections.length && navLinks.length) {
    let sectionOffsets = [];

    const updateActiveLink = () => {
        if (!sectionOffsets.length) {
            return;
        }

        let current = "";

        for (const section of sectionOffsets) {
            if (window.scrollY >= section.top - 120) {
                current = section.id;
            } else {
                break;
            }
        }

        navLinks.forEach(link => {
            const target = getSamePageTarget(link);

            link.classList.toggle(
                "active",
                Boolean(target && target.hash === `#${current}`)
            );
        });
    };

    const updateSectionOffsets = () => {
        sectionOffsets = Array.from(sections, section => ({
            id: section.id,
            top: section.getBoundingClientRect().top + window.scrollY
        }));

        updateActiveLink();
    };

    window.addEventListener("load", updateSectionOffsets, { once: true });
    window.addEventListener("resize", updateSectionOffsets, { passive: true });
    window.addEventListener("scroll", updateActiveLink, { passive: true });

}


/*==================================================
SMOOTH SCROLL
==================================================*/

document.querySelectorAll('a[href*="#"]').forEach(anchor => {

    anchor.addEventListener("click", function (e) {
        const samePageTarget = getSamePageTarget(this);
        const target = samePageTarget && samePageTarget.element;

        if (target) {

            e.preventDefault();

            target.scrollIntoView({
                behavior: "smooth"
            });

            if (window.location.hash !== samePageTarget.hash) {
                window.history.pushState(null, "", samePageTarget.hash);
            }

            if (mobileMenu && mobileMenu.classList.contains("active")) {
                closeMobileMenu();
                target.setAttribute("tabindex", "-1");
                target.focus({ preventScroll: true });
            }

        }

    });

});


/*==================================================
EDUCATION ACCORDION
==================================================*/

const educationItems = document.querySelectorAll(".education-item");

if (educationItems.length) {
    educationItems.forEach(item => {
        const trigger = item.querySelector(".education-trigger");

        if (!trigger) {
            return;
        }

        trigger.addEventListener("click", () => {
            educationItems.forEach(currentItem => {
                const currentTrigger = currentItem.querySelector(".education-trigger");
                const shouldOpen = currentItem === item;

                currentItem.classList.toggle("active", shouldOpen);
                currentTrigger?.setAttribute("aria-expanded", String(shouldOpen));
            });
        });
    });
}


/*==================================================
DARK MODE
==================================================*/

const themeToggle = document.getElementById("theme-toggle");
const currentTheme = localStorage.getItem("theme");

function updateThemeToggleState(light) {
    themeToggle.setAttribute(
        "aria-label",
        light ? "Switch to dark mode" : "Switch to light mode"
    );
    themeToggle.setAttribute("aria-pressed", String(light));
}

if (currentTheme === "light") {

    document.body.classList.add("light");

    if (themeToggle) {

        themeToggle.innerHTML =
            '<i class="fa-solid fa-sun" aria-hidden="true"></i>';

    }

}


if (themeToggle) {
    updateThemeToggleState(document.body.classList.contains("light"));

    themeToggle.addEventListener("click", () => {

        document.body.classList.toggle("light");

        const light =
            document.body.classList.contains("light");

        localStorage.setItem(
            "theme",
            light ? "light" : "dark"
        );

        themeToggle.innerHTML = light
            ? '<i class="fa-solid fa-sun" aria-hidden="true"></i>'
            : '<i class="fa-solid fa-moon" aria-hidden="true"></i>';
        updateThemeToggleState(light);

    });

}


/*==================================================
REDUCED MOTION PREFERENCE
==================================================*/

const reduceMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)");


/*==================================================
TYPING ANIMATION
==================================================*/

const typingElement =
    document.getElementById("typing-text");


const words = [

    "Technical SEO Specialist",
    "Programmatic SEO Specialist",
    "Local SEO Specialist",
    "SEO Automation Specialist"

];


let wordIndex = 0;
let charIndex = 0;
let deleting = false;


function typeEffect() {

    if (!typingElement || !words.length) {
        return;
    }


    const currentWord = words[wordIndex];


    if (!deleting) {

        typingElement.textContent =
            currentWord.substring(0, charIndex + 1);

        charIndex++;


        if (charIndex === currentWord.length) {

            deleting = true;

            setTimeout(typeEffect, 1800);

            return;

        }

    } else {

        typingElement.textContent =
            currentWord.substring(0, charIndex - 1);

        charIndex--;


        if (charIndex === 0) {

            deleting = false;

            wordIndex =
                (wordIndex + 1) % words.length;

        }

    }


    setTimeout(
        typeEffect,
        deleting ? 50 : 90
    );

}


if (typingElement && reduceMotion.matches && words.length) {
    typingElement.textContent = words[0];
} else {
    typeEffect();
}


/*==================================================
COUNTER
==================================================*/

const counters =
    document.querySelectorAll(".counter");

const formatCounterValue = (value, counter) =>
    counter.dataset.format === "grouped"
        ? Number(value).toLocaleString("en-US")
        : String(value);


if (counters.length && "IntersectionObserver" in window) {

    const counterObserver =
        new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    const counter = entry.target;

                    const target =
                        Number(counter.dataset.target);


                    if (!target) {
                        return;
                    }

                    if (reduceMotion.matches) {
                        counter.textContent =
                            `${formatCounterValue(target, counter)}+`;
                        counterObserver.unobserve(counter);
                        return;
                    }

                    let count = 0;

                    const speed =
                        target / 100;


                    const update = () => {

                        count += speed;


                        if (count < target) {

                            counter.innerText =
                                formatCounterValue(Math.ceil(count), counter);

                            requestAnimationFrame(update);

                        } else {

                            counter.innerText =
                                `${formatCounterValue(target, counter)}+`;

                        }

                    };


                    update();

                    counterObserver.unobserve(counter);

                }

            });

        }, {
            threshold: 0.5
        });


    counters.forEach(counter => {

        counterObserver.observe(counter);

    });

} else if (counters.length) {
    counters.forEach(counter => {
        const target = Number(counter.dataset.target);
        if (target) {
            counter.textContent = `${formatCounterValue(target, counter)}+`;
        }
    });

}


/*==================================================
SKILL BAR ANIMATION
==================================================*/

const skillBars =
    document.querySelectorAll(".skill-progress");


if (skillBars.length && "IntersectionObserver" in window) {

    const skillObserver =
        new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    const bar = entry.target.querySelector(".skill-progress");

                    if (bar) {
                        bar.classList.add("is-visible");
                        skillObserver.unobserve(entry.target);
                    }

                }

            });

        }, {
            threshold: 0.5
        });


    skillBars.forEach(bar => {
        if (bar.parentElement) {
            skillObserver.observe(bar.parentElement);
        }
    });

} else {
    skillBars.forEach(bar => bar.classList.add("is-visible"));
}


/*==================================================
SCROLL REVEAL
==================================================*/

const revealElements =
    document.querySelectorAll(
        ".section-heading, .about-wrapper, .timeline-item, .skill-item, .tool-card, .service-card, .education-card, .contact-card"
    );


if (revealElements.length && "IntersectionObserver" in window) {

    const revealObserver =
        new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("show");

                    revealObserver.unobserve(
                        entry.target
                    );

                }

            });

        }, {
            threshold: 0.15
        });


    revealElements.forEach(el => {

        el.classList.add("hidden-animation");

        revealObserver.observe(el);

    });

}


/*==================================================
TOAST NOTIFICATION
==================================================*/

function showToast(message, type) {

    const toast =
        document.createElement("div");


    toast.className =
        "toast " + type;


    toast.textContent = message;


    document.body.appendChild(toast);


    setTimeout(() => {

        toast.classList.add("show");

    }, 100);


    setTimeout(() => {

        toast.classList.remove("show");


        setTimeout(() => {

            toast.remove();

        }, 300);

    }, 3000);

}


/*==================================================
IMAGE LAZY LOADING
==================================================*/

const lazyImages =
    document.querySelectorAll("img[data-src]");


if (lazyImages.length && "IntersectionObserver" in window) {

    const lazyObserver =
        new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    const img = entry.target;


                    img.src =
                        img.dataset.src;


                    img.removeAttribute(
                        "data-src"
                    );


                    lazyObserver.unobserve(img);

                }

            });

        });


    lazyImages.forEach(img => {

        lazyObserver.observe(img);

    });

}


/*==================================================
SEO SCORE ANIMATION
==================================================*/

const seoScore =
    document.querySelector(".seo-score-number");


if (seoScore) {

    let score = 0;

    const target = 100;


    const interval =
        setInterval(() => {

            score++;

            seoScore.textContent =
                score + "%";


            if (score >= target) {

                clearInterval(interval);

            }

        }, 20);

}


/*==================================================
KEYBOARD ACCESSIBILITY
==================================================*/

document.addEventListener("keydown", (e) => {

    if (
        e.key === "Escape" &&
        mobileMenu &&
        mobileMenu.classList.contains("active")
    ) {
        closeMobileMenu(true);
    }

});


/*==================================================
REDUCED MOTION
==================================================*/

if (reduceMotion.matches) {

    document.documentElement.style.scrollBehavior =
        "auto";

}


/*==================================================
CONTACT FORM VALIDATION & SUBMISSION
==================================================*/

const pushPortfolioEvent = (eventName, parameters = {}) => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
        event: eventName,
        ...parameters
    });
};

document.addEventListener("click", event => {
    if (!(event.target instanceof Element)) {
        return;
    }

    const link = event.target.closest("a");
    if (!link) {
        return;
    }

    const trackedEvent = link.dataset.trackEvent;
    if (trackedEvent) {
        const parameters = {};

        if (link.dataset.ctaLabel) {
            parameters.cta_label = link.dataset.ctaLabel;
        }
        if (link.dataset.servicePage) {
            parameters.service_page = link.dataset.servicePage;
        }

        pushPortfolioEvent(trackedEvent, parameters);
        return;
    }

    if (link.classList.contains("whatsapp-float") ||
        link.href.includes("wa.me/")) {
        pushPortfolioEvent("whatsapp_click", {
            link_url: link.href
        });
        pushPortfolioEvent("contact_click", {
            contact_method: "whatsapp"
        });
    } else if (link.hasAttribute("download")) {
        pushPortfolioEvent("file_download", {
            file_name: "Arunkumar-Polu-SEO-Resume.pdf",
            file_type: "pdf"
        });
    } else if (link.href.includes("linkedin.com/")) {
        pushPortfolioEvent("linkedin_click");
    } else if (link.href.startsWith("mailto:")) {
        pushPortfolioEvent("email_click", {
            email_address: link.href.replace("mailto:", "").split("?")[0]
        });
        pushPortfolioEvent("contact_click", {
            contact_method: "email"
        });
    } else if (link.href.startsWith("tel:")) {
        pushPortfolioEvent("phone_click", {
            phone_number: link.href.replace("tel:", "")
        });
        pushPortfolioEvent("contact_click", {
            contact_method: "phone"
        });
    } else if (link.classList.contains("case-study-link")) {
        pushPortfolioEvent("case_study_click", {
            case_study_url: link.getAttribute("href"),
            case_study_label: link.textContent.trim()
        });
    } else if (link.closest(".hero-buttons")) {
        pushPortfolioEvent("hero_cta_click", {
            cta_label: link.textContent.trim(),
            cta_destination: link.getAttribute("href")
        });
    }
});

const contactForm =
    document.querySelector("#contactForm");


if (contactForm) {
    let formStarted = false;
    let isSubmitting = false;
    const formStatus = document.getElementById("contact-form-status");
    const setFormStatus = (message, type) => {
        if (formStatus) {
            formStatus.textContent = message;
            formStatus.className = `form-status ${type}`;
        }
    };
    const setFieldInvalid = (field, invalid) => {
        if (field) {
            field.setAttribute("aria-invalid", String(invalid));
        }
    };

    contactForm.addEventListener("input", event => {
        if (!formStarted) {
            formStarted = true;
            pushPortfolioEvent("form_start", {
                form_id: "contactForm"
            });
        }
        const field = event?.target;
        if (field instanceof HTMLInputElement ||
            field instanceof HTMLTextAreaElement ||
            field instanceof HTMLSelectElement) {
            setFieldInvalid(field, false);
        }
    });

    contactForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        if (isSubmitting) {
            return;
        }

        const name = document.querySelector("#name");
        const email = document.querySelector("#email");
        const serviceRequired = document.querySelector("#service-required");
        const message = document.querySelector("#message");
        const honeypot = document.querySelector("#contact-honeypot");

        [name, email, serviceRequired, message].forEach(field => setFieldInvalid(field, false));

        if (!name || !email || !serviceRequired || !message) {
            setFormStatus("Unable to initialize the form. Please refresh and try again.", "error");
            return;
        }

        const invalidFields = [
            name.value.trim() === "" ? name : null,
            email.value.trim() === "" ? email : null,
            serviceRequired.value === "" ? serviceRequired : null,
            message.value.trim() === "" ? message : null
        ].filter(field => field !== null);

        if (invalidFields.length) {
            setFormStatus("Please complete all required fields.", "error");
            showToast("Please complete all required fields.", "error");
            invalidFields.forEach(field => setFieldInvalid(field, true));
            invalidFields[0].focus();
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.value.trim())) {
            setFormStatus("Please enter a valid email address.", "error");
            showToast("Please enter a valid email.", "error");
            setFieldInvalid(email, true);
            email.focus();
            return;
        }

        if (honeypot && honeypot.value.trim() !== "") {
            setFormStatus("We could not verify this submission.", "error");
            return;
        }

        isSubmitting = true;
        const submitBtn = contactForm.querySelector("button[type='submit']");
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = "Sending...";
        }
        setFormStatus("Sending your message...", "loading");
        pushPortfolioEvent("form_submit", {
            form_id: "contactForm",
            form_destination: "formspree"
        });

        try {
            const response = await fetch(contactForm.action, {
                method: contactForm.method,
                body: new FormData(contactForm),
                headers: {
                    Accept: "application/json"
                }
            });

            if (!response.ok) {
                throw new Error(`Contact form submission failed: ${response.status}`);
            }

            contactForm.reset();
            formStarted = false;
            pushPortfolioEvent("generate_lead", {
                lead_source: "contact_form",
                form_id: "contactForm"
            });
            setFormStatus("Message sent successfully.", "success");
            showToast("Message sent successfully.", "success");
        } catch (error) {
            console.error("Contact form submission failed.", error);
            setFormStatus("Unable to send your message. Please try again.", "error");
            showToast("Unable to send your message. Please try again.", "error");
        } finally {
            isSubmitting = false;
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = "Send message";
            }
        }

    });

}
