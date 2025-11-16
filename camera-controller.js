/**
 * CAMERA CONTROLLER - Cinematic third-person camera system
 * God of War style camera with smooth follow and orbit controls
 */

class CameraController {
    constructor(camera) {
        this.camera = camera;

        // Camera settings (God of War style - over-the-shoulder)
        this.distance = 12; // Distance from player
        this.height = 6; // Height above player
        this.shoulderOffset = 2; // Offset to the right (over-shoulder)

        // Camera rotation
        this.yaw = 0; // Horizontal rotation
        this.pitch = -0.3; // Vertical rotation (slight downward angle)
        this.minPitch = -Math.PI / 3; // Don't look too far down
        this.maxPitch = Math.PI / 6; // Don't look too far up

        // Camera smoothing
        this.smoothFactor = 0.1;
        this.rotationSpeed = 0.003;

        // Current camera position (for smoothing)
        this.currentPosition = new THREE.Vector3();
        this.currentLookAt = new THREE.Vector3();

        // Collision detection
        this.raycaster = new THREE.Raycaster();
    }

    /**
     * Update camera position based on player position and mouse input
     */
    update(deltaTime, playerPosition, mouse) {
        // Update rotation based on mouse movement
        this.yaw -= mouse.deltaX * this.rotationSpeed;
        this.pitch -= mouse.deltaY * this.rotationSpeed;

        // Clamp pitch to prevent over-rotation
        this.pitch = Math.max(this.minPitch, Math.min(this.maxPitch, this.pitch));

        // Calculate ideal camera position (behind and above player)
        const idealPosition = this.calculateIdealPosition(playerPosition);

        // Smooth camera movement (cinematic feel)
        this.currentPosition.lerp(idealPosition, this.smoothFactor);

        // Set camera position
        this.camera.position.copy(this.currentPosition);

        // Calculate look-at point (slightly above player)
        const lookAtTarget = new THREE.Vector3(
            playerPosition.x,
            playerPosition.y + 2,
            playerPosition.z
        );

        // Smooth look-at
        this.currentLookAt.lerp(lookAtTarget, this.smoothFactor);
        this.camera.lookAt(this.currentLookAt);
    }

    /**
     * Calculate ideal camera position based on player and camera settings
     */
    calculateIdealPosition(playerPosition) {
        // Calculate position based on yaw and pitch
        const horizontalDistance = this.distance * Math.cos(this.pitch);
        const verticalDistance = this.distance * Math.sin(this.pitch);

        const x = playerPosition.x - horizontalDistance * Math.sin(this.yaw) + this.shoulderOffset * Math.cos(this.yaw);
        const y = playerPosition.y + this.height - verticalDistance;
        const z = playerPosition.z - horizontalDistance * Math.cos(this.yaw) - this.shoulderOffset * Math.sin(this.yaw);

        return new THREE.Vector3(x, y, z);
    }

    /**
     * Get camera forward direction (for player movement)
     */
    getForwardDirection() {
        const forward = new THREE.Vector3(0, 0, -1);
        forward.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);
        forward.y = 0;
        forward.normalize();
        return forward;
    }

    /**
     * Get camera right direction (for player movement)
     */
    getRightDirection() {
        const right = new THREE.Vector3(1, 0, 0);
        right.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);
        right.normalize();
        return right;
    }

    /**
     * Shake camera for impact effects (combat feedback)
     */
    shake(intensity = 0.5, duration = 0.2) {
        const startTime = Date.now();
        const originalPosition = this.currentPosition.clone();

        const shakeInterval = setInterval(() => {
            const elapsed = (Date.now() - startTime) / 1000;
            if (elapsed > duration) {
                clearInterval(shakeInterval);
                return;
            }

            const strength = intensity * (1 - elapsed / duration);
            this.camera.position.x += (Math.random() - 0.5) * strength;
            this.camera.position.y += (Math.random() - 0.5) * strength;
            this.camera.position.z += (Math.random() - 0.5) * strength;
        }, 16);
    }

    /**
     * Zoom in/out for dramatic effect
     */
    setZoom(newDistance, duration = 1.0) {
        const startDistance = this.distance;
        const startTime = Date.now();

        const zoomInterval = setInterval(() => {
            const elapsed = (Date.now() - startTime) / 1000;
            if (elapsed > duration) {
                this.distance = newDistance;
                clearInterval(zoomInterval);
                return;
            }

            const t = elapsed / duration;
            // Smooth ease-in-out
            const smoothT = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
            this.distance = startDistance + (newDistance - startDistance) * smoothT;
        }, 16);
    }
}
