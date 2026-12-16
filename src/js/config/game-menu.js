(function () {
    if (window.__tocroomsGameMenuLoaded) return;
    window.__tocroomsGameMenuLoaded = true;

    const SENS_KEY = "tocrooms_camera_sensitivity";
    const ZOOM_SENS_KEY = "tocrooms_zoom_sensitivity";
    const INVERT_Y_KEY = "tocrooms_invert_y";
    const SHOW_PLAYERS_KEY = "tocrooms_show_player_list";
    const AUTO_HIDE_HUD_KEY = "tocrooms_auto_hide_hud_when_menu_open";
    const COMPACT_LIST_KEY = "tocrooms_compact_player_list";

    const DEFAULTS = {
        sensitivity: 1.0,
        zoomSensitivity: 1.0,
        invertY: false,
        showPlayers: true,
        autoHideHud: false,
        compactList: false
    };

    let isOpen = false;
    let currentPlayers = [];

    function readFloat(key, min, max, fallback) {
        try {
            const raw = localStorage.getItem(key);
            if (raw === null) return fallback;
            const val = parseFloat(raw);
            if (Number.isFinite(val) && val >= min && val <= max) return val;
        } catch (e) {}
        return fallback;
    }

    function readBool(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            if (raw === null) return fallback;
            return raw === "true";
        } catch (e) {}
        return fallback;
    }

    function getAllSettings() {
        return {
            sensitivity: readFloat(SENS_KEY, 0.1, 3.0, DEFAULTS.sensitivity),
            zoomSensitivity: readFloat(ZOOM_SENS_KEY, 0.1, 3.0, DEFAULTS.zoomSensitivity),
            invertY: readBool(INVERT_Y_KEY, DEFAULTS.invertY),
            showPlayers: readBool(SHOW_PLAYERS_KEY, DEFAULTS.showPlayers),
            autoHideHud: readBool(AUTO_HIDE_HUD_KEY, DEFAULTS.autoHideHud),
            compactList: readBool(COMPACT_LIST_KEY, DEFAULTS.compactList)
        };
    }

    function saveSettings(settings) {
        try {
            localStorage.setItem(SENS_KEY, String(settings.sensitivity));
            localStorage.setItem(ZOOM_SENS_KEY, String(settings.zoomSensitivity));
            localStorage.setItem(INVERT_Y_KEY, String(settings.invertY));
            localStorage.setItem(SHOW_PLAYERS_KEY, String(settings.showPlayers));
            localStorage.setItem(AUTO_HIDE_HUD_KEY, String(settings.autoHideHud));
            localStorage.setItem(COMPACT_LIST_KEY, String(settings.compactList));
        } catch (e) {}
    }

    function applyHUDState(settings) {
        const hudBox = document.querySelector(".player-list-box");
        const leaveBtn = document.querySelector(".leave-btn");
        const menuTriggerBtn = document.getElementById("tocroomsHudMenuBtn");
        const shouldHideForMenu = isOpen && settings.autoHideHud;

        if (hudBox) {
            hudBox.style.display = shouldHideForMenu || !settings.showPlayers ? "none" : "";
        }
        if (leaveBtn) {
            leaveBtn.style.display = shouldHideForMenu ? "none" : "";
        }
        if (menuTriggerBtn) {
            menuTriggerBtn.style.display = shouldHideForMenu ? "none" : "";
        }
    }

    function emitSettingsEvents(settings) {
        window.dispatchEvent(
            new CustomEvent("tocrooms:camera-sensitivity", {
                detail: { sensitivity: settings.sensitivity }
            })
        );
        window.dispatchEvent(
            new CustomEvent("tocrooms:zoom-sensitivity", {
                detail: { zoomSensitivity: settings.zoomSensitivity }
            })
        );
        window.dispatchEvent(
            new CustomEvent("tocrooms:invert-y", {
                detail: { invertY: settings.invertY }
            })
        );
        window.dispatchEvent(
            new CustomEvent("tocrooms:settings-updated", {
                detail: { ...settings }
            })
        );
        applyHUDState(settings);
    }

    function syncControlsToUI(settings) {
        const sensSlider = document.getElementById("tocroomsSensSlider");
        const sensValue = document.getElementById("tocroomsSensValue");
        const zoomSlider = document.getElementById("tocroomsZoomSensSlider");
        const zoomValue = document.getElementById("tocroomsZoomSensValue");
        const invertCheck = document.getElementById("tocroomsInvertY");
        const showHudCheck = document.getElementById("tocroomsToggleHudPlayers");
        const autoHideCheck = document.getElementById("tocroomsAutoHideHud");
        const compactCheck = document.getElementById("tocroomsCompactList");

        if (sensSlider && sensValue) {
            sensSlider.value = String(settings.sensitivity);
            sensValue.textContent = settings.sensitivity.toFixed(1);
        }
        if (zoomSlider && zoomValue) {
            zoomSlider.value = String(settings.zoomSensitivity);
            zoomValue.textContent = settings.zoomSensitivity.toFixed(1);
        }
        if (invertCheck) invertCheck.checked = settings.invertY;
        if (showHudCheck) showHudCheck.checked = settings.showPlayers;
        if (autoHideCheck) autoHideCheck.checked = settings.autoHideHud;
        if (compactCheck) compactCheck.checked = settings.compactList;

        refreshPlayersList();
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function buildHudMenuButton() {
        if (document.getElementById("tocroomsHudMenuBtn")) return;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.id = "tocroomsHudMenuBtn";
        btn.className = "tocrooms-hud-menu-btn";
        btn.textContent = "Menu";

        btn.addEventListener("mousedown", (e) => e.stopPropagation());
        btn.addEventListener("mouseup", (e) => e.stopPropagation());
        btn.addEventListener("click", () => setMenuOpen(!isOpen));

        const leaveBtn = document.querySelector(".leave-btn");
        if (leaveBtn && leaveBtn.parentNode) {
            leaveBtn.insertAdjacentElement("afterend", btn);
        } else {
            document.body.appendChild(btn);
        }
    }

    function buildMenuDOM() {
        buildHudMenuButton();

        if (document.getElementById("tocroomsEscOverlay")) return;

        const overlay = document.createElement("div");
        overlay.id = "tocroomsEscOverlay";
        const initial = getAllSettings();

        overlay.innerHTML = `
            <div class="tocrooms-esc-window" role="dialog" aria-modal="true" aria-label="Game Menu">
                <div class="tocrooms-esc-titlebar">
                    <span>Menu</span>
                    <button type="button" class="tocrooms-esc-close" id="tocroomsEscCloseBtn">X</button>
                </div>
                <div class="tocrooms-esc-tabs">
                    <button type="button" class="tocrooms-esc-tab active" data-tab="players">Server Players (<span id="tocroomsMenuPlayerCount">1</span>)</button>
                    <button type="button" class="tocrooms-esc-tab" data-tab="settings">Settings</button>
                </div>
                <div class="tocrooms-esc-body">
                    <div class="tocrooms-esc-panel active" id="tocroomsPanel-players">
                        <div class="tocrooms-section-title">Connected Players in Room</div>
                        <ul class="tocrooms-server-players ${initial.compactList ? "compact" : ""}" id="tocroomsMenuPlayerList"></ul>
                    </div>
                    <div class="tocrooms-esc-panel" id="tocroomsPanel-settings">
                        <div class="tocrooms-section-title">Camera & Controls</div>

                        <div class="tocrooms-setting-row">
                            <div class="tocrooms-setting-label">
                                <span>Camera Sensitivity</span>
                                <span id="tocroomsSensValue">${initial.sensitivity.toFixed(1)}</span>
                            </div>
                            <input type="range" id="tocroomsSensSlider" min="0.1" max="3.0" step="0.1" value="${initial.sensitivity}">
                        </div>

                        <div class="tocrooms-setting-row">
                            <div class="tocrooms-setting-label">
                                <span>Zoom Sensitivity</span>
                                <span id="tocroomsZoomSensValue">${initial.zoomSensitivity.toFixed(1)}</span>
                            </div>
                            <input type="range" id="tocroomsZoomSensSlider" min="0.1" max="3.0" step="0.1" value="${initial.zoomSensitivity}">
                        </div>

                        <div class="tocrooms-setting-row">
                            <label class="tocrooms-setting-label" style="cursor:pointer;">
                                <span>Invert Vertical Camera (Y-Axis)</span>
                                <input type="checkbox" id="tocroomsInvertY" ${initial.invertY ? "checked" : ""}>
                            </label>
                        </div>

                        <div class="tocrooms-section-title" style="margin-top: 14px;">Interface</div>

                        <div class="tocrooms-setting-row">
                            <label class="tocrooms-setting-label" style="cursor:pointer;">
                                <span>Show Player List HUD</span>
                                <input type="checkbox" id="tocroomsToggleHudPlayers" ${initial.showPlayers ? "checked" : ""}>
                            </label>
                        </div>

                        <div class="tocrooms-setting-row">
                            <label class="tocrooms-setting-label" style="cursor:pointer;">
                                <span>Auto-Hide HUD While Menu Is Open</span>
                                <input type="checkbox" id="tocroomsAutoHideHud" ${initial.autoHideHud ? "checked" : ""}>
                            </label>
                            <div class="tocrooms-setting-desc">Hides top-left and top-right HUD elements when ESC menu is open.</div>
                        </div>

                        <div class="tocrooms-setting-row">
                            <label class="tocrooms-setting-label" style="cursor:pointer;">
                                <span>Compact Player List Rows</span>
                                <input type="checkbox" id="tocroomsCompactList" ${initial.compactList ? "checked" : ""}>
                            </label>
                        </div>
                    </div>
                </div>
                <div class="tocrooms-esc-footer">
                    <button type="button" class="tocrooms-btn tocrooms-btn-reset" id="tocroomsResetSettingsBtn">Reset Defaults</button>
                    <div class="tocrooms-footer-right">
                        <button type="button" class="tocrooms-btn" id="tocroomsResumeBtn">Resume</button>
                        <a class="tocrooms-btn tocrooms-btn-danger" href="../maps.html">Leave Map</a>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);

        const winBox = overlay.querySelector(".tocrooms-esc-window");
        ["mousedown", "mouseup", "mousemove", "wheel"].forEach((evt) => {
            winBox.addEventListener(evt, (e) => e.stopPropagation());
        });

        overlay.addEventListener("click", (e) => {
            if (e.target === overlay) setMenuOpen(false);
        });

        document.getElementById("tocroomsEscCloseBtn").addEventListener("click", () => setMenuOpen(false));
        document.getElementById("tocroomsResumeBtn").addEventListener("click", () => setMenuOpen(false));

        overlay.querySelectorAll(".tocrooms-esc-tab").forEach((btn) => {
            btn.addEventListener("click", () => {
                overlay.querySelectorAll(".tocrooms-esc-tab").forEach((b) => b.classList.remove("active"));
                overlay.querySelectorAll(".tocrooms-esc-panel").forEach((p) => p.classList.remove("active"));
                btn.classList.add("active");
                const panel = document.getElementById("tocroomsPanel-" + btn.dataset.tab);
                if (panel) panel.classList.add("active");
            });
        });

        function updateFromUI() {
            const next = {
                sensitivity: parseFloat(document.getElementById("tocroomsSensSlider").value),
                zoomSensitivity: parseFloat(document.getElementById("tocroomsZoomSensSlider").value),
                invertY: document.getElementById("tocroomsInvertY").checked,
                showPlayers: document.getElementById("tocroomsToggleHudPlayers").checked,
                autoHideHud: document.getElementById("tocroomsAutoHideHud").checked,
                compactList: document.getElementById("tocroomsCompactList").checked
            };

            document.getElementById("tocroomsSensValue").textContent = next.sensitivity.toFixed(1);
            document.getElementById("tocroomsZoomSensValue").textContent = next.zoomSensitivity.toFixed(1);

            const listEl = document.getElementById("tocroomsMenuPlayerList");
            if (listEl) {
                listEl.classList.toggle("compact", next.compactList);
            }

            saveSettings(next);
            emitSettingsEvents(next);
        }

        [
            "tocroomsSensSlider",
            "tocroomsZoomSensSlider",
            "tocroomsInvertY",
            "tocroomsToggleHudPlayers",
            "tocroomsAutoHideHud",
            "tocroomsCompactList"
        ].forEach((id) => {
            const el = document.getElementById(id);
            if (!el) return;
            const evtName = el.type === "range" ? "input" : "change";
            el.addEventListener(evtName, updateFromUI);
        });

        document.getElementById("tocroomsResetSettingsBtn").addEventListener("click", () => {
            const resetValues = { ...DEFAULTS };
            saveSettings(resetValues);
            syncControlsToUI(resetValues);
            emitSettingsEvents(resetValues);
        });

        emitSettingsEvents(initial);
        refreshPlayersList();
    }

    function refreshPlayersList(playersFromEvent = null) {
        if (Array.isArray(playersFromEvent)) {
            currentPlayers = playersFromEvent;
        } else if (window.multiplayerInstance && typeof window.multiplayerInstance.getPlayers === "function") {
            currentPlayers = window.multiplayerInstance.getPlayers();
        } else {
            const localName = localStorage.getItem("tocrooms_anon_id") || "Guest";
            currentPlayers = [{ id: "local", username: localName, isLocal: true }];
        }

        const listEl = document.getElementById("tocroomsMenuPlayerList");
        const countEl = document.getElementById("tocroomsMenuPlayerCount");
        if (!listEl || !countEl) return;

        countEl.textContent = String(currentPlayers.length);
        listEl.innerHTML = "";

        currentPlayers.forEach((p) => {
            const li = document.createElement("li");
            li.innerHTML = `
                <span>${escapeHtml(p.username || "Guest")}</span>
                ${p.isLocal ? '<span class="tocrooms-badge-you">You</span>' : ""}
            `;
            listEl.appendChild(li);
        });
    }

    function setMenuOpen(open) {
        isOpen = Boolean(open);
        const overlay = document.getElementById("tocroomsEscOverlay");
        if (!overlay) return;

        if (isOpen) {
            refreshPlayersList();
            overlay.classList.add("open");
            if (document.pointerLockElement) {
                try { document.exitPointerLock(); } catch (e) {}
            }
        } else {
            overlay.classList.remove("open");
        }

        applyHUDState(getAllSettings());
    }

    window.addEventListener("tocrooms:players-updated", (e) => {
        if (e && e.detail && Array.isArray(e.detail.players)) {
            refreshPlayersList(e.detail.players);
        }
    });

    window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !e.repeat) {
            e.preventDefault();
            setMenuOpen(!isOpen);
        }
    });

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", buildMenuDOM);
    } else {
        buildMenuDOM();
    }
})();