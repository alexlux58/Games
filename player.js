/**
 * PLAYER - The Code Warrior character
 * Handles player movement, combat animations, and state
 */

class Player {
    constructor(scene) {
        this.scene = scene;

        // Player stats
        this.maxHealth = 100;
        this.health = 100;
        this.moveSpeed = 8;
        this.sprintMultiplier = 1.5;

        // Combat stats
        this.lightAttackDamage = 15;
        this.heavyAttackDamage = 30;
        this.attackRange = 3;

        // State
        this.isAttacking = false;
        this.attackCooldown = 0;
        this.lightAttackCooldownTime = 0.4;
        this.heavyAttackCooldownTime = 0.8;

        // Create player mesh (The Code Warrior)
        this.createPlayerMesh();

        // Weapon (enchanted code axe)
        this.createWeapon();

        // Movement
        this.velocity = new THREE.Vector3();
    }

    /**
     * Create the player character mesh (warrior with mystical aura)
     */
    createPlayerMesh() {
        // Create player group (capsule shape made from cylinder + spheres)
        this.mesh = new THREE.Group();
        this.mesh.position.set(0, 2, 0);
        this.scene.add(this.mesh);

        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: 0x2a2a5a,
            metalness: 0.6,
            roughness: 0.4,
            emissive: 0x4444ff,
            emissiveIntensity: 0.2
        });

        // Player body - cylinder (main torso)
        const bodyGeometry = new THREE.CylinderGeometry(0.5, 0.5, 1.5, 16);
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.castShadow = true;
        body.receiveShadow = true;
        this.mesh.add(body);

        // Top sphere (head area)
        const topSphereGeometry = new THREE.SphereGeometry(0.5, 16, 16);
        const topSphere = new THREE.Mesh(topSphereGeometry, bodyMaterial);
        topSphere.position.y = 0.75;
        topSphere.castShadow = true;
        this.mesh.add(topSphere);

        // Bottom sphere (feet area)
        const bottomSphereGeometry = new THREE.SphereGeometry(0.5, 16, 16);
        const bottomSphere = new THREE.Mesh(bottomSphereGeometry, bodyMaterial);
        bottomSphere.position.y = -0.75;
        bottomSphere.castShadow = true;
        this.mesh.add(bottomSphere);

        // Warrior helmet (top of capsule)
        const helmetGeometry = new THREE.ConeGeometry(0.6, 0.8, 8);
        const helmetMaterial = new THREE.MeshStandardMaterial({
            color: 0x8b7355,
            metalness: 0.8,
            roughness: 0.3
        });
        const helmet = new THREE.Mesh(helmetGeometry, helmetMaterial);
        helmet.position.y = 1.4;
        helmet.castShadow = true;
        this.mesh.add(helmet);

        // Glowing aura (mystical power)
        const auraGeometry = new THREE.SphereGeometry(0.8, 16, 16);
        const auraMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.2,
            wireframe: true
        });
        this.aura = new THREE.Mesh(auraGeometry, auraMaterial);
        this.mesh.add(this.aura);
    }

    /**
     * Create the enchanted code axe weapon
     */
    createWeapon() {
        this.weapon = new THREE.Group();

        // Axe handle
        const handleGeometry = new THREE.CylinderGeometry(0.08, 0.08, 2, 8);
        const handleMaterial = new THREE.MeshStandardMaterial({
            color: 0x4a2f1a,
            roughness: 0.7
        });
        const handle = new THREE.Mesh(handleGeometry, handleMaterial);
        handle.castShadow = true;
        this.weapon.add(handle);

        // Axe blade (glowing with code power)
        const bladeGeometry = new THREE.BoxGeometry(1.2, 0.8, 0.1);
        const bladeMaterial = new THREE.MeshStandardMaterial({
            color: 0x00ffff,
            metalness: 0.9,
            roughness: 0.2,
            emissive: 0x00ffff,
            emissiveIntensity: 0.5
        });
        const blade = new THREE.Mesh(bladeGeometry, bladeMaterial);
        blade.position.y = 1.2;
        blade.rotation.z = Math.PI / 4;
        blade.castShadow = true;
        this.weapon.add(blade);

        // Position weapon on player
        this.weapon.position.set(0.7, 0, 0);
        this.weapon.rotation.z = -Math.PI / 6;
        this.mesh.add(this.weapon);
    }

    /**
     * Update player (called every frame)
     */
    update(deltaTime, keys, mouseButtons) {
        // Update cooldowns
        if (this.attackCooldown > 0) {
            this.attackCooldown -= deltaTime;
        }

        // Handle combat
        this.handleCombat(mouseButtons);

        // Handle movement
        this.handleMovement(deltaTime, keys);

        // Update animations
        this.updateAnimations(deltaTime);

        // Check death
        if (this.health <= 0) {
            this.die();
        }
    }

    /**
     * Handle player movement based on input
     */
    handleMovement(deltaTime, keys) {
        if (this.isAttacking) return; // Can't move while attacking

        const moveDirection = new THREE.Vector3();

        // Get camera-relative directions
        const cameraController = gameEngine.cameraController;
        if (!cameraController) return;

        const forward = cameraController.getForwardDirection();
        const right = cameraController.getRightDirection();

        // WASD movement
        if (keys['KeyW']) moveDirection.sub(forward); // Inverted
        if (keys['KeyS']) moveDirection.add(forward); // Inverted
        if (keys['KeyD']) moveDirection.sub(right); // Swapped to fix inversion
        if (keys['KeyA']) moveDirection.add(right); // Swapped to fix inversion

        // Normalize and apply speed
        if (moveDirection.length() > 0) {
            moveDirection.normalize();

            // Sprint with Shift
            const speed = keys['ShiftLeft'] ? this.moveSpeed * this.sprintMultiplier : this.moveSpeed;

            this.velocity.x = moveDirection.x * speed;
            this.velocity.z = moveDirection.z * speed;

            // Rotate player to face movement direction
            const targetRotation = Math.atan2(moveDirection.x, moveDirection.z);
            this.mesh.rotation.y = targetRotation;

            // Move player
            this.mesh.position.x += this.velocity.x * deltaTime;
            this.mesh.position.z += this.velocity.z * deltaTime;

            // Keep player grounded
            this.mesh.position.y = 2;
        }
    }

    /**
     * Handle combat attacks
     */
    handleCombat(mouseButtons) {
        if (this.attackCooldown > 0) return;

        // Light attack (left mouse button)
        if (mouseButtons.left) {
            this.performLightAttack();
        }

        // Heavy attack (right mouse button)
        if (mouseButtons.right) {
            this.performHeavyAttack();
        }
    }

    /**
     * Perform light attack (quick, less damage)
     */
    performLightAttack() {
        this.isAttacking = true;
        this.attackCooldown = this.lightAttackCooldownTime;

        // Swing animation
        this.swingWeapon(0.3, Math.PI);

        // Deal damage to enemies in range
        this.dealDamageToEnemies(this.lightAttackDamage, 'light');

        // End attack
        setTimeout(() => {
            this.isAttacking = false;
        }, this.lightAttackCooldownTime * 1000);
    }

    /**
     * Perform heavy attack (slow, more damage)
     */
    performHeavyAttack() {
        this.isAttacking = true;
        this.attackCooldown = this.heavyAttackCooldownTime;

        // Powerful swing animation
        this.swingWeapon(0.6, Math.PI * 1.5);

        // Deal damage to enemies in range
        this.dealDamageToEnemies(this.heavyAttackDamage, 'heavy');

        // Camera shake for impact
        if (gameEngine.cameraController) {
            gameEngine.cameraController.shake(0.3, 0.2);
        }

        // End attack
        setTimeout(() => {
            this.isAttacking = false;
        }, this.heavyAttackCooldownTime * 1000);
    }

    /**
     * Animate weapon swing
     */
    swingWeapon(duration, rotationAmount) {
        const startRotation = this.weapon.rotation.z;
        const targetRotation = startRotation - rotationAmount;
        const startTime = Date.now();

        const swingInterval = setInterval(() => {
            const elapsed = (Date.now() - startTime) / 1000;
            if (elapsed > duration) {
                this.weapon.rotation.z = startRotation;
                clearInterval(swingInterval);
                return;
            }

            const t = elapsed / duration;
            // Swing out and back
            const swingT = t < 0.5 ? t * 2 : 2 - t * 2;
            this.weapon.rotation.z = startRotation + (targetRotation - startRotation) * swingT;
        }, 16);
    }

    /**
     * Deal damage to enemies within attack range
     */
    dealDamageToEnemies(damage, attackType) {
        const playerPos = this.mesh.position;

        gameEngine.enemies.forEach(enemy => {
            if (enemy && !enemy.isDead) {
                const distance = playerPos.distanceTo(enemy.mesh.position);
                if (distance <= this.attackRange) {
                    // Calculate direction to enemy
                    const directionToEnemy = new THREE.Vector3()
                        .subVectors(enemy.mesh.position, playerPos)
                        .normalize();

                    const playerForward = new THREE.Vector3(0, 0, 1)
                        .applyAxisAngle(new THREE.Vector3(0, 1, 0), this.mesh.rotation.y);

                    // Check if enemy is in front of player
                    const dot = playerForward.dot(directionToEnemy);
                    if (dot > 0.5) { // Enemy is in attack arc
                        if (gameEngine.combatSystem) {
                            gameEngine.combatSystem.dealDamage(enemy, damage, attackType);
                        }
                    }
                }
            }
        });
    }

    /**
     * Update visual animations
     */
    updateAnimations(deltaTime) {
        // Rotate aura
        if (this.aura) {
            this.aura.rotation.y += deltaTime;
            this.aura.rotation.x += deltaTime * 0.5;
        }

        // Idle weapon sway
        if (!this.isAttacking) {
            this.weapon.rotation.z = -Math.PI / 6 + Math.sin(Date.now() / 1000) * 0.05;
        }
    }

    /**
     * Take damage
     */
    takeDamage(amount) {
        this.health -= amount;
        this.health = Math.max(0, this.health);

        // Flash red
        this.mesh.material.emissive.setHex(0xff0000);
        this.mesh.material.emissiveIntensity = 0.8;

        setTimeout(() => {
            this.mesh.material.emissive.setHex(0x4444ff);
            this.mesh.material.emissiveIntensity = 0.2;
        }, 200);

        // Update UI
        if (gameEngine.uiManager) {
            gameEngine.uiManager.updateHealth(this.health, this.maxHealth);
        }

        // Camera shake
        if (gameEngine.cameraController) {
            gameEngine.cameraController.shake(0.4, 0.3);
        }
    }

    /**
     * Heal player
     */
    heal(amount) {
        this.health += amount;
        this.health = Math.min(this.maxHealth, this.health);

        // Green flash
        this.mesh.material.emissive.setHex(0x00ff00);
        this.mesh.material.emissiveIntensity = 0.8;

        setTimeout(() => {
            this.mesh.material.emissive.setHex(0x4444ff);
            this.mesh.material.emissiveIntensity = 0.2;
        }, 200);

        if (gameEngine.uiManager) {
            gameEngine.uiManager.updateHealth(this.health, this.maxHealth);
        }
    }

    /**
     * Player death
     */
    die() {
        gameEngine.gameOver();
    }
}
