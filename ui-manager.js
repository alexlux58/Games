/**
 * UI MANAGER - Manages all UI elements
 * Health bars, combo counter, portfolio menu, and narrative displays
 */

class UIManager {
    constructor() {
        // UI elements
        this.healthFill = document.getElementById('health-fill');
        this.healthText = document.getElementById('health-text');
        this.comboContainer = document.getElementById('combo-container');
        this.comboNumber = document.getElementById('combo-number');
        this.expText = document.getElementById('exp-text');
        this.interactionPrompt = document.getElementById('interaction-prompt');
        this.portfolioMenu = document.getElementById('portfolio-menu');
        this.discoveredProjects = document.getElementById('discovered-projects');
        this.restartButton = document.getElementById('restart-button');

        // State
        this.currentCombo = 0;
        this.comboHideTimer = null;

        this.setupEventListeners();
    }

    /**
     * Setup UI event listeners
     */
    setupEventListeners() {
        if (this.restartButton) {
            this.restartButton.addEventListener('click', () => {
                location.reload();
            });
        }
    }

    /**
     * Update health display
     */
    updateHealth(current, max) {
        const percentage = (current / max) * 100;

        if (this.healthFill) {
            this.healthFill.style.width = percentage + '%';

            // Change color based on health
            if (percentage > 60) {
                this.healthFill.style.background = 'linear-gradient(90deg, #00ff00, #00aa00)';
            } else if (percentage > 30) {
                this.healthFill.style.background = 'linear-gradient(90deg, #ffaa00, #ff6600)';
            } else {
                this.healthFill.style.background = 'linear-gradient(90deg, #ff0000, #aa0000)';
            }
        }

        if (this.healthText) {
            this.healthText.textContent = `${Math.ceil(current)} / ${max}`;
        }
    }

    /**
     * Update combo display
     */
    updateCombo(comboCount) {
        this.currentCombo = comboCount;

        if (this.comboContainer) {
            this.comboContainer.style.display = 'block';
        }

        if (this.comboNumber) {
            this.comboNumber.textContent = comboCount;

            // Scale animation
            this.comboNumber.style.transform = 'scale(1.5)';
            setTimeout(() => {
                if (this.comboNumber) {
                    this.comboNumber.style.transform = 'scale(1)';
                }
            }, 100);

            // Change color based on combo
            if (comboCount < 5) {
                this.comboNumber.style.color = '#ffffff';
            } else if (comboCount < 10) {
                this.comboNumber.style.color = '#ffaa00';
            } else {
                this.comboNumber.style.color = '#ff0000';
            }
        }

        // Clear previous timer
        if (this.comboHideTimer) {
            clearTimeout(this.comboHideTimer);
        }
    }

    /**
     * Hide combo display
     */
    hideCombo() {
        if (this.comboContainer) {
            this.comboContainer.style.opacity = '0';

            setTimeout(() => {
                if (this.comboContainer) {
                    this.comboContainer.style.display = 'none';
                    this.comboContainer.style.opacity = '1';
                }
            }, 300);
        }
    }

    /**
     * Update project count
     */
    updateProjectCount() {
        if (!gameEngine.portfolioObjects) return;

        const discovered = gameEngine.portfolioObjects.filter(obj => obj.discovered).length;
        const total = gameEngine.portfolioObjects.length;

        if (this.expText) {
            this.expText.textContent = `${discovered} / ${total}`;
        }
    }

    /**
     * Update portfolio menu with discovered projects
     */
    updatePortfolioMenu() {
        if (!this.discoveredProjects || !gameEngine.portfolioObjects) return;

        this.discoveredProjects.innerHTML = '';

        const discovered = gameEngine.portfolioObjects.filter(obj => obj.discovered);

        if (discovered.length === 0) {
            this.discoveredProjects.innerHTML = '<p class="no-projects">No projects discovered yet. Explore the realm!</p>';
            return;
        }

        discovered.forEach(obj => {
            const projectData = obj.projectData;

            const projectDiv = document.createElement('div');
            projectDiv.className = 'portfolio-project';

            const colorStyle = `style="border-left: 4px solid #${projectData.color.toString(16).padStart(6, '0')}"`;

            projectDiv.innerHTML = `
                <div class="project-header" ${colorStyle}>
                    <h4>${projectData.name}</h4>
                    <span class="project-category">${projectData.category}</span>
                </div>
                <p class="project-description">${projectData.description}</p>
                ${projectData.link ? `<a href="${projectData.link}" target="_blank" class="project-link">Visit Project →</a>` : ''}
            `;

            this.discoveredProjects.appendChild(projectDiv);
        });
    }

    /**
     * Show achievement notification
     */
    showAchievement(title, description) {
        const achievement = document.createElement('div');
        achievement.className = 'achievement-popup';
        achievement.innerHTML = `
            <div class="achievement-content">
                <div class="achievement-icon">⭐</div>
                <div class="achievement-text">
                    <h3>${title}</h3>
                    <p>${description}</p>
                </div>
            </div>
        `;

        document.body.appendChild(achievement);

        // Animate in
        setTimeout(() => {
            achievement.classList.add('show');
        }, 100);

        // Remove after 5 seconds
        setTimeout(() => {
            achievement.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(achievement);
            }, 300);
        }, 5000);
    }

    /**
     * Show damage indicator on screen edge
     */
    showDamageIndicator(direction) {
        const indicator = document.createElement('div');
        indicator.className = 'damage-indicator';

        // Position based on direction
        const angle = Math.atan2(direction.z, direction.x);
        const rotation = angle * (180 / Math.PI);

        indicator.style.transform = `rotate(${rotation}deg)`;

        document.getElementById('game-ui').appendChild(indicator);

        // Remove after animation
        setTimeout(() => {
            if (indicator.parentNode) {
                indicator.parentNode.removeChild(indicator);
            }
        }, 500);
    }

    /**
     * Show tutorial hint
     */
    showHint(text, duration = 5000) {
        const hint = document.createElement('div');
        hint.className = 'tutorial-hint';
        hint.textContent = text;

        document.body.appendChild(hint);

        setTimeout(() => {
            hint.classList.add('show');
        }, 100);

        setTimeout(() => {
            hint.classList.remove('show');
            setTimeout(() => {
                if (hint.parentNode) {
                    document.body.removeChild(hint);
                }
            }, 300);
        }, duration);
    }
}
