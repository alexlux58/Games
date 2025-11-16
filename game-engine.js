/**
 * GAME ENGINE - Core game loop and scene management
 * Handles the main game state, scene initialization, and update loop
 */

class GameEngine {
    constructor() {
        // Three.js core components
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.clock = new THREE.Clock();

        // Game state
        this.gameState = 'loading'; // loading, playing, paused, gameOver, victory
        this.deltaTime = 0;
        this.loadingProgress = 0;

        // Game systems (initialized by other modules)
        this.player = null;
        this.cameraController = null;
        this.environment = null;
        this.enemies = [];
        this.portfolioObjects = [];
        this.uiManager = null;
        this.narrativeManager = null;
        this.combatSystem = null;

        // Input management
        this.keys = {};
        this.mouse = { x: 0, y: 0, deltaX: 0, deltaY: 0 };
        this.mouseButtons = { left: false, right: false };
        this.isPointerLocked = false;

        // Raycaster for interactions
        this.raycaster = new THREE.Raycaster();
        this.nearbyInteractable = null;
    }

    /**
     * Initialize Three.js scene and renderer
     */
    init() {
        console.log('🔧 Initializing game engine...');

        try {
            // Create scene
            this.scene = new THREE.Scene();
            this.scene.background = new THREE.Color(0x1a0a2e);
            this.scene.fog = new THREE.Fog(0x1a0a2e, 50, 200);
            console.log('✅ Scene created');

            // Create camera (third-person perspective)
            this.camera = new THREE.PerspectiveCamera(
                75,
                window.innerWidth / window.innerHeight,
                0.1,
                1000
            );
            this.camera.position.set(0, 10, 20);
            console.log('✅ Camera created at position:', this.camera.position);

            // Create renderer
            this.renderer = new THREE.WebGLRenderer({ antialias: true });
            this.renderer.setSize(window.innerWidth, window.innerHeight);
            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            this.renderer.setPixelRatio(window.devicePixelRatio);
            document.body.appendChild(this.renderer.domElement);
            console.log('✅ Renderer created and canvas added to body');
            console.log('   Canvas size:', window.innerWidth, 'x', window.innerHeight);

            // Lighting setup (epic, dramatic God of War style)
            this.setupLighting();
            console.log('✅ Lighting setup complete');

            // Event listeners
            this.setupEventListeners();
            console.log('✅ Event listeners registered');

            // Simulate loading
            this.simulateLoading();
            console.log('✅ Loading sequence started');

        } catch (error) {
            console.error('❌ FATAL ERROR during initialization:', error);
            alert('Failed to initialize game: ' + error.message);
            throw error;
        }
    }

    /**
     * Setup dramatic, cinematic lighting
     */
    setupLighting() {
        // Ambient light (low for dramatic effect)
        const ambientLight = new THREE.AmbientLight(0x4a3366, 0.3);
        this.scene.add(ambientLight);

        // Directional light (main sun/god ray)
        const dirLight = new THREE.DirectionalLight(0xffd700, 1.2);
        dirLight.position.set(50, 100, 30);
        dirLight.castShadow = true;
        dirLight.shadow.camera.left = -100;
        dirLight.shadow.camera.right = 100;
        dirLight.shadow.camera.top = 100;
        dirLight.shadow.camera.bottom = -100;
        dirLight.shadow.mapSize.width = 2048;
        dirLight.shadow.mapSize.height = 2048;
        this.scene.add(dirLight);

        // Rim light (epic backlight)
        const rimLight = new THREE.DirectionalLight(0x9966ff, 0.6);
        rimLight.position.set(-30, 50, -50);
        this.scene.add(rimLight);

        // Point lights for mystical atmosphere
        const pointLight1 = new THREE.PointLight(0x00ffff, 0.8, 50);
        pointLight1.position.set(20, 5, 20);
        this.scene.add(pointLight1);

        const pointLight2 = new THREE.PointLight(0xff00ff, 0.8, 50);
        pointLight2.position.set(-20, 5, -20);
        this.scene.add(pointLight2);
    }

    /**
     * Setup input event listeners
     */
    setupEventListeners() {
        // Keyboard
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;

            // Handle special keys
            if (e.code === 'Tab') {
                e.preventDefault();
                this.togglePortfolioMenu();
            }
            if (e.code === 'Space' && this.narrativeManager) {
                this.narrativeManager.continueDialogue();
            }
            if (e.code === 'KeyE') {
                this.interact();
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

        // Mouse movement (for camera)
        window.addEventListener('mousemove', (e) => {
            if (this.isPointerLocked) {
                this.mouse.deltaX = e.movementX || 0;
                this.mouse.deltaY = e.movementY || 0;
            }
        });

        // Mouse buttons (for combat)
        window.addEventListener('mousedown', (e) => {
            if (e.button === 0) this.mouseButtons.left = true;
            if (e.button === 2) this.mouseButtons.right = true;

            // Request pointer lock on first click
            if (!this.isPointerLocked && this.gameState === 'playing') {
                this.renderer.domElement.requestPointerLock();
            }
        });

        window.addEventListener('mouseup', (e) => {
            if (e.button === 0) this.mouseButtons.left = false;
            if (e.button === 2) this.mouseButtons.right = false;
        });

        // Prevent context menu
        window.addEventListener('contextmenu', (e) => e.preventDefault());

        // Pointer lock
        document.addEventListener('pointerlockchange', () => {
            this.isPointerLocked = document.pointerLockElement === this.renderer.domElement;
        });

        // Window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    /**
     * Simulate loading progress
     */
    simulateLoading() {
        const loadingInterval = setInterval(() => {
            this.loadingProgress += Math.random() * 15;

            const progressBar = document.getElementById('loading-progress');
            const loadingText = document.getElementById('loading-text');

            if (progressBar) {
                progressBar.style.width = Math.min(this.loadingProgress, 100) + '%';
            }

            // Loading messages
            if (this.loadingProgress > 20 && this.loadingProgress < 40) {
                loadingText.textContent = 'Forging the Code Axe...';
            } else if (this.loadingProgress > 40 && this.loadingProgress < 60) {
                loadingText.textContent = 'Summoning Bug Monsters...';
            } else if (this.loadingProgress > 60 && this.loadingProgress < 80) {
                loadingText.textContent = 'Building Epic Environments...';
            } else if (this.loadingProgress > 80) {
                loadingText.textContent = 'Preparing Your Quest...';
            }

            if (this.loadingProgress >= 100) {
                clearInterval(loadingInterval);
                this.startGame();
            }
        }, 100);
    }

    /**
     * Start the game
     */
    startGame() {
        setTimeout(() => {
            document.getElementById('loading-screen').style.display = 'none';
            document.getElementById('game-ui').style.display = 'block';
            this.gameState = 'playing';

            // Show opening narrative
            if (this.narrativeManager) {
                this.narrativeManager.showIntro();
            }
        }, 500);
    }

    /**
     * Main game update loop
     */
    update() {
        if (this.gameState !== 'playing') return;

        this.deltaTime = this.clock.getDelta();

        // Update player
        if (this.player) {
            this.player.update(this.deltaTime, this.keys, this.mouseButtons);
        }

        // Update camera controller (cinematic third-person)
        if (this.cameraController && this.player) {
            this.cameraController.update(this.deltaTime, this.player.mesh.position, this.mouse);
            this.mouse.deltaX = 0;
            this.mouse.deltaY = 0;
        }

        // Update enemies
        this.enemies.forEach(enemy => {
            if (enemy && enemy.update) {
                enemy.update(this.deltaTime, this.player);
            }
        });

        // Update combat system
        if (this.combatSystem) {
            this.combatSystem.update(this.deltaTime);
        }

        // Check for nearby interactables
        this.checkInteractables();

        // Update environment effects
        if (this.environment && this.environment.update) {
            this.environment.update(this.deltaTime);
        }

        // Remove dead enemies
        this.enemies = this.enemies.filter(enemy => !enemy.isDead);
    }

    /**
     * Check for nearby interactable objects
     */
    checkInteractables() {
        if (!this.player) return;

        let closestInteractable = null;
        let closestDistance = 5; // Interaction radius

        this.portfolioObjects.forEach(obj => {
            if (obj.mesh && !obj.discovered) {
                const distance = this.player.mesh.position.distanceTo(obj.mesh.position);
                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestInteractable = obj;
                }
            }
        });

        this.nearbyInteractable = closestInteractable;

        // Update UI prompt
        const prompt = document.getElementById('interaction-prompt');
        if (prompt) {
            prompt.style.display = closestInteractable ? 'block' : 'none';
        }
    }

    /**
     * Handle interaction with objects
     */
    interact() {
        if (this.nearbyInteractable && this.narrativeManager) {
            this.nearbyInteractable.discover();
            this.narrativeManager.showProjectInfo(this.nearbyInteractable);

            // Update UI
            if (this.uiManager) {
                this.uiManager.updateProjectCount();
            }

            // Check win condition
            this.checkVictoryCondition();
        }
    }

    /**
     * Toggle portfolio menu
     */
    togglePortfolioMenu() {
        const menu = document.getElementById('portfolio-menu');
        if (menu) {
            const isVisible = menu.style.display === 'block';
            menu.style.display = isVisible ? 'none' : 'block';
            this.gameState = isVisible ? 'playing' : 'paused';

            if (!isVisible && this.uiManager) {
                this.uiManager.updatePortfolioMenu();
            }
        }
    }

    /**
     * Check if player has discovered all projects (victory condition)
     */
    checkVictoryCondition() {
        const discoveredCount = this.portfolioObjects.filter(obj => obj.discovered).length;
        if (discoveredCount >= this.portfolioObjects.length) {
            setTimeout(() => {
                this.showVictoryScreen();
            }, 3000);
        }
    }

    /**
     * Show victory screen
     */
    showVictoryScreen() {
        this.gameState = 'victory';
        const endScreen = document.getElementById('end-screen');
        const endTitle = document.getElementById('end-title');
        const endMessage = document.getElementById('end-message');

        endTitle.textContent = '⚔️ VICTORY ⚔️';
        endMessage.textContent = 'You have mastered the Code Warrior\'s path! All projects discovered. The realm of alexflux.com awaits your next adventure.';
        endScreen.style.display = 'flex';
    }

    /**
     * Show game over screen
     */
    gameOver() {
        this.gameState = 'gameOver';
        const endScreen = document.getElementById('end-screen');
        const endTitle = document.getElementById('end-title');
        const endMessage = document.getElementById('end-message');

        endTitle.textContent = '💀 DEFEATED 💀';
        endMessage.textContent = 'The bugs have consumed you. But a true warrior rises again!';
        endScreen.style.display = 'flex';
    }

    /**
     * Render the scene
     */
    render() {
        this.renderer.render(this.scene, this.camera);
    }

    /**
     * Main game loop
     */
    gameLoop() {
        requestAnimationFrame(() => this.gameLoop());
        this.update();
        this.render();
    }
}

// Global game engine instance
const gameEngine = new GameEngine();
