function createCameraController(camera, colliders = []) {
    let cameraYaw = 0;
    let cameraPitch = 0.35;
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let camDist = 11;

    const SENS_KEY = "tocrooms_camera_sensitivity";
    let sensitivity = 1.0;

    try {
        const savedSens = parseFloat(localStorage.getItem(SENS_KEY));
        if (Number.isFinite(savedSens) && savedSens >= 0.1 && savedSens <= 3.0) {
            sensitivity = savedSens;
        }
    } catch (e) {}

    window.addEventListener("tocrooms:camera-sensitivity", (e) => {
        if (e && e.detail && typeof e.detail.sensitivity === "number") {
            sensitivity = e.detail.sensitivity;
        }
    });

    const minDist = 3.0;
    const maxDist = 36;
    const minPitch = -0.85;
    const maxPitch = 1.35;
    const camRadius = 0.65;

    let colliderList = Array.isArray(colliders) ? colliders : [];

    window.addEventListener("contextmenu", (e) => {
        e.preventDefault();
    });

    window.addEventListener("mousedown", (e) => {
        if (e.button === 2) {
            e.preventDefault();
            return;
        }
        isDragging = true;
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;
    });

    window.addEventListener("mouseup", (e) => {
        if (e.button === 2) return;
        isDragging = false;
    });

    window.addEventListener("mousemove", (e) => {
        if (!isDragging) return;
        const deltaX = e.clientX - prevMouseX;
        const deltaY = e.clientY - prevMouseY;
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;

        cameraYaw -= deltaX * 0.007 * sensitivity;
        cameraPitch = Math.max(minPitch, Math.min(maxPitch, cameraPitch + deltaY * 0.007 * sensitivity));
    });

    window.addEventListener(
        "wheel",
        (e) => {
            e.preventDefault();
            camDist = Math.max(minDist, Math.min(maxDist, camDist + e.deltaY * 0.01));
        },
        { passive: false }
    );

    function pointBoxDistanceSq(px, py, pz, box) {
        const cx = Math.max(box.minX, Math.min(px, box.maxX));
        const cy = Math.max(box.bottomY, Math.min(py, box.topY));
        const cz = Math.max(box.minZ, Math.min(pz, box.maxZ));

        const dx = px - cx;
        const dy = py - cy;
        const dz = pz - cz;
        return dx * dx + dy * dy + dz * dz;
    }

    function pushOutOfAllColliders(pos) {
        for (let pass = 0; pass < 3; pass++) {
            for (let i = 0; i < colliderList.length; i++) {
                const box = colliderList[i];
                const cx = Math.max(box.minX, Math.min(pos.x, box.maxX));
                const cy = Math.max(box.bottomY, Math.min(pos.y, box.topY));
                const cz = Math.max(box.minZ, Math.min(pos.z, box.maxZ));

                const dx = pos.x - cx;
                const dy = pos.y - cy;
                const dz = pos.z - cz;
                const distSq = dx * dx + dy * dy + dz * dz;

                if (distSq < camRadius * camRadius) {
                    const dist = Math.sqrt(distSq);
                    if (dist > 0.0001) {
                        const overlap = camRadius - dist;
                        pos.x += (dx / dist) * overlap;
                        pos.y += (dy / dist) * overlap;
                        pos.z += (dz / dist) * overlap;
                    } else {
                        const penLeft = Math.abs(pos.x - box.minX);
                        const penRight = Math.abs(box.maxX - pos.x);
                        const penBottom = Math.abs(pos.y - box.bottomY);
                        const penTop = Math.abs(box.topY - pos.y);
                        const penFront = Math.abs(pos.z - box.minZ);
                        const penBack = Math.abs(box.maxZ - pos.z);

                        const minPen = Math.min(penLeft, penRight, penBottom, penTop, penFront, penBack);
                        if (minPen === penLeft) pos.x = box.minX - camRadius;
                        else if (minPen === penRight) pos.x = box.maxX + camRadius;
                        else if (minPen === penBottom) pos.y = box.bottomY - camRadius;
                        else if (minPen === penTop) pos.y = box.topY + camRadius;
                        else if (minPen === penFront) pos.z = box.minZ - camRadius;
                        else if (minPen === penBack) pos.z = box.maxZ + camRadius;
                    }
                }
            }

            if (pos.y < 0.05 + camRadius) {
                pos.y = 0.05 + camRadius;
            }
        }
        return pos;
    }

    function resolveCameraPosition(origin, desiredPos, maxDistance) {
        let safeDist = maxDistance;
        const dirX = (desiredPos.x - origin.x) / maxDistance;
        const dirY = (desiredPos.y - origin.y) / maxDistance;
        const dirZ = (desiredPos.z - origin.z) / maxDistance;

        const minGroundY = 0.05 + camRadius;
        if (origin.y > minGroundY && dirY < -0.00001) {
            const groundDist = (minGroundY - origin.y) / dirY;
            if (groundDist > 0 && groundDist < safeDist) {
                safeDist = groundDist;
            }
        }

        const steps = Math.max(60, Math.ceil(maxDistance * 4));
        const rSq = camRadius * camRadius;

        for (let i = 0; i < colliderList.length; i++) {
            const box = colliderList[i];
            for (let s = 1; s <= steps; s++) {
                const d = (maxDistance * s) / steps;
                if (d >= safeDist) break;

                const px = origin.x + dirX * d;
                const py = origin.y + dirY * d;
                const pz = origin.z + dirZ * d;

                if (pointBoxDistanceSq(px, py, pz, box) <= rSq) {
                    const hitDist = Math.max(0.15, (maxDistance * (s - 1)) / steps);
                    if (hitDist < safeDist) {
                        safeDist = hitDist;
                    }
                    break;
                }
            }
        }

        const resultPos = new THREE.Vector3(
            origin.x + dirX * safeDist,
            origin.y + dirY * safeDist,
            origin.z + dirZ * safeDist
        );

        return pushOutOfAllColliders(resultPos);
    }

    function setColliders(newColliders) {
        colliderList = Array.isArray(newColliders) ? newColliders : [];
    }

    function update(targetPosition) {
        const pivotOrigin = pushOutOfAllColliders(
            new THREE.Vector3(
                targetPosition.x,
                targetPosition.y + 3.4,
                targetPosition.z
            )
        );

        const desiredPos = new THREE.Vector3(
            pivotOrigin.x + Math.sin(cameraYaw) * Math.cos(cameraPitch) * camDist,
            pivotOrigin.y + Math.sin(cameraPitch) * camDist,
            pivotOrigin.z + Math.cos(cameraYaw) * Math.cos(cameraPitch) * camDist
        );

        const finalPos = resolveCameraPosition(pivotOrigin, desiredPos, camDist);

        camera.position.copy(finalPos);
        camera.lookAt(pivotOrigin);
    }

    return {
        getYaw: () => cameraYaw,
        setColliders,
        update
    };
}