(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

    const menuButton = document.querySelector(".menu-toggle");
    const navigation = document.querySelector("#primary-nav");

    if (menuButton && navigation) {
        const menuLabel = menuButton.querySelector("span");
        const closeMenu = () => {
            menuButton.setAttribute("aria-expanded", "false");
            menuButton.setAttribute("aria-label", "Open navigation");
            if (menuLabel) menuLabel.textContent = "Menu";
            navigation.classList.remove("is-open");
        };

        menuButton.addEventListener("click", () => {
            const expanded = menuButton.getAttribute("aria-expanded") === "true";
            const shouldOpen = !expanded;
            menuButton.setAttribute("aria-expanded", String(shouldOpen));
            menuButton.setAttribute("aria-label", shouldOpen ? "Close navigation" : "Open navigation");
            if (menuLabel) menuLabel.textContent = shouldOpen ? "Close" : "Menu";
            navigation.classList.toggle("is-open", shouldOpen);
            if (shouldOpen) {
                navigation.querySelector("a")?.focus();
            }
        });

        navigation.addEventListener("click", event => {
            if (event.target instanceof Element && event.target.closest("a")) {
                closeMenu();
            }
        });

        document.addEventListener("keydown", event => {
            if (event.key === "Escape" && navigation.classList.contains("is-open")) {
                closeMenu();
                menuButton.focus();
            }
        });

        document.addEventListener("click", event => {
            if (!navigation.classList.contains("is-open")) {
                return;
            }
            if (event.target instanceof Element &&
                !navigation.contains(event.target) &&
                !menuButton.contains(event.target)) {
                closeMenu();
            }
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 680) {
                closeMenu();
            }
        }, { passive: true });
    }

    const tabs = Array.from(document.querySelectorAll('[role="tab"][data-skills]'));
    const skillPanel = document.querySelector("#skill-panel");
    const skillChips = document.querySelector("#skill-chips");

    const selectTab = tab => {
        tabs.forEach(candidate => {
            const selected = candidate === tab;
            candidate.setAttribute("aria-selected", String(selected));
            candidate.tabIndex = selected ? 0 : -1;
        });

        if (skillPanel && skillChips) {
            skillPanel.setAttribute("aria-labelledby", tab.id);
            skillChips.replaceChildren(
                ...tab.dataset.skills.split("|").map(skill => {
                    const chip = document.createElement("span");
                    chip.textContent = skill;
                    return chip;
                })
            );
        }
    };

    tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => selectTab(tab));
        tab.addEventListener("keydown", event => {
            let nextIndex;
            if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
            if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
            if (event.key === "Home") nextIndex = 0;
            if (event.key === "End") nextIndex = tabs.length - 1;
            if (nextIndex !== undefined) {
                event.preventDefault();
                tabs[nextIndex].focus();
                selectTab(tabs[nextIndex]);
            }
        });
    });

    const revealItems = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && revealItems.length) {
        const revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-revealed");
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        revealItems.forEach(item => revealObserver.observe(item));
    } else {
        revealItems.forEach(item => item.classList.add("is-revealed"));
    }

    const hero = document.querySelector(".hero");
    const scene = document.querySelector(".hero-scene");
    const scene3d = document.querySelector(".scene-3d");
    const dustField = document.querySelector(".dust-field");
    const badges = Array.from(document.querySelectorAll(".scene-badge"));
    const magneticButtons = Array.from(document.querySelectorAll(".magnetic"));
    const canAnimatePointer = !motionPreference.matches && window.matchMedia("(pointer: fine)").matches;

    if (dustField) {
        for (let index = 0; index < 10; index += 1) {
            const speck = document.createElement("span");
            speck.style.left = `${8 + ((index * 37) % 84)}%`;
            speck.style.top = `${7 + ((index * 29) % 82)}%`;
            speck.style.animationDelay = `${-(index % 5)}s`;
            dustField.append(speck);
        }
    }

    if (canAnimatePointer) {
        magneticButtons.forEach(button => {
            const moveButton = event => {
                const bounds = button.getBoundingClientRect();
                const offsetX = event.clientX - (bounds.left + bounds.width / 2);
                const offsetY = event.clientY - (bounds.top + bounds.height / 2);
                button.style.transform = `translate(${offsetX * 0.25}px, ${offsetY * 0.25}px)`;
            };
            const resetButton = () => { button.style.transform = ""; };
            button.addEventListener("pointermove", moveButton);
            button.addEventListener("pointerleave", resetButton);
            button.addEventListener("blur", resetButton);
        });

        if (hero && scene && scene3d) {
            let visible = true;
            let frameId = 0;
            let pointerX = 0;
            let pointerY = 0;
            let currentX = 0;
            let currentY = 0;
            let velocityX = 0;
            let velocityY = 0;
            let pointerSX = 50;
            let pointerSY = 50;
            const stiffness = 0.1;
            const damping = 0.8;

            const render = () => {
                frameId = 0;
                if (!visible) return;

                velocityX = (velocityX + (pointerX - currentX) * stiffness) * damping;
                velocityY = (velocityY + (pointerY - currentY) * stiffness) * damping;
                currentX += velocityX;
                currentY += velocityY;
                hero.style.setProperty("--mx", currentX.toFixed(4));
                hero.style.setProperty("--my", currentY.toFixed(4));
                hero.style.setProperty("--sx", `${pointerSX.toFixed(2)}%`);
                hero.style.setProperty("--sy", `${pointerSY.toFixed(2)}%`);

                badges.forEach((badge, index) => {
                    const depthFactor = 0.035 + (index % 2) * 0.012;
                    badge.style.setProperty("--drift-x", `${(currentX * depthFactor * 90).toFixed(2)}px`);
                    badge.style.setProperty("--drift-y", `${(currentY * depthFactor * 70).toFixed(2)}px`);
                });

                const settled = Math.abs(pointerX - currentX) < 0.001 &&
                    Math.abs(pointerY - currentY) < 0.001 &&
                    Math.abs(velocityX) < 0.001 &&
                    Math.abs(velocityY) < 0.001;

                if (settled) {
                    currentX = pointerX;
                    currentY = pointerY;
                    hero.style.setProperty("--mx", currentX.toFixed(4));
                    hero.style.setProperty("--my", currentY.toFixed(4));
                    return;
                }
                frameId = window.requestAnimationFrame(render);
            };

            const requestRender = () => {
                if (visible && !frameId) frameId = window.requestAnimationFrame(render);
            };
            const handlePointerMove = event => {
                const bounds = scene.getBoundingClientRect();
                if (!bounds.width || !bounds.height) return;
                pointerX = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2));
                pointerY = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2));
                pointerSX = Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100));
                pointerSY = Math.max(0, Math.min(100, ((event.clientY - bounds.top) / bounds.height) * 100));
                requestRender();
            };
            const handlePointerLeave = () => {
                pointerX = 0;
                pointerY = 0;
                pointerSX = 50;
                pointerSY = 50;
                requestRender();
            };

            hero.addEventListener("pointermove", handlePointerMove, { passive: true });
            hero.addEventListener("pointerleave", handlePointerLeave, { passive: true });

            let sceneObserver;
            if ("IntersectionObserver" in window) {
                sceneObserver = new IntersectionObserver(entries => {
                    visible = entries[0].isIntersecting;
                    if (!visible && frameId) {
                        window.cancelAnimationFrame(frameId);
                        frameId = 0;
                        currentX = 0;
                        currentY = 0;
                        velocityX = 0;
                        velocityY = 0;
                        hero.style.setProperty("--mx", "0");
                        hero.style.setProperty("--my", "0");
                    }
                }, { threshold: 0 });
                sceneObserver.observe(scene);
            }

            window.addEventListener("pagehide", () => {
                hero.removeEventListener("pointermove", handlePointerMove);
                hero.removeEventListener("pointerleave", handlePointerLeave);
                if (frameId) window.cancelAnimationFrame(frameId);
                if (sceneObserver) sceneObserver.disconnect();
            }, { once: true });
        }
    }
})();
