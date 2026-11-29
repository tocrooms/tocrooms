(function () {
    const LOBBY_HOST_ID = "tocrooms-global-lobby-v1";

    if (document.getElementById("onlineUsersCount") && document.getElementById("onlineUsersList")) {
        return;
    }

    if (typeof Peer === "undefined") return;

    function getPeerKey() {
        let key = localStorage.getItem("tocrooms_peer_key");
        if (!key) {
            key = "user_" + Math.random().toString(36).slice(2, 10);
            localStorage.setItem("tocrooms_peer_key", key);
        }
        return key;
    }

    function getUsername() {
        return localStorage.getItem("tocrooms_anon_id") || "Guest";
    }

    function getPageLocation() {
        const path = (window.location.pathname || "").toLowerCase();
        if (path.includes("maps.html")) return "Maps";
        if (path.includes("customize.html")) return "Customize";
        if (path.includes("news.html")) return "News";
        if (path.includes("info.html")) return "Info";
        return document.title.replace(/^TocRooms\s*-\s*/i, "").trim() || "Browsing";
    }

    const myPeerKey = getPeerKey();
    let presencePeer = null;
    let hostConn = null;
    let reconnectTimer = null;

    function sendPresence(type = "lobby_heartbeat") {
        if (!hostConn || !hostConn.open) return;
        try {
            hostConn.send({
                type,
                id: myPeerKey,
                username: getUsername(),
                location: getPageLocation()
            });
        } catch (e) {}
    }

    function scheduleReconnect(delay = 1500) {
        if (reconnectTimer) return;
        reconnectTimer = setTimeout(() => {
            reconnectTimer = null;
            connectPresence();
        }, delay);
    }

    function connectPresence() {
        if (reconnectTimer) {
            clearTimeout(reconnectTimer);
            reconnectTimer = null;
        }

        if (presencePeer && !presencePeer.destroyed) {
            try { presencePeer.destroy(); } catch (e) {}
        }

        const peer = new Peer();
        presencePeer = peer;

        peer.on("open", () => {
            const conn = peer.connect(LOBBY_HOST_ID, { reliable: true });
            hostConn = conn;

            conn.on("open", () => {
                sendPresence("lobby_hello");
            });

            conn.on("close", () => {
                hostConn = null;
                scheduleReconnect(1200);
            });

            conn.on("error", () => {
                hostConn = null;
                scheduleReconnect(1200);
            });
        });

        peer.on("error", () => {
            scheduleReconnect(1500);
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        connectPresence();

        setInterval(() => {
            sendPresence("lobby_heartbeat");
        }, 1500);

        window.addEventListener("storage", (e) => {
            if (e.key === "tocrooms_anon_id") {
                sendPresence("lobby_heartbeat");
            }
        });

        window.addEventListener("beforeunload", () => {
            if (presencePeer && !presencePeer.destroyed) {
                try { presencePeer.destroy(); } catch (e) {}
            }
        });
    });
})();