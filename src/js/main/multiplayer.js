function createMultiplayer(scene, localPlayer, onPlayersChange, roomId = "default", onMapSync = null) {
    const ROOM_HOST_ID = "tocrooms-" + roomId + "-host-v1";
    const remotePlayers = new Map();
    const connections = new Set();
    let peer = null;
    let isHost = false;
    let startingHost = false;
    let reconnectTimer = null;
    let hostWatchdogTimer = null;
    let lastHostPacketAt = Date.now();
    let disposed = false;

    function mountGameMenuScript() {
        if (document.getElementById("tocroomsGameMenuScript")) return;
        const target = document.body || document.head || document.documentElement;
        if (!target) return;

        const menuScript = document.createElement("script");
        menuScript.id = "tocroomsGameMenuScript";
        menuScript.src = "../config/game-menu.js";
        target.appendChild(menuScript);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", mountGameMenuScript, { once: true });
    } else {
        mountGameMenuScript();
    }

    if (typeof createQuickChat === "function" && !document.getElementById("chatSystem")) {
        const quickChatApi = createQuickChat(localPlayer, {
            sendChatMessage: (text) => sendChatMessage(text)
        });
        window.tocroomsQuickChat = quickChatApi;
    }

    function getRoomPlayerCount() {
        return 1 + remotePlayers.size;
    }

    function getRoomPlayerNames() {
        return [
            localPlayer.username || "Guest",
            ...Array.from(remotePlayers.values()).map((remote) => remote.username || "Guest")
        ];
    }

    function getPlayersList() {
        const list = [
            {
                id: "local",
                username: localPlayer.username || "Guest",
                isLocal: true
            }
        ];
        remotePlayers.forEach((remote, id) => {
            list.push({
                id: id,
                username: remote.username || "Guest",
                isLocal: false
            });
        });
        return list;
    }

    function pushCountToConnections(targetPeerId = null) {
        if (!isHost) return;
        const payload = {
            type: "player_count_response",
            roomId: roomId,
            count: getRoomPlayerCount(),
            players: getRoomPlayerNames()
        };

        connections.forEach((conn) => {
            if (!conn || !conn.open) return;
            if (targetPeerId && conn.peer !== targetPeerId) return;
            try { conn.send(payload); } catch (e) {}
        });
    }

    function notifyPlayersChange() {
        if (isHost) {
            pushCountToConnections();
        }

        const players = getPlayersList();

        try {
            window.dispatchEvent(
                new CustomEvent("tocrooms:players-updated", {
                    detail: { players }
                })
            );
        } catch (e) {}

        if (typeof onPlayersChange === "function") {
            try { onPlayersChange(players); } catch (e) {}
        }
    }

    function broadcast(payload, excludePeerId = null) {
        connections.forEach((conn) => {
            if (!conn || !conn.open) return;
            if (excludePeerId && conn.peer === excludePeerId) return;
            try { conn.send(payload); } catch (e) {}
        });
    }

    function sendPlayerState(targetConn = null) {
        if (!localPlayer || !localPlayer.mesh) return;

        const moveState = typeof localPlayer.getMoveState === "function"
            ? localPlayer.getMoveState()
            : { isMoving: false, isGrounded: true, velocityY: 0 };

        const winsCount = typeof getLocalWins === "function" ? getLocalWins() : 0;

        const payload = {
            type: "player_state",
            peerId: peer && peer.id ? peer.id : null,
            username: localPlayer.username,
            colors: typeof getPlayerColors === "function" ? getPlayerColors() : null,
            wins: winsCount,
            x: localPlayer.mesh.position.x,
            y: localPlayer.mesh.position.y,
            z: localPlayer.mesh.position.z,
            rotY: localPlayer.mesh.rotation.y,
            isMoving: moveState.isMoving,
            isGrounded: moveState.isGrounded,
            velocityY: moveState.velocityY
        };

        if (targetConn) {
            if (targetConn.open) {
                try { targetConn.send(payload); } catch (e) {}
            }
        } else {
            broadcast(payload);
        }
    }

    function sendChatMessage(text) {
        if (!text) return;
        const payload = {
            type: "player_chat",
            peerId: peer && peer.id ? peer.id : null,
            text: text
        };
        broadcast(payload);
    }

    function sendMapSync(payload) {
        if (!payload) return;
        broadcast({
            type: "lavamountain_sync",
            ...payload
        });
    }

    function requestMapState() {
        if (isHost) return;
        broadcast({ type: "request_map_sync" });
    }

    function removeRemotePlayer(targetId) {
        if (!targetId) return;
        const remote = remotePlayers.get(targetId);
        if (remote) {
            try { remote.remove(); } catch (e) {}
            remotePlayers.delete(targetId);
            notifyPlayersChange();
        }
    }

    function clearTimers() {
        if (reconnectTimer) {
            clearTimeout(reconnectTimer);
            reconnectTimer = null;
        }
        if (hostWatchdogTimer) {
            clearInterval(hostWatchdogTimer);
            hostWatchdogTimer = null;
        }
    }

    function scheduleHostPromotion(delay = 300) {
        if (disposed || isHost || startingHost || reconnectTimer) return;
        reconnectTimer = setTimeout(() => {
            reconnectTimer = null;
            if (disposed || isHost || startingHost) return;
            claimHostRole();
        }, delay);
    }

    function startWatchdog() {
        if (hostWatchdogTimer) clearInterval(hostWatchdogTimer);
        hostWatchdogTimer = setInterval(() => {
            if (disposed || isHost) return;
            const hasOpenHostConn = Array.from(connections).some((c) => c && c.open && c.peer === ROOM_HOST_ID);
            if (!hasOpenHostConn && Date.now() - lastHostPacketAt > 2500) {
                scheduleHostPromotion(200 + Math.floor(Math.random() * 250));
            }
        }, 1000);
    }

    function claimHostRole() {
        if (disposed || isHost || startingHost || typeof Peer === "undefined") return;
        startingHost = true;

        const oldPeer = peer;
        connections.forEach((c) => {
            try { c.close(); } catch (e) {}
        });
        connections.clear();

        const hostPeer = new Peer(ROOM_HOST_ID);
        peer = hostPeer;

        if (oldPeer && !oldPeer.destroyed) {
            try { oldPeer.destroy(); } catch (e) {}
        }

        hostPeer.on("open", () => {
            startingHost = false;
            if (disposed) return;
            isHost = true;
            lastHostPacketAt = Date.now();
            notifyPlayersChange();
            sendPlayerState();
            window.dispatchEvent(new CustomEvent("tocrooms:host-promoted", { detail: { roomId } }));
        });

        hostPeer.on("connection", (conn) => {
            setupConnection(conn);
        });

        hostPeer.on("error", (err) => {
            startingHost = false;
            if (disposed) return;
            if (err && err.type === "unavailable-id") {
                connectAsClient();
            } else {
                scheduleHostPromotion(600 + Math.floor(Math.random() * 400));
            }
        });
    }

    function handleMessage(fromPeerId, data) {
        if (!data || !data.type) return;

        if (fromPeerId === ROOM_HOST_ID) {
            lastHostPacketAt = Date.now();
        }

        if (data.type === "get_player_count") {
            if (isHost) {
                pushCountToConnections(fromPeerId);
            }
            return;
        }

        if (data.type === "request_map_sync") {
            if (isHost) {
                window.dispatchEvent(
                    new CustomEvent("tocrooms:request-map-sync", {
                        detail: { targetPeerId: fromPeerId }
                    })
                );
            }
            return;
        }

        if (data.type === "lavamountain_sync") {
            if (typeof onMapSync === "function") {
                try { onMapSync(data); } catch (e) {}
            }
            if (isHost) {
                broadcast(data, fromPeerId);
            }
            return;
        }

        if (data.type === "player_state") {
            const senderId = data.peerId || fromPeerId;
            if (!senderId || (peer && senderId === peer.id)) return;

            let remote = remotePlayers.get(senderId);

            if (!remote) {
                try {
                    remote = createRemotePlayer(scene, data.username, data.colors, data.wins || 0);
                } catch (e) {
                    return;
                }
                if (!remote) return;
                remote.username = data.username || "Guest";
                remotePlayers.set(senderId, remote);
                notifyPlayersChange();
            } else if (data.username && remote.username !== data.username) {
                remote.username = data.username;
                notifyPlayersChange();
            }

            try { remote.setState(data); } catch (e) {}
            if (typeof remote.setWins === "function" && typeof data.wins === "number") {
                try { remote.setWins(data.wins); } catch (e) {}
            }

            if (isHost) {
                broadcast({ ...data, peerId: senderId }, fromPeerId);
            }
        } else if (data.type === "player_chat") {
            const senderId = data.peerId || fromPeerId;
            const remote = remotePlayers.get(senderId);
            if (remote && data.text && typeof setSpeechBubble === "function") {
                try { setSpeechBubble(remote.mesh, data.text); } catch (e) {}
            }
            if (isHost) {
                broadcast({ ...data, peerId: senderId }, fromPeerId);
            }
        } else if (data.type === "player_leave") {
            const targetId = data.peerId || fromPeerId;
            removeRemotePlayer(targetId);
            if (isHost) {
                broadcast({ type: "player_leave", peerId: targetId }, fromPeerId);
            }
        }
    }

    function setupConnection(conn) {
        if (!conn) return;
        connections.add(conn);

        conn.on("open", () => {
            if (conn.peer === ROOM_HOST_ID) {
                lastHostPacketAt = Date.now();
            }
            sendPlayerState(conn);
            if (isHost) {
                pushCountToConnections(conn.peer);
                window.dispatchEvent(
                    new CustomEvent("tocrooms:request-map-sync", {
                        detail: { targetPeerId: conn.peer }
                    })
                );
            } else if (conn.peer === ROOM_HOST_ID) {
                requestMapState();
            }
        });

        conn.on("data", (data) => {
            handleMessage(conn.peer, data);
        });

        conn.on("close", () => {
            connections.delete(conn);
            const wasHostConn = !isHost && conn.peer === ROOM_HOST_ID;
            removeRemotePlayer(conn.peer);

            if (isHost) {
                pushCountToConnections();
                broadcast({ type: "player_leave", peerId: conn.peer }, conn.peer);
            } else if (wasHostConn) {
                scheduleHostPromotion(200 + Math.floor(Math.random() * 300));
            }
        });

        conn.on("error", () => {
            connections.delete(conn);
            const wasHostConn = !isHost && conn.peer === ROOM_HOST_ID;
            removeRemotePlayer(conn.peer);
            if (!isHost && wasHostConn) {
                scheduleHostPromotion(250 + Math.floor(Math.random() * 350));
            }
        });
    }

    function connectAsClient() {
        if (disposed || typeof Peer === "undefined") return;
        isHost = false;
        startingHost = false;

        const oldPeer = peer;
        const clientPeer = new Peer();
        peer = clientPeer;

        if (oldPeer && !oldPeer.destroyed) {
            try { oldPeer.destroy(); } catch (e) {}
        }

        clientPeer.on("open", () => {
            if (disposed) return;
            const conn = clientPeer.connect(ROOM_HOST_ID, { reliable: true });
            setupConnection(conn);
            notifyPlayersChange();
            requestMapState();
        });

        clientPeer.on("error", () => {
            if (disposed) return;
            scheduleHostPromotion(350 + Math.floor(Math.random() * 350));
        });
    }

    function leave() {
        disposed = true;
        clearTimers();
        broadcast({
            type: "player_leave",
            peerId: peer && peer.id ? peer.id : null
        });
        remotePlayers.forEach((remote) => {
            try { remote.remove(); } catch (e) {}
        });
        remotePlayers.clear();
        connections.forEach((conn) => {
            try { conn.close(); } catch (e) {}
        });
        connections.clear();
        if (peer && !peer.destroyed) {
            try { peer.destroy(); } catch (e) {}
        }
    }

    function init() {
        notifyPlayersChange();
        if (typeof Peer === "undefined") return;

        startWatchdog();
        claimHostRole();
        window.addEventListener("beforeunload", leave);
    }

    let lastSent = 0;
    let lastSyncFrameTime = performance.now();
    let prevX = localPlayer && localPlayer.mesh ? localPlayer.mesh.position.x : 0;
    let prevY = localPlayer && localPlayer.mesh ? localPlayer.mesh.position.y : 0;
    let prevZ = localPlayer && localPlayer.mesh ? localPlayer.mesh.position.z : 0;
    let prevRotY = localPlayer && localPlayer.mesh ? localPlayer.mesh.rotation.y : 0;
    let prevWins = typeof getLocalWins === "function" ? getLocalWins() : 0;
    let prevIsMoving = false;
    let prevIsGrounded = true;

    function sync() {
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastSyncFrameTime) / 1000));
        lastSyncFrameTime = now;

        remotePlayers.forEach((remote, id) => {
            try {
                if (remote && typeof remote.updateSmooth === "function") {
                    remote.updateSmooth(0.28, dt);
                }
            } catch (e) {
                removeRemotePlayer(id);
            }
        });

        if (!localPlayer || !localPlayer.mesh) return;

        const x = localPlayer.mesh.position.x;
        const y = localPlayer.mesh.position.y;
        const z = localPlayer.mesh.position.z;
        const rotY = localPlayer.mesh.rotation.y;
        const wins = typeof getLocalWins === "function" ? getLocalWins() : 0;

        const moveState = typeof localPlayer.getMoveState === "function"
            ? localPlayer.getMoveState()
            : { isMoving: false, isGrounded: true, velocityY: 0 };

        const moved =
            Math.abs(x - prevX) > 0.001 ||
            Math.abs(y - prevY) > 0.001 ||
            Math.abs(z - prevZ) > 0.001 ||
            Math.abs(rotY - prevRotY) > 0.001 ||
            wins !== prevWins ||
            moveState.isMoving !== prevIsMoving ||
            moveState.isGrounded !== prevIsGrounded;

        if (moved || now - lastSent >= 100) {
            lastSent = now;
            prevX = x;
            prevY = y;
            prevZ = z;
            prevRotY = rotY;
            prevWins = wins;
            prevIsMoving = moveState.isMoving;
            prevIsGrounded = moveState.isGrounded;
            sendPlayerState();
        }
    }

    init();
    const api = {
        sync,
        sendChatMessage,
        sendMapSync,
        requestMapState,
        leave,
        getPlayers: getPlayersList,
        isHost: () => isHost
    };
    window.multiplayerInstance = api;
    return api;
}