/**
 * PORTFOLIO OBJECTS - Interactive objects that showcase projects and skills
 * Magical books, terminals, and artifacts representing portfolio items
 */

/**
 * Base Portfolio Object class
 */
class PortfolioObject {
    constructor(scene, position, projectData) {
        this.scene = scene;
        this.position = position;
        this.projectData = projectData;
        this.discovered = false;

        // Visual effect state
        this.rotationSpeed = 1;
        this.bobHeight = 0.5;
        this.glowIntensity = 0.5;

        this.createMesh();
        this.createParticleEffect();
    }

    /**
     * Create the base mesh (override in subclasses)
     */
    createMesh() {
        // Base implementation - magical floating book
        const group = new THREE.Group();

        // Book base
        const bookGeometry = new THREE.BoxGeometry(1.5, 2, 0.3);
        const bookMaterial = new THREE.MeshStandardMaterial({
            color: this.projectData.color || 0x8b4513,
            metalness: 0.3,
            roughness: 0.6,
            emissive: this.projectData.color || 0x8b4513,
            emissiveIntensity: 0.3
        });

        const book = new THREE.Mesh(bookGeometry, bookMaterial);
        book.castShadow = true;
        group.add(book);

        // Book pages
        const pagesGeometry = new THREE.BoxGeometry(1.4, 1.9, 0.25);
        const pagesMaterial = new THREE.MeshStandardMaterial({
            color: 0xfff8dc,
            roughness: 0.8
        });
        const pages = new THREE.Mesh(pagesGeometry, pagesMaterial);
        pages.position.z = 0.05;
        group.add(pages);

        // Glowing symbol on cover
        const symbolGeometry = new THREE.CircleGeometry(0.4, 32);
        const symbolMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.8
        });
        const symbol = new THREE.Mesh(symbolGeometry, symbolMaterial);
        symbol.position.z = 0.16;
        group.add(symbol);

        this.mesh = group;
        this.mesh.position.copy(this.position);
        this.scene.add(this.mesh);
    }

    /**
     * Create particle effect around object
     */
    createParticleEffect() {
        const particleCount = 20;
        const geometry = new THREE.BufferGeometry();
        const positions = [];
        const colors = [];

        for (let i = 0; i < particleCount; i++) {
            // Random position in sphere around object
            const radius = 2 + Math.random();
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;

            positions.push(
                Math.sin(phi) * Math.cos(theta) * radius,
                Math.sin(phi) * Math.sin(theta) * radius,
                Math.cos(phi) * radius
            );

            // Color based on project
            const color = new THREE.Color(this.projectData.color || 0x00ffff);
            colors.push(color.r, color.g, color.b);
        }

        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: 0.1,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });

        this.particles = new THREE.Points(geometry, material);
        this.mesh.add(this.particles);
    }

    /**
     * Update object (rotation, bobbing, particles)
     */
    update(deltaTime) {
        if (!this.mesh) return;

        const time = Date.now() / 1000;

        // Rotate
        this.mesh.rotation.y += this.rotationSpeed * deltaTime;

        // Bob up and down
        this.mesh.position.y = this.position.y + Math.sin(time * 2) * this.bobHeight;

        // Rotate particles
        if (this.particles) {
            this.particles.rotation.y -= deltaTime * 0.5;
            this.particles.rotation.x += deltaTime * 0.3;
        }

        // Pulse glow if not discovered
        if (!this.discovered) {
            const pulse = Math.sin(time * 3) * 0.3 + 0.5;
            this.mesh.children.forEach(child => {
                if (child.material && child.material.emissive) {
                    child.material.emissiveIntensity = pulse;
                }
            });
        }
    }

    /**
     * Mark object as discovered
     */
    discover() {
        if (this.discovered) return;

        this.discovered = true;

        // Change appearance
        this.mesh.children.forEach(child => {
            if (child.material) {
                if (child.material.emissive) {
                    child.material.emissive.setHex(0x00ff00);
                    child.material.emissiveIntensity = 0.8;
                }

                // Fade out particles
                setTimeout(() => {
                    if (child.material && child.material.opacity !== undefined) {
                        child.material.opacity = 0.3;
                    }
                }, 2000);
            }
        });

        // Create discovery effect
        if (gameEngine.combatSystem) {
            gameEngine.combatSystem.createExplosion(this.mesh.position, 0.5);
        }
    }
}

/**
 * Terminal/Computer object (for web projects)
 */
class TerminalObject extends PortfolioObject {
    createMesh() {
        const group = new THREE.Group();

        // Monitor base
        const monitorGeometry = new THREE.BoxGeometry(2, 1.5, 0.2);
        const monitorMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a1a,
            metalness: 0.7,
            roughness: 0.3
        });
        const monitor = new THREE.Mesh(monitorGeometry, monitorMaterial);
        monitor.castShadow = true;
        group.add(monitor);

        // Screen (glowing)
        const screenGeometry = new THREE.PlaneGeometry(1.8, 1.3);
        const screenMaterial = new THREE.MeshBasicMaterial({
            color: this.projectData.color || 0x00ff00,
            emissive: this.projectData.color || 0x00ff00,
            emissiveIntensity: 1.0
        });
        const screen = new THREE.Mesh(screenGeometry, screenMaterial);
        screen.position.z = 0.11;
        group.add(screen);

        // Screen text (simplified)
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 384;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, 512, 384);
        ctx.fillStyle = this.projectData.color ? `#${this.projectData.color.toString(16).padStart(6, '0')}` : '#00ff00';
        ctx.font = 'bold 48px monospace';
        ctx.fillText('> ' + this.projectData.name.substring(0, 10), 20, 200);

        const textTexture = new THREE.CanvasTexture(canvas);
        screen.material.map = textTexture;

        // Stand
        const standGeometry = new THREE.CylinderGeometry(0.2, 0.3, 0.5, 8);
        const stand = new THREE.Mesh(standGeometry, monitorMaterial);
        stand.position.y = -1;
        group.add(stand);

        this.mesh = group;
        this.mesh.position.copy(this.position);
        this.scene.add(this.mesh);
    }
}

/**
 * Crystal/Artifact object (for skills/achievements)
 */
class CrystalObject extends PortfolioObject {
    createMesh() {
        const group = new THREE.Group();

        // Crystal
        const crystalGeometry = new THREE.OctahedronGeometry(1, 0);
        const crystalMaterial = new THREE.MeshPhysicalMaterial({
            color: this.projectData.color || 0x9966ff,
            emissive: this.projectData.color || 0x9966ff,
            emissiveIntensity: 0.5,
            metalness: 0.2,
            roughness: 0.1,
            transparent: true,
            opacity: 0.8,
            transmission: 0.5
        });
        const crystal = new THREE.Mesh(crystalGeometry, crystalMaterial);
        crystal.castShadow = true;
        group.add(crystal);

        // Base pedestal
        const pedestalGeometry = new THREE.CylinderGeometry(0.8, 1, 0.3, 8);
        const pedestalMaterial = new THREE.MeshStandardMaterial({
            color: 0x4a4a4a,
            metalness: 0.6,
            roughness: 0.4
        });
        const pedestal = new THREE.Mesh(pedestalGeometry, pedestalMaterial);
        pedestal.position.y = -1;
        pedestal.castShadow = true;
        group.add(pedestal);

        this.mesh = group;
        this.mesh.position.copy(this.position);
        this.scene.add(this.mesh);
    }
}

/**
 * Portfolio data for Alex Lux's projects
 */
const ALEX_LUX_PROJECTS = [
    {
        name: 'alexflux.com',
        type: 'terminal',
        description: 'Personal portfolio website showcasing web development expertise. Built with modern web technologies, featuring responsive design and interactive elements.',
        color: 0x00ffff,
        category: 'Web Development',
        link: 'https://alexflux.com',
        position: new THREE.Vector3(10, 3, -10)
    },
    {
        name: 'Network Security Framework',
        type: 'crystal',
        description: 'Comprehensive cybersecurity implementation demonstrating network architecture, threat detection, and secure communication protocols.',
        color: 0xff0000,
        category: 'Cybersecurity',
        position: new THREE.Vector3(-15, 3, 5)
    },
    {
        name: 'Full-Stack Dashboard',
        type: 'terminal',
        description: 'Enterprise-grade admin dashboard with real-time data visualization, user management, and API integration.',
        color: 0x9966ff,
        category: 'Web Development',
        position: new THREE.Vector3(0, 3, -20)
    },
    {
        name: 'Cloud Infrastructure',
        type: 'crystal',
        description: 'AWS-based scalable infrastructure with automated deployment pipelines, load balancing, and disaster recovery.',
        color: 0xff9900,
        category: 'Cloud/DevOps',
        position: new THREE.Vector3(20, 3, 0)
    },
    {
        name: 'React Component Library',
        type: 'book',
        description: 'Reusable UI component library built with React, TypeScript, and Storybook. Optimized for performance and accessibility.',
        color: 0x61dafb,
        category: 'Web Development',
        position: new THREE.Vector3(-10, 3, -15)
    },
    {
        name: 'Authentication System',
        type: 'crystal',
        description: 'Secure authentication and authorization system with JWT, OAuth, and multi-factor authentication support.',
        color: 0x00ff00,
        category: 'Security',
        position: new THREE.Vector3(15, 3, 15)
    },
    {
        name: 'Database Architecture',
        type: 'book',
        description: 'Advanced database design with SQL optimization, indexing strategies, and data migration frameworks.',
        color: 0xffff00,
        category: 'Backend',
        position: new THREE.Vector3(-20, 3, -5)
    },
    {
        name: 'GitHub Portfolio',
        type: 'terminal',
        description: 'Collection of open-source projects demonstrating coding excellence across multiple languages and frameworks.',
        color: 0xffffff,
        category: 'Open Source',
        link: 'https://github.com/alexlux58',
        position: new THREE.Vector3(5, 3, 20)
    }
];

/**
 * Create all portfolio objects in the scene
 */
function createPortfolioObjects(scene) {
    const objects = [];

    ALEX_LUX_PROJECTS.forEach(projectData => {
        let obj;

        switch (projectData.type) {
            case 'terminal':
                obj = new TerminalObject(scene, projectData.position, projectData);
                break;
            case 'crystal':
                obj = new CrystalObject(scene, projectData.position, projectData);
                break;
            default:
                obj = new PortfolioObject(scene, projectData.position, projectData);
        }

        objects.push(obj);
    });

    return objects;
}
