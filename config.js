/**
 * GAME CONFIGURATION
 * Centralized configuration for easy gameplay balancing and optimization
 */

const CONFIG = {
    // Debug settings
    DEBUG: {
        ENABLED: false, // Set to true to enable console logging
        SHOW_FPS: false,
        SHOW_WIREFRAMES: false
    },

    // Player configuration
    PLAYER: {
        MAX_HEALTH: 100,
        MOVE_SPEED: 8,
        SPRINT_MULTIPLIER: 1.5,
        LIGHT_ATTACK_DAMAGE: 15,
        HEAVY_ATTACK_DAMAGE: 30,
        LIGHT_ATTACK_COOLDOWN: 0.4,
        HEAVY_ATTACK_COOLDOWN: 0.8,
        ATTACK_RANGE: 3
    },

    // Enemy configuration
    ENEMIES: {
        BUG: {
            MAX_HEALTH: 30,
            DAMAGE: 10,
            MOVE_SPEED: 4,
            SIZE: 1,
            COLOR: 0xff0000,
            DETECTION_RANGE: 15,
            ATTACK_RANGE: 2,
            ATTACK_COOLDOWN: 2.0
        },
        SPIDER: {
            MAX_HEALTH: 50,
            DAMAGE: 15,
            MOVE_SPEED: 6,
            SIZE: 1.5,
            COLOR: 0x880088,
            DETECTION_RANGE: 18,
            ATTACK_RANGE: 2.5,
            ATTACK_COOLDOWN: 1.8
        },
        BOSS: {
            MAX_HEALTH: 200,
            DAMAGE: 25,
            MOVE_SPEED: 3,
            SIZE: 3,
            COLOR: 0x8800ff,
            DETECTION_RANGE: 25,
            ATTACK_RANGE: 4,
            ATTACK_COOLDOWN: 2.0,
            SPECIAL_ATTACK_COOLDOWN: 8.0
        }
    },

    // Combat system
    COMBAT: {
        COMBO_TIMEOUT: 2.0, // Seconds before combo resets
        MAX_COMBO_MULTIPLIER: 3.0,
        COMBO_INCREMENT: 0.1,
        CAMERA_SHAKE_INTENSITY: 0.3,
        CAMERA_SHAKE_DURATION: 0.2
    },

    // Performance optimization
    PERFORMANCE: {
        MAX_PARTICLES: 50, // Limit particles for better FPS
        PARTICLE_LIFETIME: 1.0,
        SHADOW_MAP_SIZE: 1024, // Lower = better performance
        MAX_ENEMIES: 8,
        ENEMY_SPAWN_INTERVAL: 15, // Seconds
        MAX_DAMAGE_NUMBERS: 20
    },

    // Camera settings
    CAMERA: {
        FOV: 75,
        NEAR: 0.1,
        FAR: 1000,
        DISTANCE: 12,
        HEIGHT: 6,
        SHOULDER_OFFSET: 2,
        MIN_PITCH: -Math.PI / 3,
        MAX_PITCH: Math.PI / 6,
        SMOOTH_FACTOR: 0.1,
        ROTATION_SPEED: 0.003
    },

    // Environment
    ENVIRONMENT: {
        ARENA_RADIUS: 50,
        FOG_NEAR: 50,
        FOG_FAR: 200,
        BOUNDARY_RADIUS: 55,
        LIGHTNING_MIN_INTERVAL: 10,
        LIGHTNING_MAX_INTERVAL: 20
    },

    // Loading
    LOADING: {
        SIMULATED_DURATION: 10, // Seconds (set to 0 to skip)
        UPDATE_INTERVAL: 100 // ms
    },

    // Portfolio
    PORTFOLIO: {
        TOTAL_PROJECTS: 8,
        BOSS_SPAWN_THRESHOLD: 0.5 // Spawn boss after 50% projects discovered
    }
};

// Make config immutable in production
if (!CONFIG.DEBUG.ENABLED) {
    Object.freeze(CONFIG);
}

// Logging utility
const Logger = {
    log: (...args) => {
        if (CONFIG.DEBUG.ENABLED) {
            console.log(...args);
        }
    },
    warn: (...args) => {
        if (CONFIG.DEBUG.ENABLED) {
            console.warn(...args);
        }
    },
    error: (...args) => {
        // Always log errors
        console.error(...args);
    }
};
