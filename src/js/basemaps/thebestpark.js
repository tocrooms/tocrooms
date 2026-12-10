
function createTheBestPark(scene) {
    const obstacleGroup = new THREE.Group();
    const platforms = [];

    const MAP_SIZE = 760;
    const HALF_MAP = MAP_SIZE / 2;

    function addBlock(x, y, z, w, h, d, color, options = {}) {
        const geo = new THREE.BoxGeometry(w, h, d);
        const mat = new THREE.MeshLambertMaterial({ color: color });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, y, z);
        obstacleGroup.add(mesh);

        if (options.solid !== false) {
            platforms.push({
                minX: x - w / 2,
                maxX: x + w / 2,
                minZ: z - d / 2,
                maxZ: z + d / 2,
                topY: y + h / 2,
                bottomY: y - h / 2,
                bounceForce: options.bounceForce || 0,
                stepUp: Boolean(options.stepUp)
            });
        }
        return mesh;
    }

    function addRamp(x, z, w, height, length, direction, color, baseY = 0) {
        const steps = Math.max(24, Math.round(height * 3));
        const stepH = height / steps;
        const stepL = length / steps;

        for (let i = 0; i < steps; i++) {
            const currentH = stepH * (i + 1);
            let sx = x;
            let sz = z;
            let sw = w;
            let sd = stepL;

            if (direction === "north") sz = z + length / 2 - stepL * i - stepL / 2;
            if (direction === "south") sz = z - length / 2 + stepL * i + stepL / 2;
            if (direction === "east") {
                sx = x - length / 2 + stepL * i + stepL / 2;
                sw = stepL;
                sd = w;
            }
            if (direction === "west") {
                sx = x + length / 2 - stepL * i - stepL / 2;
                sw = stepL;
                sd = w;
            }

            addBlock(sx, baseY + currentH / 2, sz, sw, currentH, sd, color, { stepUp: true });
        }
    }

    function addTree(tx, tz, scale = 1) {
        addBlock(tx, 3.5 * scale, tz, 2.2 * scale, 7 * scale, 2.2 * scale, 0x6b4423);
        addBlock(tx, 8 * scale, tz, 9.5 * scale, 3 * scale, 9.5 * scale, 0x228b22);
        addBlock(tx, 10.6 * scale, tz, 6.5 * scale, 2.5 * scale, 6.5 * scale, 0x2ca02c);
    }

    function addLampPost(lx, lz) {
        addBlock(lx, 4.5, lz, 0.9, 9, 0.9, 0x334155);
        addBlock(lx, 9.4, lz, 2.2, 1.0, 2.2, 0xfef08a, { solid: false });
    }

    function addBench(bx, bz, rotY = 0) {
        const cos = Math.cos(rotY);
        const sin = Math.sin(rotY);
        function place(lx, ly, lz, w, h, d, col, solid = true) {
            addBlock(bx + lx * cos + lz * sin, ly, bz - lx * sin + lz * cos, w, h, d, col, { solid, stepUp: solid });
        }
        place(0, 0.9, 0, 5.4, 0.5, 1.8, 0x92400e);
        place(-2.1, 0.45, 0, 0.5, 0.9, 1.7, 0x1e293b, false);
        place(2.1, 0.45, 0, 0.5, 0.9, 1.7, 0x1e293b, false);
        place(0, 1.65, -0.75, 5.4, 1.1, 0.35, 0x78350f, false);
    }

    function addSimpleHouse(hx, hz, wallCol, roofCol, rotY = 0) {
        const cos = Math.cos(rotY);
        const sin = Math.sin(rotY);
        const trimCol = 0xf8fafc;
        const woodFloorCol = 0x92400e;
        const stairCol = 0xb45309;

        function placePart(lx, ly, lz, w, h, d, col, opts = {}) {
            const wx = hx + lx * cos + lz * sin;
            const wz = hz - lx * sin + lz * cos;
            addBlock(wx, ly, wz, w, h, d, col, opts);
        }

        function placeRampRotated(lx, lz, w, height, length, direction, col, baseY) {
            const steps = Math.max(16, Math.round(height * 3));
            const stepH = height / steps;
            const stepL = length / steps;

            for (let i = 0; i < steps; i++) {
                const currentH = stepH * (i + 1);
                let curLx = lx;
                let curLz = lz;
                let sw = w;
                let sd = stepL;

                if (direction === "north") curLz = lz + length / 2 - stepL * i - stepL / 2;
                if (direction === "south") curLz = lz - length / 2 + stepL * i + stepL / 2;
                if (direction === "east") {
                    curLx = lx - length / 2 + stepL * i + stepL / 2;
                    sw = stepL;
                    sd = w;
                }
                if (direction === "west") {
                    curLx = lx + length / 2 - stepL * i - stepL / 2;
                    sw = stepL;
                    sd = w;
                }

                const wx = hx + curLx * cos + curLz * sin;
                const wz = hz - curLx * sin + curLz * cos;
                addBlock(wx, baseY + currentH / 2, wz, sw, currentH, sd, col, { stepUp: true });
            }
        }

        placePart(0, 0.3, 0, 19, 0.6, 17, 0x94a3b8, { stepUp: true });
        placePart(0, 0.65, 0, 17, 0.1, 15, woodFloorCol, { stepUp: true });
        placePart(0, 0.45, 10, 13, 0.4, 4, 0xcbd5e1, { stepUp: true });

        placePart(0, 5.5, -7, 18, 10, 2, wallCol);
        placePart(-8, 5.5, 0, 2, 10, 12, wallCol);
        placePart(8, 5.5, 0, 2, 10, 12, wallCol);
        placePart(-5.8, 5.5, 7, 6.4, 10, 2, wallCol);
        placePart(5.8, 5.5, 7, 6.4, 10, 2, wallCol);
        placePart(0, 9.0, 7, 5.2, 3.0, 2, wallCol);

        placePart(0, 2.7, 7.1, 3.2, 5.2, 0.4, 0x78350f, { solid: false });
        placePart(-5.8, 5.8, 7.1, 3.0, 2.8, 0.4, 0x7dd3fc, { solid: false });
        placePart(5.8, 5.8, 7.1, 3.0, 2.8, 0.4, 0x7dd3fc, { solid: false });

        placePart(-4, 5.6, 0, 8, 0.4, 12, woodFloorCol, { stepUp: true });
        placeRampRotated(4, 3, 3.5, 5.0, 7, "north", stairCol, 0.7);

        placePart(0, 8.5, 10, 14, 0.8, 4.2, roofCol, { stepUp: true });
        placePart(0, 11.2, 0, 21, 1.4, 19, roofCol, { stepUp: true });
        placePart(0, 12.5, 0, 14, 1.2, 12, trimCol, { stepUp: true });
        placeRampRotated(0, 10, 3.5, 3.5, 5, "south", stairCol, 0.8);
    }

    function addTrampoline(x, z, outerBounce = 1.65, innerBounce = 1.95) {
        addBlock(x, 0.6, z, 17, 1.2, 17, 0x1e293b);
        addBlock(x - 8, 1.45, z, 1, 0.9, 17, 0xfacc15);
        addBlock(x + 8, 1.45, z, 1, 0.9, 17, 0xfacc15);
        addBlock(x, 1.45, z - 8, 15, 0.9, 1, 0xfacc15);
        addBlock(x, 1.45, z + 8, 15, 0.9, 1, 0xfacc15);
        addBlock(x, 1.3, z, 14.5, 0.5, 14.5, 0x00b4ff, { bounceForce: outerBounce });
        addBlock(x, 1.38, z, 6.5, 0.4, 6.5, 0x38bdf8, { bounceForce: innerBounce });
        addRamp(x + 11, z, 6.5, 1.2, 5.5, "west", 0x475569);
    }

    const groundGeo = new THREE.BoxGeometry(MAP_SIZE, 1, MAP_SIZE);
    const groundMat = new THREE.MeshLambertMaterial({ color: 0x3d963d });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.y = -0.5;
    scene.add(ground);

    const borderWallColor = 0x64748b;
    addBlock(0, 6, -HALF_MAP, MAP_SIZE + 4, 12, 4, borderWallColor);
    addBlock(0, 6, HALF_MAP, MAP_SIZE + 4, 12, 4, borderWallColor);
    addBlock(-HALF_MAP, 6, 0, 4, 12, MAP_SIZE + 4, borderWallColor);
    addBlock(HALF_MAP, 6, 0, 4, 12, MAP_SIZE + 4, borderWallColor);

    const roadColor = 0x5c5c5c;
    const sidewalkColor = 0x9e9e9e;
    const stripeColor = 0xf1f5f9;

    addBlock(0, 0.04, 0, 32, 0.08, MAP_SIZE - 6, sidewalkColor, { stepUp: true });
    addBlock(0, 0.04, 0, MAP_SIZE - 6, 0.08, 32, sidewalkColor, { stepUp: true });
    addBlock(0, 0.07, 0, 24, 0.06, MAP_SIZE - 6, roadColor, { stepUp: true });
    addBlock(0, 0.07, 0, MAP_SIZE - 6, 0.06, 24, roadColor, { stepUp: true });
    addBlock(0, 0.08, 0, 28, 0.06, 28, 0x4b5563, { stepUp: true });

    [-190, 190].forEach((offset) => {
        addBlock(0, 0.06, offset, MAP_SIZE - 12, 0.06, 16, roadColor, { stepUp: true });
        addBlock(offset, 0.06, 0, 16, 0.06, MAP_SIZE - 12, roadColor, { stepUp: true });
    });

    for (let i = -350; i <= 350; i += 22) {
        if (Math.abs(i) > 20) {
            addBlock(0, 0.09, i, 1.2, 0.06, 6, stripeColor, { solid: false });
            addBlock(i, 0.09, 0, 6, 0.06, 1.2, stripeColor, { solid: false });
        }
    }

    addBlock(0, 0.14, 0, 12, 0.14, 12, 0xcbd5e1, { stepUp: true });
    addBlock(0, 0.24, 0, 6, 0.14, 6, 0x94a3b8, { stepUp: true });
    addBlock(0, 0.34, 0, 3.2, 0.16, 3.2, 0x2563eb, { solid: false });

    addLampPost(19, 19);
    addLampPost(-19, 19);
    addLampPost(19, -19);
    addLampPost(-19, -19);
    addLampPost(19, -110);
    addLampPost(-19, -110);
    addLampPost(19, 110);
    addLampPost(-19, 110);

    addBench(22, 42, -Math.PI / 2);
    addBench(-22, 42, Math.PI / 2);
    addBench(42, 22, Math.PI);
    addBench(42, -22, 0);
    addBench(-42, 22, Math.PI);
    addBench(-42, -22, 0);

    addTrampoline(-48, 48, 1.65, 1.95);
    addTrampoline(48, 48, 1.65, 1.95);
    addBlock(-230, 0.8, 0, 20, 1.6, 20, 0x311042);
    addBlock(-230, 1.6, 0, 16, 0.5, 16, 0xc026d3, { bounceForce: 2.25 });

    addSimpleHouse(-85, -265, 0xe2e8f0, 0xdc2626, 0);
    addSimpleHouse(0, -265, 0xfef9c3, 0x059669, 0);
    addSimpleHouse(85, -265, 0xfef3c7, 0x1d4ed8, 0);
    addSimpleHouse(-85, 265, 0xdcfce7, 0xb45309, Math.PI);
    addSimpleHouse(0, 265, 0xe0f2fe, 0x7c3aed, Math.PI);
    addSimpleHouse(85, 265, 0xede9fe, 0xbe123c, Math.PI);
    addSimpleHouse(-265, -85, 0xffe4e6, 0x0f766e, Math.PI / 2);
    addSimpleHouse(-265, 85, 0xf1f5f9, 0xd97706, Math.PI / 2);

    const treeSpots = [
        [-30, 88, 1.15], [-70, 32, 1.0], [-140, 50, 1.35], [-50, 140, 1.1],
        [-175, -155, 1.4], [-195, 165, 1.35], [175, -175, 1.3], [195, 175, 1.3],
        [-300, -120, 1.25], [-300, 120, 1.25], [300, -130, 1.2], [300, 130, 1.2],
        [-135, -310, 1.2], [135, -310, 1.2], [-135, 310, 1.2], [135, 310, 1.2]
    ];
    treeSpots.forEach(([tx, tz, sc]) => addTree(tx, tz, sc));

    function addSkyObby(startX, startZ, color, accentColor) {
        const stepCount = 76;
        const stepRise = 1.45;
        const stepDistance = 5.8;
        const platformSize = 4.8;
        const platformHeight = 0.8;
        const startTop = 1.45;
        let currentX = startX;
        let currentZ = startZ;

        addBlock(startX, 0.65, startZ, 12, 1.3, 12, 0x334155, { stepUp: true });
        addBlock(startX, 1.36, startZ, 9, 0.12, 9, color, { solid: false });

        for (let i = 0; i < stepCount; i++) {
            const angle = i * 0.58;
            currentX += Math.cos(angle) * stepDistance;
            currentZ += Math.sin(angle) * stepDistance;

            const topY = startTop + i * stepRise;
            const checkpoint = (i + 1) % 12 === 0;
            const size = checkpoint ? 7.2 : platformSize;
            const platformColor = checkpoint ? 0xfacc15 : (i % 2 === 0 ? color : accentColor);

            addBlock(
                currentX,
                topY - platformHeight / 2,
                currentZ,
                size,
                platformHeight,
                size,
                platformColor,
                { stepUp: true }
            );

            if (checkpoint) {
                addBlock(
                    currentX,
                    topY + 1.1,
                    currentZ,
                    0.45,
                    2.2,
                    0.45,
                    0xfef3c7,
                    { solid: false }
                );
            }
        }

        const finishTop = startTop + stepCount * stepRise;
        addBlock(currentX, finishTop - 0.2, currentZ, 12, 0.4, 12, 0x172554, { stepUp: true });
        addBlock(currentX, finishTop + 0.15, currentZ, 8, 0.3, 8, color, { solid: false });
        addBlock(currentX, finishTop + 4, currentZ, 1.2, 8, 1.2, accentColor, { solid: false });
        addBlock(currentX, finishTop + 8.5, currentZ, 5, 1, 5, 0xfef08a, { solid: false });
    }

    addSkyObby(-230, -220, 0x06b6d4, 0x0891b2);
    addSkyObby(230, -220, 0xa855f7, 0x7e22ce);
    addSkyObby(-230, 220, 0xf97316, 0xea580c);

    scene.add(obstacleGroup);

    return {
        platforms,
        groundY: 0
    };
}

function updatePlayerListUI(players) {
    const countEl = document.getElementById("playerCount");
    const listEl = document.getElementById("playerList");
    if (!countEl || !listEl) return;

    countEl.textContent = players.length;
    listEl.innerHTML = "";

    players.forEach((p) => {
        const li = document.createElement("li");
        li.textContent = p.isLocal ? p.username + " (You)" : p.username;
        if (p.isLocal) {
            li.classList.add("local-player");
        }
        listEl.appendChild(li);
    });
}

const canvas = document.getElementById("gameCanvas");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ec9f5);
scene.fog = new THREE.Fog(0x9ec9f5, 180, 680);

const camera = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(1);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 0.75);
dirLight.position.set(100, 200, 80);
scene.add(dirLight);

const parkMap = createTheBestPark(scene);
const player = createPlayer(scene);
const cameraController = createCameraController(camera, parkMap.platforms);
const multiplayer = createMultiplayer(scene, player, updatePlayerListUI, "thebestpark");

function checkPlaneCollisions(pos, velocityY) {
    const radius = 0.85;
    const playerHeight = 5.2;
    const maxStepHeight = 1.65;

    let grounded = false;
    let targetY = parkMap.groundY;
    let bounceForce = 0;

    for (let i = 0; i < parkMap.platforms.length; i++) {
        const p = parkMap.platforms[i];
        const overlapX = pos.x + radius > p.minX && pos.x - radius < p.maxX;
        const overlapZ = pos.z + radius > p.minZ && pos.z - radius < p.maxZ;

        if (!overlapX || !overlapZ) continue;

        const playerBottom = pos.y;
        const playerTop = pos.y + playerHeight;

        const isCeilingHit =
            velocityY > 0 &&
            playerTop >= p.bottomY &&
            playerBottom < p.bottomY &&
            playerTop - p.bottomY <= 0.9;

        if (isCeilingHit) {
            pos.y = p.bottomY - playerHeight;
            player.setVelocityY(0);
            continue;
        }

        const stepDiff = p.topY - playerBottom;
        const isLandingOrStepping =
            (velocityY <= 0 && stepDiff <= maxStepHeight && stepDiff >= -1.4) ||
            (p.stepUp && stepDiff > 0 && stepDiff <= maxStepHeight);

        if (isLandingOrStepping) {
            if (p.topY >= targetY) {
                targetY = p.topY;
                grounded = true;
                bounceForce = p.bounceForce || 0;
            }
            continue;
        }

        if (playerBottom < p.topY - 0.25 && playerTop > p.bottomY + 0.1) {
            const penLeft = (pos.x + radius) - p.minX;
            const penRight = p.maxX - (pos.x - radius);
            const penFront = (pos.z + radius) - p.minZ;
            const penBack = p.maxZ - (pos.z - radius);

            const minPen = Math.min(penLeft, penRight, penFront, penBack);

            if (minPen === penLeft) pos.x = p.minX - radius;
            else if (minPen === penRight) pos.x = p.maxX + radius;
            else if (minPen === penFront) pos.z = p.minZ - radius;
            else if (minPen === penBack) pos.z = p.maxZ + radius;
        }
    }

    if (!grounded && pos.y <= parkMap.groundY && velocityY <= 0) {
        grounded = true;
        targetY = parkMap.groundY;
    }

    if (grounded && bounceForce > 0) {
        pos.y = targetY + 0.08;
        player.setVelocityY(bounceForce);
        player.setIsGrounded(false);
        return { grounded: false, y: targetY };
    }

    return { grounded, y: targetY };
}

function animate() {
    requestAnimationFrame(animate);
    player.update(cameraController.getYaw(), checkPlaneCollisions);
    cameraController.update(player.mesh.position);
    multiplayer.sync();
    renderer.render(scene, camera);
}

window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();