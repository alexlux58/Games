/**
 * COMBAT SYSTEM - Manages combat mechanics, combos, and damage
 * Tracks hit combos and creates visual feedback
 */

class CombatSystem {
    constructor(scene) {
        this.scene = scene;

        // Combo tracking
        this.comboCount = 0;
        this.comboTimer = 0;
        this.comboTimeout = 2.0; // Seconds before combo resets
        this.comboMultiplier = 1.0;

        // Damage numbers (floating text)
        this.damageNumbers = [];

        // Particle system for hits
        this.particlePool = [];
    }

    /**
     * Update combat system
     */
    update(deltaTime) {
        // Update combo timer
        if (this.comboTimer > 0) {
            this.comboTimer -= deltaTime;

            if (this.comboTimer <= 0) {
                this.resetCombo();
            }
        }

        // Update damage numbers
        this.updateDamageNumbers(deltaTime);

        // Update particles
        this.updateParticles(deltaTime);
    }

    /**
     * Deal damage to an enemy
     */
    dealDamage(enemy, baseDamage, attackType) {
        // Calculate damage with combo multiplier
        const damage = Math.floor(baseDamage * this.comboMultiplier);

        // Apply damage to enemy
        enemy.takeDamage(damage);

        // Increment combo
        this.incrementCombo();

        // Create visual feedback
        this.createDamageNumber(enemy.mesh.position, damage, attackType);
        this.createHitParticles(enemy.mesh.position, attackType);

        // Play hit sound (if you add sound later)
        // this.playHitSound(attackType);
    }

    /**
     * Increment combo counter
     */
    incrementCombo() {
        this.comboCount++;
        this.comboTimer = this.comboTimeout;

        // Calculate combo multiplier (caps at 3x)
        this.comboMultiplier = Math.min(1 + (this.comboCount - 1) * 0.1, 3.0);

        // Update UI
        if (gameEngine.uiManager) {
            gameEngine.uiManager.updateCombo(this.comboCount);
        }
    }

    /**
     * Reset combo counter
     */
    resetCombo() {
        this.comboCount = 0;
        this.comboMultiplier = 1.0;

        if (gameEngine.uiManager) {
            gameEngine.uiManager.hideCombo();
        }
    }

    /**
     * Create floating damage number
     */
    createDamageNumber(position, damage, attackType) {
        // Create 3D text using CSS2DObject (simplified version using sprites)
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 64;
        const context = canvas.getContext('2d');

        // Draw damage number
        context.font = 'bold 48px Arial';
        context.fillStyle = attackType === 'heavy' ? '#ff9900' : '#ffffff';
        context.strokeStyle = '#000000';
        context.lineWidth = 4;
        context.textAlign = 'center';
        context.strokeText(damage.toString(), 64, 48);
        context.fillText(damage.toString(), 64, 48);

        // Create sprite
        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
        const sprite = new THREE.Sprite(spriteMaterial);

        sprite.position.copy(position);
        sprite.position.y += 2;
        sprite.scale.set(2, 1, 1);

        this.scene.add(sprite);

        // Add to damage numbers array
        this.damageNumbers.push({
            sprite: sprite,
            velocity: new THREE.Vector3(
                (Math.random() - 0.5) * 2,
                3,
                (Math.random() - 0.5) * 2
            ),
            life: 1.0
        });
    }

    /**
     * Update floating damage numbers
     */
    updateDamageNumbers(deltaTime) {
        for (let i = this.damageNumbers.length - 1; i >= 0; i--) {
            const dmg = this.damageNumbers[i];

            // Update position
            dmg.sprite.position.add(dmg.velocity.clone().multiplyScalar(deltaTime));

            // Apply gravity
            dmg.velocity.y -= 9.8 * deltaTime;

            // Fade out
            dmg.life -= deltaTime;
            dmg.sprite.material.opacity = dmg.life;

            // Remove if dead
            if (dmg.life <= 0) {
                this.scene.remove(dmg.sprite);
                this.damageNumbers.splice(i, 1);
            }
        }
    }

    /**
     * Create particle effect on hit
     */
    createHitParticles(position, attackType) {
        const particleCount = attackType === 'heavy' ? 30 : 15;
        const color = attackType === 'heavy' ? 0xff6600 : 0x00ffff;

        for (let i = 0; i < particleCount; i++) {
            const geometry = new THREE.SphereGeometry(0.1, 4, 4);
            const material = new THREE.MeshBasicMaterial({
                color: color,
                transparent: true,
                opacity: 1.0
            });

            const particle = new THREE.Mesh(geometry, material);
            particle.position.copy(position);

            this.scene.add(particle);

            // Random velocity
            const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 10,
                Math.random() * 8,
                (Math.random() - 0.5) * 10
            );

            this.particlePool.push({
                mesh: particle,
                velocity: velocity,
                life: 0.5
            });
        }
    }

    /**
     * Update particle effects
     */
    updateParticles(deltaTime) {
        for (let i = this.particlePool.length - 1; i >= 0; i--) {
            const particle = this.particlePool[i];

            // Update position
            particle.mesh.position.add(particle.velocity.clone().multiplyScalar(deltaTime));

            // Apply gravity
            particle.velocity.y -= 20 * deltaTime;

            // Fade out
            particle.life -= deltaTime;
            particle.mesh.material.opacity = particle.life * 2;

            // Shrink
            particle.mesh.scale.multiplyScalar(0.95);

            // Remove if dead
            if (particle.life <= 0) {
                this.scene.remove(particle.mesh);
                this.particlePool.splice(i, 1);
            }
        }
    }

    /**
     * Create explosion effect (for boss defeats, etc.)
     */
    createExplosion(position, size = 1.0) {
        const particleCount = 100;

        for (let i = 0; i < particleCount; i++) {
            const geometry = new THREE.SphereGeometry(0.2 * size, 4, 4);
            const material = new THREE.MeshBasicMaterial({
                color: new THREE.Color().setHSL(Math.random(), 1.0, 0.5),
                transparent: true,
                opacity: 1.0
            });

            const particle = new THREE.Mesh(geometry, material);
            particle.position.copy(position);

            this.scene.add(particle);

            // Random velocity (sphere)
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            const speed = 5 + Math.random() * 10;

            const velocity = new THREE.Vector3(
                Math.sin(phi) * Math.cos(theta) * speed,
                Math.sin(phi) * Math.sin(theta) * speed,
                Math.cos(phi) * speed
            );

            this.particlePool.push({
                mesh: particle,
                velocity: velocity,
                life: 1.0 + Math.random()
            });
        }

        // Camera shake
        if (gameEngine.cameraController) {
            gameEngine.cameraController.shake(1.0, 0.5);
        }
    }
}
