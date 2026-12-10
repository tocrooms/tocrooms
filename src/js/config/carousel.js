(function () {
    const track = document.getElementById("bestMapsCarousel");
    if (!track) return;

    const PX_PER_SECOND = 48;
    let lastTime = performance.now();
    let carry = 0;
    let paused = false;
    let touchResumeTimer = null;

    function getGap() {
        const styles = window.getComputedStyle(track);
        return parseFloat(styles.gap || styles.columnGap || 16) || 16;
    }

    function getCardStepWidth(card) {
        return card.getBoundingClientRect().width + getGap();
    }

    function updateCenterFocus() {
        const trackRect = track.getBoundingClientRect();
        if (!trackRect.width) return;

        const centerX = trackRect.left + trackRect.width / 2;
        const maxDistance = trackRect.width * 0.44;
        const cards = track.querySelectorAll(".place-card");

        cards.forEach((card) => {
            const rect = card.getBoundingClientRect();
            const cardCenterX = rect.left + rect.width / 2;
            const distance = Math.abs(centerX - cardCenterX);
            const normalized = Math.max(0, 1 - distance / maxDistance);
            const focus = normalized * normalized * (3 - 2 * normalized);
            card.style.setProperty("--focus", focus.toFixed(3));
        });
    }

    function tick(now) {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        if (!document.hidden && !paused) {
            const firstCard = track.querySelector(".place-card");
            if (firstCard) {
                const stepWidth = getCardStepWidth(firstCard);
                carry += PX_PER_SECOND * dt;

                const delta = Math.floor(carry);
                if (delta > 0) {
                    carry -= delta;
                    track.scrollLeft += delta;
                }

                if (track.scrollLeft >= stepWidth) {
                    track.scrollLeft -= stepWidth;
                    track.appendChild(firstCard);
                }
            }
        }

        updateCenterFocus();
        requestAnimationFrame(tick);
    }

    track.addEventListener("mouseenter", () => {
        paused = true;
    });

    track.addEventListener("mouseleave", () => {
        paused = false;
        lastTime = performance.now();
    });

    track.addEventListener("focusin", () => {
        paused = true;
    });

    track.addEventListener("focusout", () => {
        paused = false;
        lastTime = performance.now();
    });

    track.addEventListener("touchstart", () => {
        paused = true;
        clearTimeout(touchResumeTimer);
    }, { passive: true });

    track.addEventListener("touchend", () => {
        clearTimeout(touchResumeTimer);
        touchResumeTimer = setTimeout(() => {
            paused = false;
            lastTime = performance.now();
        }, 1200);
    }, { passive: true });

    window.addEventListener("resize", () => {
        track.scrollLeft = 0;
        carry = 0;
        updateCenterFocus();
    });

    updateCenterFocus();
    requestAnimationFrame(tick);
})();