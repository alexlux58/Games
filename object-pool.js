/**
 * OBJECT POOL - Memory management for frequently created/destroyed objects
 * Prevents garbage collection stutters and improves performance
 */

/**
 * Generic object pool for reusing objects
 */
class ObjectPool {
    constructor(createFn, resetFn, initialSize = 50) {
        this.createFn = createFn;
        this.resetFn = resetFn;
        this.available = [];
        this.inUse = new Set();

        // Pre-create objects
        for (let i = 0; i < initialSize; i++) {
            this.available.push(this.createFn());
        }
    }

    /**
     * Acquire an object from the pool
     */
    acquire() {
        let obj;

        if (this.available.length > 0) {
            obj = this.available.pop();
        } else {
            // Pool exhausted, create new object
            obj = this.createFn();
            Logger.warn('Object pool exhausted, creating new object');
        }

        this.inUse.add(obj);
        return obj;
    }

    /**
     * Release an object back to the pool
     */
    release(obj) {
        if (!this.inUse.has(obj)) {
            Logger.warn('Attempting to release object not in use');
            return;
        }

        this.inUse.delete(obj);
        this.resetFn(obj);
        this.available.push(obj);
    }

    /**
     * Release all in-use objects
     */
    releaseAll() {
        this.inUse.forEach(obj => {
            this.resetFn(obj);
            this.available.push(obj);
        });
        this.inUse.clear();
    }

    /**
     * Get pool statistics
     */
    getStats() {
        return {
            available: this.available.length,
            inUse: this.inUse.size,
            total: this.available.length + this.inUse.size
        };
    }

    /**
     * Dispose all objects in pool
     */
    dispose() {
        this.available.forEach(obj => {
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) obj.material.dispose();
        });
        this.inUse.forEach(obj => {
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) obj.material.dispose();
        });
        this.available = [];
        this.inUse.clear();
    }
}

/**
 * Particle pool specifically for combat particles
 */
class ParticlePool {
    constructor(scene, maxSize = 200) {
        this.scene = scene;
        this.maxSize = maxSize;

        // Create shared geometry and materials
        this.geometry = new THREE.SphereGeometry(0.1, 4, 4);
        this.materials = {
            light: new THREE.MeshBasicMaterial({ color: 0x00ffff, transparent: true }),
            heavy: new THREE.MeshBasicMaterial({ color: 0xff6600, transparent: true })
        };

        this.pool = new ObjectPool(
            () => this.createParticle(),
            (particle) => this.resetParticle(particle),
            maxSize
        );
    }

    createParticle() {
        const mesh = new THREE.Mesh(this.geometry, this.materials.light.clone());
        mesh.visible = false;
        this.scene.add(mesh);
        return {
            mesh: mesh,
            velocity: new THREE.Vector3(),
            life: 0,
            maxLife: 0
        };
    }

    resetParticle(particle) {
        particle.mesh.visible = false;
        particle.mesh.position.set(0, 0, 0);
        particle.mesh.scale.set(1, 1, 1);
        particle.velocity.set(0, 0, 0);
        particle.life = 0;
        particle.maxLife = 0;
    }

    /**
     * Spawn a particle with properties
     */
    spawn(position, velocity, color, lifetime = 0.5) {
        const particle = this.pool.acquire();

        particle.mesh.position.copy(position);
        particle.velocity.copy(velocity);
        particle.life = lifetime;
        particle.maxLife = lifetime;
        particle.mesh.material.color.setHex(color);
        particle.mesh.material.opacity = 1.0;
        particle.mesh.visible = true;

        return particle;
    }

    /**
     * Update all active particles
     */
    update(deltaTime) {
        const gravity = -20;
        const particlesToRelease = [];

        this.pool.inUse.forEach(particle => {
            if (!particle.mesh.visible) return;

            // Update position
            particle.mesh.position.add(
                particle.velocity.clone().multiplyScalar(deltaTime)
            );

            // Apply gravity
            particle.velocity.y += gravity * deltaTime;

            // Update life
            particle.life -= deltaTime;

            // Fade out
            const lifePercent = particle.life / particle.maxLife;
            particle.mesh.material.opacity = lifePercent;
            particle.mesh.scale.setScalar(lifePercent);

            // Mark for release if dead
            if (particle.life <= 0) {
                particlesToRelease.push(particle);
            }
        });

        // Release dead particles
        particlesToRelease.forEach(particle => {
            this.pool.release(particle);
        });
    }

    /**
     * Create explosion effect using pooled particles
     */
    createExplosion(position, size = 1.0, color = 0xff6600, count = 50) {
        const actualCount = Math.min(count, this.maxSize - this.pool.inUse.size);

        for (let i = 0; i < actualCount; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            const speed = 5 + Math.random() * 10;

            const velocity = new THREE.Vector3(
                Math.sin(phi) * Math.cos(theta) * speed,
                Math.sin(phi) * Math.sin(theta) * speed,
                Math.cos(phi) * speed
            );

            this.spawn(
                position,
                velocity,
                color,
                1.0 + Math.random()
            );
        }
    }

    /**
     * Dispose of pool
     */
    dispose() {
        this.geometry.dispose();
        Object.values(this.materials).forEach(mat => mat.dispose());
        this.pool.dispose();
    }

    /**
     * Get statistics
     */
    getStats() {
        return this.pool.getStats();
    }
}

/**
 * Damage number pool for floating damage text
 */
class DamageNumberPool {
    constructor(scene, maxSize = 30) {
        this.scene = scene;
        this.maxSize = maxSize;

        this.pool = new ObjectPool(
            () => this.createDamageNumber(),
            (dmgNum) => this.resetDamageNumber(dmgNum),
            maxSize
        );
    }

    createDamageNumber() {
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 64;

        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.SpriteMaterial({ map: texture });
        const sprite = new THREE.Sprite(material);
        sprite.scale.set(2, 1, 1);
        sprite.visible = false;

        this.scene.add(sprite);

        return {
            sprite: sprite,
            canvas: canvas,
            velocity: new THREE.Vector3(),
            life: 0,
            maxLife: 0
        };
    }

    resetDamageNumber(dmgNum) {
        dmgNum.sprite.visible = false;
        dmgNum.sprite.position.set(0, 0, 0);
        dmgNum.velocity.set(0, 0, 0);
        dmgNum.life = 0;
    }

    /**
     * Spawn damage number
     */
    spawn(position, damage, isHeavy = false) {
        const dmgNum = this.pool.acquire();

        // Draw damage text on canvas
        const ctx = dmgNum.canvas.getContext('2d');
        ctx.clearRect(0, 0, 128, 64);
        ctx.font = 'bold 48px Arial';
        ctx.fillStyle = isHeavy ? '#ff9900' : '#ffffff';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 4;
        ctx.textAlign = 'center';
        ctx.strokeText(damage.toString(), 64, 48);
        ctx.fillText(damage.toString(), 64, 48);

        dmgNum.sprite.material.map.needsUpdate = true;
        dmgNum.sprite.position.copy(position);
        dmgNum.sprite.position.y += 2;
        dmgNum.velocity.set(
            (Math.random() - 0.5) * 2,
            3,
            (Math.random() - 0.5) * 2
        );
        dmgNum.life = 1.0;
        dmgNum.maxLife = 1.0;
        dmgNum.sprite.visible = true;

        return dmgNum;
    }

    /**
     * Update all damage numbers
     */
    update(deltaTime) {
        const gravity = -9.8;
        const toRelease = [];

        this.pool.inUse.forEach(dmgNum => {
            if (!dmgNum.sprite.visible) return;

            // Update position
            dmgNum.sprite.position.add(
                dmgNum.velocity.clone().multiplyScalar(deltaTime)
            );

            // Apply gravity
            dmgNum.velocity.y += gravity * deltaTime;

            // Update life
            dmgNum.life -= deltaTime;
            dmgNum.sprite.material.opacity = dmgNum.life;

            if (dmgNum.life <= 0) {
                toRelease.push(dmgNum);
            }
        });

        toRelease.forEach(dmgNum => this.pool.release(dmgNum));
    }

    /**
     * Dispose
     */
    dispose() {
        this.pool.inUse.forEach(dmgNum => {
            dmgNum.sprite.material.map.dispose();
            dmgNum.sprite.material.dispose();
        });
        this.pool.available.forEach(dmgNum => {
            dmgNum.sprite.material.map.dispose();
            dmgNum.sprite.material.dispose();
        });
        this.pool.dispose();
    }

    getStats() {
        return this.pool.getStats();
    }
}
