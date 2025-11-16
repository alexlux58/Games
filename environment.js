/**
 * ENVIRONMENT - Epic fantasy world building
 * Creates the game world with platforms, structures, and atmospheric effects
 */

class Environment {
    constructor(scene) {
        this.scene = scene;

        // Environmental objects
        this.platforms = [];
        this.structures = [];
        this.props = [];

        // Animated elements
        this.floatingIslands = [];
        this.lightningTimer = 0;

        this.createWorld();
    }

    /**
     * Create the entire game world
     */
    createWorld() {
        this.createMainPlatform();
        this.createPortfolioArena();
        this.createFloatingIslands();
        this.createMysticStructures();
        this.createAtmosphericEffects();
        this.createBoundaryWalls();
    }

    /**
     * Create main ground platform
     */
    createMainPlatform() {
        // Main arena floor (ancient stone)
        const floorGeometry = new THREE.CircleGeometry(50, 64);
        const floorMaterial = new THREE.MeshStandardMaterial({
            color: 0x2a2a3a,
            roughness: 0.9,
            metalness: 0.1
        });

        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);

        // Add runes/patterns on floor
        this.createFloorRunes(50);
    }

    /**
     * Create glowing runes on the floor
     */
    createFloorRunes(radius) {
        const runeCount = 12;

        for (let i = 0; i < runeCount; i++) {
            const angle = (i / runeCount) * Math.PI * 2;
            const distance = radius * 0.7;

            const runeGeometry = new THREE.CircleGeometry(1, 6);
            const runeMaterial = new THREE.MeshBasicMaterial({
                color: 0x00ffff,
                transparent: true,
                opacity: 0.4
            });

            const rune = new THREE.Mesh(runeGeometry, runeMaterial);
            rune.position.x = Math.cos(angle) * distance;
            rune.position.z = Math.sin(angle) * distance;
            rune.position.y = 0.05;
            rune.rotation.x = -Math.PI / 2;

            this.scene.add(rune);
            this.props.push({ mesh: rune, type: 'rune', angle: angle });
        }
    }

    /**
     * Create the portfolio showcase arena
     */
    createPortfolioArena() {
        // Central podium for intro
        const podiumGeometry = new THREE.CylinderGeometry(3, 4, 1, 8);
        const podiumMaterial = new THREE.MeshStandardMaterial({
            color: 0x4a4a6a,
            metalness: 0.5,
            roughness: 0.5
        });

        const podium = new THREE.Mesh(podiumGeometry, podiumMaterial);
        podium.position.y = 0.5;
        podium.castShadow = true;
        podium.receiveShadow = true;
        this.scene.add(podium);

        // Decorative pillars around arena
        this.createPillars();
    }

    /**
     * Create decorative pillars
     */
    createPillars() {
        const pillarPositions = [
            { x: 25, z: 25 },
            { x: -25, z: 25 },
            { x: 25, z: -25 },
            { x: -25, z: -25 },
            { x: 30, z: 0 },
            { x: -30, z: 0 },
            { x: 0, z: 30 },
            { x: 0, z: -30 }
        ];

        pillarPositions.forEach(pos => {
            // Main pillar
            const pillarGeometry = new THREE.CylinderGeometry(1, 1.5, 12, 8);
            const pillarMaterial = new THREE.MeshStandardMaterial({
                color: 0x6a5a4a,
                roughness: 0.8,
                metalness: 0.2
            });

            const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
            pillar.position.set(pos.x, 6, pos.z);
            pillar.castShadow = true;
            pillar.receiveShadow = true;
            this.scene.add(pillar);

            // Glowing top
            const topGeometry = new THREE.SphereGeometry(0.8, 16, 16);
            const topMaterial = new THREE.MeshBasicMaterial({
                color: 0xff6600,
                emissive: 0xff6600,
                emissiveIntensity: 1.0
            });

            const top = new THREE.Mesh(topGeometry, topMaterial);
            top.position.set(pos.x, 12.5, pos.z);
            this.scene.add(top);

            // Point light from top
            const light = new THREE.PointLight(0xff6600, 1, 20);
            light.position.set(pos.x, 12.5, pos.z);
            light.castShadow = true;
            this.scene.add(light);
        });
    }

    /**
     * Create floating islands
     */
    createFloatingIslands() {
        const islandPositions = [
            { x: 40, y: 15, z: -40, size: 8 },
            { x: -40, y: 18, z: 40, size: 6 },
            { x: 50, y: 20, z: 30, size: 7 }
        ];

        islandPositions.forEach(pos => {
            const islandGeometry = new THREE.SphereGeometry(pos.size, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2);
            const islandMaterial = new THREE.MeshStandardMaterial({
                color: 0x3a5a4a,
                roughness: 0.9,
                metalness: 0.1
            });

            const island = new THREE.Mesh(islandGeometry, islandMaterial);
            island.position.set(pos.x, pos.y, pos.z);
            island.castShadow = true;
            island.receiveShadow = true;
            this.scene.add(island);

            this.floatingIslands.push({
                mesh: island,
                baseY: pos.y,
                bobSpeed: 0.5 + Math.random() * 0.5
            });

            // Add crystals on islands
            for (let i = 0; i < 3; i++) {
                const crystalGeometry = new THREE.OctahedronGeometry(0.5, 0);
                const crystalMaterial = new THREE.MeshBasicMaterial({
                    color: 0x9966ff,
                    emissive: 0x9966ff,
                    emissiveIntensity: 0.8
                });

                const crystal = new THREE.Mesh(crystalGeometry, crystalMaterial);
                crystal.position.set(
                    pos.x + (Math.random() - 0.5) * pos.size,
                    pos.y + 1,
                    pos.z + (Math.random() - 0.5) * pos.size
                );
                this.scene.add(crystal);
                this.props.push({ mesh: crystal, type: 'crystal' });
            }
        });
    }

    /**
     * Create mystic structures (archways, gates)
     */
    createMysticStructures() {
        // Portal gateway (for dramatic effect)
        const archGroup = new THREE.Group();

        // Left pillar
        const pillarGeometry = new THREE.BoxGeometry(2, 15, 2);
        const pillarMaterial = new THREE.MeshStandardMaterial({
            color: 0x4a3a5a,
            emissive: 0x2a1a3a,
            emissiveIntensity: 0.3,
            roughness: 0.6,
            metalness: 0.4
        });

        const leftPillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
        leftPillar.position.set(-6, 7.5, -45);
        leftPillar.castShadow = true;
        archGroup.add(leftPillar);

        const rightPillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
        rightPillar.position.set(6, 7.5, -45);
        rightPillar.castShadow = true;
        archGroup.add(rightPillar);

        // Top arch
        const archGeometry = new THREE.TorusGeometry(7, 1, 16, 32, Math.PI);
        const arch = new THREE.Mesh(archGeometry, pillarMaterial);
        arch.position.set(0, 15, -45);
        arch.rotation.x = Math.PI / 2;
        arch.castShadow = true;
        archGroup.add(arch);

        // Portal effect (swirling energy)
        const portalGeometry = new THREE.PlaneGeometry(12, 15);
        const portalMaterial = new THREE.MeshBasicMaterial({
            color: 0x6600ff,
            transparent: true,
            opacity: 0.3,
            side: THREE.DoubleSide
        });

        const portal = new THREE.Mesh(portalGeometry, portalMaterial);
        portal.position.set(0, 7.5, -45);
        archGroup.add(portal);

        this.scene.add(archGroup);
        this.structures.push({ mesh: portal, type: 'portal' });
    }

    /**
     * Create atmospheric effects (fog, particles, etc.)
     */
    createAtmosphericEffects() {
        // Ambient floating particles (mystical dust)
        const particleCount = 500;
        const geometry = new THREE.BufferGeometry();
        const positions = [];
        const colors = [];

        for (let i = 0; i < particleCount; i++) {
            positions.push(
                (Math.random() - 0.5) * 100,
                Math.random() * 50,
                (Math.random() - 0.5) * 100
            );

            const color = new THREE.Color();
            color.setHSL(Math.random() * 0.3 + 0.5, 0.7, 0.5);
            colors.push(color.r, color.g, color.b);
        }

        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: 0.3,
            vertexColors: true,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        });

        this.ambientParticles = new THREE.Points(geometry, material);
        this.scene.add(this.ambientParticles);
    }

    /**
     * Create boundary walls (invisible, to keep player in arena)
     */
    createBoundaryWalls() {
        const boundaryRadius = 55;
        const wallHeight = 20;

        // Circular boundary
        const segments = 32;
        for (let i = 0; i < segments; i++) {
            const angle1 = (i / segments) * Math.PI * 2;
            const angle2 = ((i + 1) / segments) * Math.PI * 2;

            const wallGeometry = new THREE.PlaneGeometry(
                Math.PI * 2 * boundaryRadius / segments,
                wallHeight
            );

            const wallMaterial = new THREE.MeshBasicMaterial({
                color: 0x6600ff,
                transparent: true,
                opacity: 0.1,
                side: THREE.DoubleSide
            });

            const wall = new THREE.Mesh(wallGeometry, wallMaterial);

            const midAngle = (angle1 + angle2) / 2;
            wall.position.x = Math.cos(midAngle) * boundaryRadius;
            wall.position.z = Math.sin(midAngle) * boundaryRadius;
            wall.position.y = wallHeight / 2;
            wall.rotation.y = -midAngle;

            this.scene.add(wall);
        }
    }

    /**
     * Update environment (animations, effects)
     */
    update(deltaTime) {
        const time = Date.now() / 1000;

        // Animate floating islands
        this.floatingIslands.forEach(island => {
            island.mesh.position.y = island.baseY + Math.sin(time * island.bobSpeed) * 1;
            island.mesh.rotation.y += deltaTime * 0.1;
        });

        // Rotate runes
        this.props.forEach(prop => {
            if (prop.type === 'rune') {
                prop.mesh.rotation.z += deltaTime * 0.5;

                // Pulse opacity
                prop.mesh.material.opacity = 0.3 + Math.sin(time * 2 + prop.angle) * 0.2;
            } else if (prop.type === 'crystal') {
                prop.mesh.rotation.y += deltaTime;
                prop.mesh.rotation.x += deltaTime * 0.5;
            }
        });

        // Animate portal
        this.structures.forEach(structure => {
            if (structure.type === 'portal') {
                structure.mesh.material.opacity = 0.2 + Math.sin(time * 2) * 0.1;
                structure.mesh.rotation.z += deltaTime * 0.5;
            }
        });

        // Drift ambient particles
        if (this.ambientParticles) {
            this.ambientParticles.rotation.y += deltaTime * 0.05;

            const positions = this.ambientParticles.geometry.attributes.position.array;
            for (let i = 1; i < positions.length; i += 3) {
                positions[i] += Math.sin(time + i) * 0.01;
            }
            this.ambientParticles.geometry.attributes.position.needsUpdate = true;
        }

        // Random lightning effect
        this.lightningTimer += deltaTime;
        if (this.lightningTimer > 10 + Math.random() * 10) {
            this.lightningTimer = 0;
            this.createLightning();
        }
    }

    /**
     * Create lightning flash effect
     */
    createLightning() {
        // Flash ambient light
        const flash = new THREE.PointLight(0xffffff, 3, 100);
        flash.position.set(
            (Math.random() - 0.5) * 60,
            30,
            (Math.random() - 0.5) * 60
        );
        this.scene.add(flash);

        // Remove after short duration
        setTimeout(() => {
            this.scene.remove(flash);
        }, 100);
    }
}
