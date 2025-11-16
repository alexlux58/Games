/**
 * MAIN - Game initialization and setup
 * Brings all systems together and starts the game
 */

// Wait for DOM to load
window.addEventListener('DOMContentLoaded', () => {
    console.log('🎮 Portfolio Quest - Starting initialization...');

    // Check if Three.js loaded
    if (typeof THREE === 'undefined') {
        console.error('❌ Three.js failed to load!');
        alert('Error: Three.js library failed to load. Please check your internet connection and refresh.');
        return;
    }

    console.log('✅ Three.js loaded (r' + THREE.REVISION + ')');
    initGame();
});

/**
 * Initialize the game
 */
function initGame() {
    try {
        // Initialize game engine
        console.log('🎮 Initializing game systems...');
        gameEngine.init();

        // Initialize UI Manager
        console.log('📊 Creating UI Manager...');
        gameEngine.uiManager = new UIManager();

        // Initialize Narrative Manager
        console.log('📖 Creating Narrative Manager...');
        gameEngine.narrativeManager = new NarrativeManager();

        // Initialize Combat System
        console.log('⚔️ Creating Combat System...');
        gameEngine.combatSystem = new CombatSystem(gameEngine.scene);

        // Create Environment
        console.log('🌍 Building epic environment...');
        gameEngine.environment = new Environment(gameEngine.scene);
        console.log('   Objects in scene:', gameEngine.scene.children.length);

        // Create Player
        console.log('🦸 Creating player character...');
        gameEngine.player = new Player(gameEngine.scene);
        console.log('   Player position:', gameEngine.player.mesh.position);

        // Initialize Camera Controller
        console.log('🎥 Setting up cinematic camera...');
        gameEngine.cameraController = new CameraController(gameEngine.camera);

        // Create Portfolio Objects
        console.log('💎 Spawning portfolio artifacts...');
        gameEngine.portfolioObjects = createPortfolioObjects(gameEngine.scene);
        console.log('   Portfolio objects created:', gameEngine.portfolioObjects.length);

        // Initialize Enemy Spawner
        console.log('👹 Preparing enemy spawner...');
        gameEngine.enemySpawner = new EnemySpawner(gameEngine.scene);

        // Add spawn points around the arena
        const spawnPoints = [
            new THREE.Vector3(20, 2, 20),
            new THREE.Vector3(-20, 2, 20),
            new THREE.Vector3(20, 2, -20),
            new THREE.Vector3(-20, 2, -20),
            new THREE.Vector3(30, 2, 0),
            new THREE.Vector3(-30, 2, 0),
            new THREE.Vector3(0, 2, 30),
            new THREE.Vector3(0, 2, -30)
        ];

        spawnPoints.forEach(point => {
            gameEngine.enemySpawner.addSpawnPoint(point);
        });

        // Spawn initial enemies
        spawnInitialEnemies();
        console.log('   Initial enemies spawned:', gameEngine.enemies.length);

        // Setup periodic updates
        setupGameEvents();

        // Start game loop
        console.log('🚀 Starting game loop...');
        gameEngine.gameLoop();

        // Update UI
        gameEngine.uiManager.updateHealth(gameEngine.player.health, gameEngine.player.maxHealth);
        gameEngine.uiManager.updateProjectCount();

        console.log('✅ Game initialization complete!');
        console.log('   Total scene objects:', gameEngine.scene.children.length);

    } catch (error) {
        console.error('❌ ERROR during game initialization:', error);
        console.error('Stack trace:', error.stack);
        alert('Failed to initialize game: ' + error.message + '\n\nCheck console for details.');
    }
}

/**
 * Spawn initial enemies
 */
function spawnInitialEnemies() {
    // Spawn some starter enemies
    const initialPositions = [
        new THREE.Vector3(15, 2, 0),
        new THREE.Vector3(-15, 2, 0),
        new THREE.Vector3(0, 2, 15)
    ];

    initialPositions.forEach(pos => {
        const enemy = new Enemy(gameEngine.scene, pos, 'bug');
        gameEngine.enemies.push(enemy);
    });
}

/**
 * Setup game events and triggers
 */
function setupGameEvents() {
    let firstEnemyHintShown = false;
    let firstObjectHintShown = false;
    let lowHealthHintShown = false;
    let comboHintShown = false;
    let bossSpawned = false;

    // Check for tutorial hints
    setInterval(() => {
        if (gameEngine.gameState !== 'playing') return;

        // First enemy hint
        if (!firstEnemyHintShown && gameEngine.enemies.length > 0) {
            firstEnemyHintShown = true;
            gameEngine.narrativeManager.showHint('firstEnemy');
        }

        // First object hint
        if (!firstObjectHintShown && gameEngine.nearbyInteractable) {
            firstObjectHintShown = true;
            gameEngine.narrativeManager.showHint('firstObject');
        }

        // Low health hint
        if (!lowHealthHintShown && gameEngine.player && gameEngine.player.health < 30) {
            lowHealthHintShown = true;
            gameEngine.narrativeManager.showHint('lowHealth');
        }

        // Combo hint
        if (!comboHintShown && gameEngine.combatSystem && gameEngine.combatSystem.comboCount >= 5) {
            comboHintShown = true;
            gameEngine.narrativeManager.showHint('combo');
        }

        // Spawn boss when half projects discovered
        if (!bossSpawned && gameEngine.portfolioObjects) {
            const discovered = gameEngine.portfolioObjects.filter(obj => obj.discovered).length;
            const total = gameEngine.portfolioObjects.length;

            if (discovered >= Math.floor(total / 2)) {
                bossSpawned = true;
                spawnBoss();
            }
        }

        // Update enemy spawner
        if (gameEngine.enemySpawner && gameEngine.enemies.length < 6) {
            gameEngine.enemySpawner.update(1); // Check every second
        }

        // Update portfolio objects
        if (gameEngine.portfolioObjects) {
            gameEngine.portfolioObjects.forEach(obj => {
                if (obj.update) {
                    obj.update(0.016); // ~60fps
                }
            });
        }
    }, 1000);

    // Periodic enemy spawning
    setInterval(() => {
        if (gameEngine.gameState !== 'playing') return;
        if (gameEngine.enemySpawner && gameEngine.enemies.length < 8) {
            gameEngine.enemySpawner.spawnEnemy();
        }
    }, 15000); // Spawn every 15 seconds
}

/**
 * Spawn the boss enemy
 */
function spawnBoss() {
    // Show boss intro
    gameEngine.narrativeManager.showBossIntro('The Network Devourer');

    // Wait for dialogue to close, then spawn
    setTimeout(() => {
        const bossPosition = new THREE.Vector3(0, 2, -30);
        const boss = gameEngine.enemySpawner.spawnBoss(bossPosition);

        // Dramatic camera zoom
        if (gameEngine.cameraController) {
            gameEngine.cameraController.setZoom(15, 2.0);

            // Zoom back after 3 seconds
            setTimeout(() => {
                gameEngine.cameraController.setZoom(12, 2.0);
            }, 3000);
        }

        // Lightning effect
        if (gameEngine.environment) {
            for (let i = 0; i < 5; i++) {
                setTimeout(() => {
                    gameEngine.environment.createLightning();
                }, i * 200);
            }
        }
    }, 1000);
}

/**
 * Development helpers (console commands)
 */
window.devHelpers = {
    // Heal player
    heal: () => {
        if (gameEngine.player) {
            gameEngine.player.heal(50);
            console.log('Player healed +50 HP');
        }
    },

    // Discover all projects
    discoverAll: () => {
        if (gameEngine.portfolioObjects) {
            gameEngine.portfolioObjects.forEach(obj => {
                if (!obj.discovered) {
                    obj.discover();
                }
            });
            console.log('All projects discovered!');
        }
    },

    // Clear enemies
    clearEnemies: () => {
        gameEngine.enemies.forEach(enemy => {
            if (enemy && enemy.mesh) {
                gameEngine.scene.remove(enemy.mesh);
            }
        });
        gameEngine.enemies = [];
        console.log('All enemies cleared!');
    },

    // Spawn boss
    spawnBoss: () => {
        spawnBoss();
        console.log('Boss spawned!');
    },

    // Toggle god mode
    godMode: () => {
        if (gameEngine.player) {
            gameEngine.player.health = 999999;
            gameEngine.player.maxHealth = 999999;
            gameEngine.uiManager.updateHealth(gameEngine.player.health, gameEngine.player.maxHealth);
            console.log('God mode activated!');
        }
    }
};

console.log('%c⚔️ PORTFOLIO QUEST - The Code Warrior ⚔️', 'font-size: 20px; color: #00ffff; font-weight: bold;');
console.log('%cDeveloper Commands Available:', 'font-size: 14px; color: #ffaa00;');
console.log('  devHelpers.heal() - Heal player');
console.log('  devHelpers.discoverAll() - Discover all projects');
console.log('  devHelpers.clearEnemies() - Remove all enemies');
console.log('  devHelpers.spawnBoss() - Spawn boss enemy');
console.log('  devHelpers.godMode() - Activate god mode');
console.log('%cCreated for Alex Lux - https://alexflux.com', 'font-size: 12px; color: #00ff00;');
