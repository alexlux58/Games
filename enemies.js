/**
 * ENEMIES - Bug monsters and boss enemies
 * AI behavior, pathfinding, and attack patterns
 */

/**
 * Base Enemy class
 */
class Enemy {
    constructor(scene, position, type = 'bug') {
        this.scene = scene;
        this.type = type;
        this.isDead = false;

        // Stats based on type
        this.setStatsByType(type);

        // AI state
        this.state = 'idle'; // idle, chase, attack, dead
        this.detectionRange = 15;
        this.attackRange = 2;
        this.attackCooldown = 0;
        this.attackCooldownTime = 2.0;

        // Movement
        this.velocity = new THREE.Vector3();
        this.targetPosition = null;

        // Create mesh
        this.createMesh(position);
    }

    /**
     * Set enemy stats based on type
     */
    setStatsByType(type) {
        switch (type) {
            case 'bug':
                this.maxHealth = 30;
                this.health = 30;
                this.damage = 10;
                this.moveSpeed = 4;
                this.size = 1;
                this.color = 0xff0000;
                break;
            case 'spider':
                this.maxHealth = 50;
                this.health = 50;
                this.damage = 15;
                this.moveSpeed = 6;
                this.size = 1.5;
                this.color = 0x880088;
                break;
            case 'boss':
                this.maxHealth = 200;
                this.health = 200;
                this.damage = 25;
                this.moveSpeed = 3;
                this.size = 3;
                this.color = 0x8800ff;
                break;
        }
    }

    /**
     * Create enemy mesh
     */
    createMesh(position) {
        // Main body
        const bodyGeometry = new THREE.OctahedronGeometry(this.size, 0);
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: this.color,
            emissive: this.color,
            emissiveIntensity: 0.3,
            metalness: 0.5,
            roughness: 0.5
        });

        this.mesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
        this.mesh.position.copy(position);
        this.mesh.castShadow = true;
        this.mesh.receiveShadow = true;
        this.scene.add(this.mesh);

        // Add spikes/legs
        this.createAppendages();

        // Health bar
        this.createHealthBar();
    }

    /**
     * Create enemy appendages (legs, spikes, etc.)
     */
    createAppendages() {
        const appendageCount = this.type === 'spider' ? 8 : 6;

        for (let i = 0; i < appendageCount; i++) {
            const angle = (i / appendageCount) * Math.PI * 2;
            const legGeometry = new THREE.CylinderGeometry(0.08 * this.size, 0.05 * this.size, 1 * this.size, 4);
            const legMaterial = new THREE.MeshStandardMaterial({
                color: this.color,
                emissive: this.color,
                emissiveIntensity: 0.2
            });

            const leg = new THREE.Mesh(legGeometry, legMaterial);
            leg.position.x = Math.cos(angle) * this.size * 0.8;
            leg.position.z = Math.sin(angle) * this.size * 0.8;
            leg.position.y = -this.size * 0.3;
            leg.rotation.z = angle;
            leg.rotation.x = Math.PI / 4;
            leg.castShadow = true;

            this.mesh.add(leg);
        }
    }

    /**
     * Create floating health bar above enemy
     */
    createHealthBar() {
        const barWidth = this.size * 2;
        const barHeight = 0.2;

        // Background
        const bgGeometry = new THREE.PlaneGeometry(barWidth, barHeight);
        const bgMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
        this.healthBarBg = new THREE.Mesh(bgGeometry, bgMaterial);
        this.healthBarBg.position.y = this.size * 1.5;
        this.mesh.add(this.healthBarBg);

        // Health fill
        const fillGeometry = new THREE.PlaneGeometry(barWidth, barHeight);
        const fillMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000 });
        this.healthBarFill = new THREE.Mesh(fillGeometry, fillMaterial);
        this.healthBarFill.position.y = this.size * 1.5;
        this.healthBarFill.position.z = 0.01;
        this.mesh.add(this.healthBarFill);

        // Always face camera
        this.healthBarBg.lookAt(gameEngine.camera.position);
        this.healthBarFill.lookAt(gameEngine.camera.position);
    }

    /**
     * Update enemy AI and behavior
     */
    update(deltaTime, player) {
        if (this.isDead) return;

        // Update attack cooldown
        if (this.attackCooldown > 0) {
            this.attackCooldown -= deltaTime;
        }

        // AI behavior
        this.updateAI(deltaTime, player);

        // Update animations
        this.updateAnimations(deltaTime);

        // Update health bar orientation
        if (this.healthBarBg && gameEngine.camera) {
            this.healthBarBg.lookAt(gameEngine.camera.position);
            this.healthBarFill.lookAt(gameEngine.camera.position);
        }
    }

    /**
     * AI decision making
     */
    updateAI(deltaTime, player) {
        if (!player || !player.mesh) return;

        const distanceToPlayer = this.mesh.position.distanceTo(player.mesh.position);

        // State machine
        switch (this.state) {
            case 'idle':
                if (distanceToPlayer < this.detectionRange) {
                    this.state = 'chase';
                }
                break;

            case 'chase':
                if (distanceToPlayer < this.attackRange) {
                    this.state = 'attack';
                } else if (distanceToPlayer > this.detectionRange * 1.5) {
                    this.state = 'idle';
                } else {
                    this.chasePlayer(deltaTime, player);
                }
                break;

            case 'attack':
                if (distanceToPlayer > this.attackRange * 1.2) {
                    this.state = 'chase';
                } else {
                    this.attackPlayer(player);
                }
                break;
        }
    }

    /**
     * Chase the player
     */
    chasePlayer(deltaTime, player) {
        // Direction to player
        const direction = new THREE.Vector3()
            .subVectors(player.mesh.position, this.mesh.position)
            .normalize();

        // Move towards player
        this.mesh.position.add(direction.multiplyScalar(this.moveSpeed * deltaTime));

        // Face player
        const angle = Math.atan2(direction.x, direction.z);
        this.mesh.rotation.y = angle;
    }

    /**
     * Attack the player
     */
    attackPlayer(player) {
        if (this.attackCooldown > 0) return;

        this.attackCooldown = this.attackCooldownTime;

        // Deal damage to player
        player.takeDamage(this.damage);

        // Attack animation (lunge forward)
        const lungeDirection = new THREE.Vector3()
            .subVectors(player.mesh.position, this.mesh.position)
            .normalize()
            .multiplyScalar(2);

        this.mesh.position.add(lungeDirection);

        // Flash
        this.mesh.material.emissiveIntensity = 1.0;
        setTimeout(() => {
            if (this.mesh && this.mesh.material) {
                this.mesh.material.emissiveIntensity = 0.3;
            }
        }, 200);
    }

    /**
     * Update visual animations
     */
    updateAnimations(deltaTime) {
        // Idle bobbing
        if (this.state === 'idle') {
            this.mesh.position.y = 2 + Math.sin(Date.now() / 500) * 0.3;
        }

        // Rotate
        this.mesh.rotation.x += deltaTime * 0.5;

        // Leg animation (simplified)
        if (this.mesh.children) {
            this.mesh.children.forEach((child, index) => {
                if (child.geometry && child.geometry.type === 'CylinderGeometry') {
                    child.rotation.x = Math.PI / 4 + Math.sin(Date.now() / 200 + index) * 0.2;
                }
            });
        }
    }

    /**
     * Take damage
     */
    takeDamage(amount) {
        this.health -= amount;
        this.health = Math.max(0, this.health);

        // Update health bar
        const healthPercent = this.health / this.maxHealth;
        this.healthBarFill.scale.x = healthPercent;
        this.healthBarFill.position.x = -(1 - healthPercent) * this.size;

        // Flash white
        this.mesh.material.emissive.setHex(0xffffff);
        this.mesh.material.emissiveIntensity = 1.0;

        setTimeout(() => {
            if (this.mesh && this.mesh.material) {
                this.mesh.material.emissive.setHex(this.color);
                this.mesh.material.emissiveIntensity = 0.3;
            }
        }, 100);

        // Die if health depleted
        if (this.health <= 0) {
            this.die();
        }
    }

    /**
     * Enemy death
     */
    die() {
        this.isDead = true;
        this.state = 'dead';

        // Death animation (explode)
        if (gameEngine.combatSystem) {
            gameEngine.combatSystem.createExplosion(this.mesh.position, this.size);
        }

        // Remove from scene
        this.scene.remove(this.mesh);
    }
}

/**
 * Boss enemy with special abilities
 */
class BossEnemy extends Enemy {
    constructor(scene, position) {
        super(scene, position, 'boss');

        this.name = 'The Network Devourer';
        this.phase = 1;
        this.specialAttackCooldown = 0;
        this.specialAttackCooldownTime = 8.0;
    }

    /**
     * Boss-specific AI
     */
    updateAI(deltaTime, player) {
        super.updateAI(deltaTime, player);

        // Update special attack cooldown
        if (this.specialAttackCooldown > 0) {
            this.specialAttackCooldown -= deltaTime;
        }

        // Phase transitions
        const healthPercent = this.health / this.maxHealth;
        if (healthPercent < 0.5 && this.phase === 1) {
            this.phase = 2;
            this.enrage();
        }

        // Special attacks
        if (this.state === 'attack' && this.specialAttackCooldown <= 0) {
            this.performSpecialAttack(player);
        }
    }

    /**
     * Boss enrage phase
     */
    enrage() {
        this.moveSpeed *= 1.5;
        this.damage *= 1.3;
        this.mesh.material.emissive.setHex(0xff00ff);
        this.mesh.material.emissiveIntensity = 0.8;

        // Grow larger
        this.mesh.scale.multiplyScalar(1.3);
    }

    /**
     * Perform special attack (area of effect)
     */
    performSpecialAttack(player) {
        this.specialAttackCooldown = this.specialAttackCooldownTime;

        // Create shockwave
        const shockwaveGeometry = new THREE.RingGeometry(0.5, 1, 32);
        const shockwaveMaterial = new THREE.MeshBasicMaterial({
            color: 0xff00ff,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });

        const shockwave = new THREE.Mesh(shockwaveGeometry, shockwaveMaterial);
        shockwave.position.copy(this.mesh.position);
        shockwave.position.y = 0.1;
        shockwave.rotation.x = -Math.PI / 2;
        this.scene.add(shockwave);

        // Animate shockwave
        const startTime = Date.now();
        const duration = 1.0;

        const shockwaveInterval = setInterval(() => {
            const elapsed = (Date.now() - startTime) / 1000;
            if (elapsed > duration) {
                this.scene.remove(shockwave);
                clearInterval(shockwaveInterval);
                return;
            }

            const scale = 1 + elapsed * 20;
            shockwave.scale.set(scale, scale, 1);
            shockwave.material.opacity = 0.8 * (1 - elapsed / duration);

            // Check if player is hit
            if (player && player.mesh) {
                const distance = this.mesh.position.distanceTo(player.mesh.position);
                if (distance < scale * 0.5 && distance > scale * 0.3) {
                    player.takeDamage(this.damage * 1.5);
                }
            }
        }, 16);
    }

    /**
     * Boss death (epic)
     */
    die() {
        // Massive explosion
        if (gameEngine.combatSystem) {
            gameEngine.combatSystem.createExplosion(this.mesh.position, this.size * 2);
        }

        // Show victory message
        if (gameEngine.narrativeManager) {
            gameEngine.narrativeManager.showNarrative(
                '⚔️ BOSS DEFEATED ⚔️',
                'The Network Devourer has been vanquished! Your mastery of cybersecurity has saved the realm!'
            );
        }

        super.die();
    }
}

/**
 * Enemy spawner
 */
class EnemySpawner {
    constructor(scene) {
        this.scene = scene;
        this.spawnPoints = [];
        this.spawnTimer = 0;
        this.spawnInterval = 10; // Seconds between spawns
        this.maxEnemies = 8;
    }

    /**
     * Add spawn point
     */
    addSpawnPoint(position) {
        this.spawnPoints.push(position.clone());
    }

    /**
     * Update spawner
     */
    update(deltaTime) {
        this.spawnTimer += deltaTime;

        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnTimer = 0;

            // Only spawn if below max enemies
            if (gameEngine.enemies.length < this.maxEnemies) {
                this.spawnEnemy();
            }
        }
    }

    /**
     * Spawn a random enemy
     */
    spawnEnemy() {
        if (this.spawnPoints.length === 0) return;

        // Random spawn point
        const spawnPoint = this.spawnPoints[Math.floor(Math.random() * this.spawnPoints.length)];

        // Random enemy type
        const types = ['bug', 'bug', 'spider']; // More bugs than spiders
        const type = types[Math.floor(Math.random() * types.length)];

        const enemy = new Enemy(this.scene, spawnPoint, type);
        gameEngine.enemies.push(enemy);
    }

    /**
     * Spawn boss
     */
    spawnBoss(position) {
        const boss = new BossEnemy(this.scene, position);
        gameEngine.enemies.push(boss);
        return boss;
    }
}
