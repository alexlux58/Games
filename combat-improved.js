/**
 * COMBAT SYSTEM (IMPROVED) - Enhanced combat with object pooling
 * Performance optimized version with memory management
 */

class CombatSystemImproved {
    constructor(scene) {
        this.scene = scene;

        // Combo tracking
        this.comboCount = 0;
        this.comboTimer = 0;
        this.comboTimeout = CONFIG.COMBAT.COMBO_TIMEOUT;
        this.comboMultiplier = 1.0;

        // Object pools for performance
        this.particlePool = new ParticlePool(scene, CONFIG.PERFORMANCE.MAX_PARTICLES);
        this.damageNumberPool = new DamageNumberPool(scene, CONFIG.PERFORMANCE.MAX_DAMAGE_NUMBERS);

        // Interval IDs for cleanup
        this.intervalIds = [];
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

        // Update pooled objects
        this.particlePool.update(deltaTime);
        this.damageNumberPool.update(deltaTime);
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
        this.createDamageNumber(enemy.mesh.position, damage, attackType === 'heavy');
        this.createHitParticles(enemy.mesh.position, attackType);
    }

    /**
     * Increment combo counter
     */
    incrementCombo() {
        this.comboCount++;
        this.comboTimer = this.comboTimeout;

        // Calculate combo multiplier (caps at configured max)
        this.comboMultiplier = Math.min(
            1 + (this.comboCount - 1) * CONFIG.COMBAT.COMBO_INCREMENT,
            CONFIG.COMBAT.MAX_COMBO_MULTIPLIER
        );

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
     * Create floating damage number using pool
     */
    createDamageNumber(position, damage, isHeavy) {
        this.damageNumberPool.spawn(position, damage, isHeavy);
    }

    /**
     * Create particle effect on hit using pool
     */
    createHitParticles(position, attackType) {
        const particleCount = attackType === 'heavy' ? 20 : 10;
        const color = attackType === 'heavy' ? 0xff6600 : 0x00ffff;

        for (let i = 0; i < particleCount; i++) {
            const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 10,
                Math.random() * 8,
                (Math.random() - 0.5) * 10
            );

            this.particlePool.spawn(
                position,
                velocity,
                color,
                0.5
            );
        }
    }

    /**
     * Create explosion effect using pool
     */
    createExplosion(position, size = 1.0) {
        this.particlePool.createExplosion(
            position,
            size,
            0xff6600,
            Math.min(100, CONFIG.PERFORMANCE.MAX_PARTICLES)
        );

        // Camera shake
        if (gameEngine.cameraController) {
            gameEngine.cameraController.shake(
                CONFIG.COMBAT.CAMERA_SHAKE_INTENSITY * size,
                CONFIG.COMBAT.CAMERA_SHAKE_DURATION
            );
        }
    }

    /**
     * Get pool statistics for debugging
     */
    getPoolStats() {
        return {
            particles: this.particlePool.getStats(),
            damageNumbers: this.damageNumberPool.getStats()
        };
    }

    /**
     * Cleanup - dispose of all resources
     */
    dispose() {
        // Clear all intervals
        this.intervalIds.forEach(id => clearInterval(id));
        this.intervalIds = [];

        // Dispose pools
        this.particlePool.dispose();
        this.damageNumberPool.dispose();

        Logger.log('Combat system disposed');
    }
}
