window.TOCROOMS_VERSION = "BETA 1.2.1";

function applyTocRoomsVersion() {
    const version = window.TOCROOMS_VERSION || "";
    document.querySelectorAll("[data-version], [data-game-version]").forEach((el) => {
        el.textContent = version;
    });
}

function renderNavAnonName() {
    const nav = document.querySelector(".nav");
    if (!nav) return;

    const savedUsername = localStorage.getItem("tocrooms_anon_id");
    let anonSpan = nav.querySelector(".nav-anon-name");

    if (!savedUsername) {
        if (anonSpan) anonSpan.remove();
        return;
    }

    if (!anonSpan) {
        anonSpan = document.createElement("span");
        anonSpan.className = "nav-anon-name";
        nav.appendChild(anonSpan);
    }

    anonSpan.textContent = savedUsername;
}

function initHeaderUI() {
    applyTocRoomsVersion();
    renderNavAnonName();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHeaderUI);
} else {
    initHeaderUI();
}

window.addEventListener("storage", (e) => {
    if (e.key === "tocrooms_anon_id") {
        renderNavAnonName();
    }
});
