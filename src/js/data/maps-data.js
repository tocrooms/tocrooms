const mapsData = [
    {
        name: "Mountain",
        mapNameAttr: "mountain",
        descAttr: "a simple green flat terrain",
        authorAttr: "hecctor",
        pageHref: "maps/mountain.html",
        playHref: "basemaps/mountain.html",
        roomCountKey: "mountain",
        releaseDate: "Nov 25, 2026",
        updateDate: "Nov 29, 2026",
        description: "A simple green flat terrain",
        authorLabel: "Hecctor"
    },
    {
        name: "Obby Tower",
        mapNameAttr: "obby tower",
        descAttr: "a simple green flat terrain",
        authorAttr: "hecctor",
        pageHref: "maps/obbytower.html",
        playHref: "basemaps/obbytower.html",
        roomCountKey: "obbytower",
        releaseDate: "Nov 25, 2026",
        updateDate: "Nov 28, 2026",
        description: "A simple green flat terrain",
        authorLabel: "Hecctor"
    },
    {
        name: "The Best Park",
        mapNameAttr: "the best park",
        descAttr: "a simple green flat terrain",
        authorAttr: "hecctor",
        pageHref: "maps/thebestpark.html",
        playHref: "basemaps/thebestpark.html",
        roomCountKey: "thebestpark",
        releaseDate: "Nov 29, 2026",
        updateDate: "Nov 29, 2026",
        description: "A simple green flat terrain",
        authorLabel: "Hecctor"
    },
    {
        name: "Obby 1",
        mapNameAttr: "obby 1",
        descAttr: "a simple obby",
        authorAttr: "hecctor",
        pageHref: "maps/obby1.html",
        playHref: "basemaps/obby1.html",
        roomCountKey: "obby1",
        releaseDate: "Nov 24, 2026",
        updateDate: "Nov 25, 2026",
        description: "A simple obby",
        authorLabel: "Hecctor"
    },
    {
        name: "Obby 2",
        mapNameAttr: "obby 2",
        descAttr: "a simple obby but better",
        authorAttr: "hecctor",
        pageHref: "maps/obby2.html",
        playHref: "basemaps/obby2.html",
        roomCountKey: "obby2",
        releaseDate: "Nov 24, 2026",
        updateDate: "Nov 24, 2026",
        description: "A simple obby but better",
        authorLabel: "Hecctor"
    },
    {
        name: "Obby 3",
        mapNameAttr: "obby 3",
        descAttr: "a simple obby but have evil lava",
        authorAttr: "hecctor",
        pageHref: "maps/obby3.html",
        playHref: "basemaps/obby3.html",
        roomCountKey: "obby3",
        releaseDate: "Nov 25, 2026",
        updateDate: "Nov 27, 2026",
        description: "A simple obby but have evil lava",
        authorLabel: "Hecctor"
    },
    {
        name: "Gravity Test",
        mapNameAttr: "gravity test",
        descAttr: "gravity test",
        authorAttr: "hecctor",
        pageHref: "maps/gravitytest.html",
        playHref: "basemaps/gravitytest.html",
        roomCountKey: "gravitytest",
        releaseDate: "Nov 23, 2026",
        updateDate: "Nov 23, 2026",
        description: "Gravity Test",
        authorLabel: "Hecctor"
    },
    {
        name: "Plane",
        mapNameAttr: "plane",
        descAttr: "a simple green flat terrain",
        authorAttr: "hecctor",
        pageHref: "maps/plane.html",
        playHref: "basemaps/plane.html",
        roomCountKey: "plane",
        releaseDate: "Nov 23, 2026",
        updateDate: "Nov 23, 2026",
        description: "A simple green flat terrain",
        authorLabel: "Hecctor"
    }
];

function getMapByKey(key) {
    const target = String(key || "").toLowerCase().trim();
    return mapsData.find(
        (m) =>
            m.roomCountKey.toLowerCase() === target ||
            m.mapNameAttr.toLowerCase() === target ||
            m.name.toLowerCase() === target
    ) || null;
}

function playMap(key) {
    const map = getMapByKey(key);
    if (map && map.playHref) {
        window.location.href = map.playHref;
    }
}

function openMapPage(key) {
    const map = getMapByKey(key);
    if (map && map.pageHref) {
        window.location.href = map.pageHref;
    }
}

function filterMaps(query) {
    const term = String(query || "").toLowerCase().trim();
    const cards = Array.from(document.querySelectorAll("#mapsGrid .place-card"));
    let visibleCount = 0;

    cards.forEach((card) => {
        const name = (card.dataset.mapName || "").toLowerCase();
        const desc = (card.dataset.mapDesc || "").toLowerCase();
        const author = (card.dataset.mapAuthor || "").toLowerCase();
        const match = !term || name.includes(term) || desc.includes(term) || author.includes(term);

        card.style.display = match ? "" : "none";
        if (match) visibleCount++;
    });

    const emptyEl = document.getElementById("mapSearchEmpty");
    if (emptyEl) {
        emptyEl.style.display = visibleCount === 0 ? "" : "none";
    }

    return visibleCount;
}

function clearMapSearch() {
    const input = document.getElementById("mapSearchInput");
    if (input) input.value = "";
    return filterMaps("");
}

function renderMaps() {
    const grid = document.getElementById("mapsGrid");
    if (!grid) return;

    grid.innerHTML = "";

    mapsData.forEach((map) => {
        const card = document.createElement("div");
        card.className = "place-card";
        card.setAttribute("data-map-name", map.mapNameAttr);
        card.setAttribute("data-map-desc", map.descAttr);
        card.setAttribute("data-map-author", map.authorAttr);
        card.setAttribute("data-play-href", map.playHref);

        const titleRow = document.createElement("div");
        titleRow.className = "map-title-row";

        const h2 = document.createElement("h2");
        const titleLink = document.createElement("a");
        titleLink.href = map.pageHref;
        titleLink.textContent = map.name;
        h2.appendChild(titleLink);

        const dateSpan = document.createElement("span");
        dateSpan.className = "map-release-date";
        dateSpan.innerHTML = ` Realease: ${map.releaseDate} <br> Update:ㅤ ${map.updateDate}`;

        titleRow.appendChild(h2);
        titleRow.appendChild(dateSpan);
        card.appendChild(titleRow);

        const metaLine = document.createElement("div");
        metaLine.className = "map-meta-line";

        const badge = document.createElement("span");
        badge.className = "player-count-badge";
        badge.setAttribute("data-room-count", map.roomCountKey);
        badge.textContent = "(0 players)";

        metaLine.appendChild(badge);
        card.appendChild(metaLine);

        const descP = document.createElement("p");
        descP.textContent = map.description;
        card.appendChild(descP);

        const metaH3 = document.createElement("h3");
        metaH3.className = "meta";
        metaH3.innerHTML = `By ${map.authorLabel} · <a href="${map.playHref}">Play Map</a>`;
        card.appendChild(metaH3);

        grid.appendChild(card);
    });
}

window.renderMaps = renderMaps;
window.getMapByKey = getMapByKey;
window.playMap = playMap;
window.openMapPage = openMapPage;
window.filterMaps = filterMaps;
window.clearMapSearch = clearMapSearch;

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderMaps);
} else {
    renderMaps();
}