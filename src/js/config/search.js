document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("mapSearchInput");
    const clearBtn = document.getElementById("clearMapSearchBtn");
    const cards = Array.from(document.querySelectorAll("#mapsGrid .place-card"));
    const emptyState = document.getElementById("mapSearchEmpty");

    if (!searchInput || cards.length === 0) return;

    function normalizeText(value) {
        return (value || "").toString().toLowerCase().trim();
    }

    function filterMaps() {
        const query = normalizeText(searchInput.value);
        let visibleCount = 0;

        cards.forEach((card) => {
            const titleEl = card.querySelector("h2 a");
            const descEl = card.querySelector("p");
            const dateEl = card.querySelector(".map-release-date");

            const searchableText = normalizeText([
                card.dataset.mapName,
                card.dataset.mapDesc,
                card.dataset.mapAuthor,
                titleEl ? titleEl.textContent : "",
                descEl ? descEl.textContent : "",
                dateEl ? dateEl.textContent : ""
            ].join(" "));

            const isMatch = !query || searchableText.includes(query);
            card.style.display = isMatch ? "" : "none";

            if (isMatch) {
                visibleCount++;
            }
        });

        if (emptyState) {
            emptyState.style.display = visibleCount === 0 ? "block" : "none";
        }
    }

    searchInput.addEventListener("input", filterMaps);

    if (clearBtn) {
        clearBtn.addEventListener("click", () => {
            searchInput.value = "";
            filterMaps();
            searchInput.focus();
        });
    }
});