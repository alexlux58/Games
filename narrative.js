/**
 * NARRATIVE MANAGER - Story progression and dialogue system
 * Manages narrative beats, project discoveries, and story text
 */

class NarrativeManager {
    constructor() {
        this.narrativeBox = document.getElementById('narrative-box');
        this.narrativeContent = document.getElementById('narrative-content');

        this.isShowingNarrative = false;
        this.narrativeQueue = [];

        this.setupEventListeners();
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && this.isShowingNarrative) {
                this.continueDialogue();
            }
        });
    }

    /**
     * Show intro narrative
     */
    showIntro() {
        const introStory = `
            <h2>⚔️ THE CODE WARRIOR'S QUEST ⚔️</h2>
            <p>Long ago, in the realm of digital creation, a warrior was born from the forge of innovation.</p>
            <p>You are <strong>Alex Lux</strong>, the Code Warrior - master of web development and guardian of network security.</p>
            <p>But the realm has been invaded by corrupted bugs, manifestations of chaos threatening to destroy everything you've built.</p>
            <p>Your quest: Traverse this mystical arena, defeat the bug hordes, and rediscover the legendary artifacts of your portfolio.</p>
            <p>Each artifact tells the story of a great project, a skill mastered, a battle won.</p>
            <p><strong>Are you ready to prove your worth?</strong></p>
        `;

        this.showNarrative('The Beginning', introStory);

        // Show tutorial hint after intro
        setTimeout(() => {
            if (gameEngine.uiManager) {
                gameEngine.uiManager.showHint('Use WASD to move and mouse to look around. Left-click to attack!');
            }
        }, 8000);
    }

    /**
     * Show narrative dialogue
     */
    showNarrative(title, content) {
        this.isShowingNarrative = true;
        gameEngine.gameState = 'paused';

        if (this.narrativeContent) {
            this.narrativeContent.innerHTML = `<h3>${title}</h3>${content}`;
        }

        if (this.narrativeBox) {
            this.narrativeBox.style.display = 'block';
            this.narrativeBox.classList.add('fade-in');
        }
    }

    /**
     * Continue/close dialogue
     */
    continueDialogue() {
        if (!this.isShowingNarrative) return;

        this.isShowingNarrative = false;
        gameEngine.gameState = 'playing';

        if (this.narrativeBox) {
            this.narrativeBox.classList.remove('fade-in');
            this.narrativeBox.style.display = 'none';
        }

        // Show next in queue if any
        if (this.narrativeQueue.length > 0) {
            const next = this.narrativeQueue.shift();
            setTimeout(() => {
                this.showNarrative(next.title, next.content);
            }, 500);
        }
    }

    /**
     * Show project discovery narrative
     */
    showProjectInfo(portfolioObject) {
        const project = portfolioObject.projectData;

        const content = `
            <div class="project-discovery">
                <div class="discovery-header">
                    <span class="discovery-icon">📜</span>
                    <h3>${project.name}</h3>
                </div>
                <p class="project-category"><strong>Category:</strong> ${project.category}</p>
                <p class="project-desc">${project.description}</p>
                ${project.link ? `<p class="project-link-hint">🔗 Visit this project in the Portfolio Menu (Tab)</p>` : ''}
                <p class="discovery-footer"><em>Knowledge gained. Power increased.</em></p>
            </div>
        `;

        this.showNarrative('🌟 ARTIFACT DISCOVERED 🌟', content);

        // Show achievement
        if (gameEngine.uiManager) {
            gameEngine.uiManager.showAchievement('Artifact Discovered!', project.name);
        }

        // Check milestone
        this.checkMilestones();
    }

    /**
     * Check for milestone achievements
     */
    checkMilestones() {
        if (!gameEngine.portfolioObjects) return;

        const discovered = gameEngine.portfolioObjects.filter(obj => obj.discovered).length;
        const total = gameEngine.portfolioObjects.length;

        // Half-way milestone
        if (discovered === Math.floor(total / 2)) {
            this.narrativeQueue.push({
                title: 'The Path Unfolds',
                content: `
                    <p>You've discovered half of the legendary artifacts!</p>
                    <p>The Code Warrior's power grows stronger with each revelation.</p>
                    <p>But beware - the bugs sense your progress and grow more aggressive...</p>
                `
            });
        }

        // All discovered
        if (discovered === total) {
            this.narrativeQueue.push({
                title: '⚔️ LEGEND COMPLETE ⚔️',
                content: `
                    <p>You have rediscovered all your legendary artifacts!</p>
                    <p>From <strong>alexflux.com</strong> to advanced network security frameworks,</p>
                    <p>From full-stack dashboards to cloud infrastructure mastery,</p>
                    <p>Your portfolio is complete - a testament to your skills and dedication.</p>
                    <p><strong>The Code Warrior's legend is eternal!</strong></p>
                    <p>Explore more at: <a href="https://alexflux.com" target="_blank">alexflux.com</a></p>
                    <p>View all projects: <a href="https://github.com/alexlux58" target="_blank">GitHub</a></p>
                `
            });
        }
    }

    /**
     * Show boss introduction
     */
    showBossIntro(bossName) {
        const content = `
            <p>The ground trembles...</p>
            <p>A dark presence emerges from the void!</p>
            <h2 style="color: #ff0000; text-shadow: 0 0 10px #ff0000;">💀 ${bossName} 💀</h2>
            <p>This creature represents the ultimate challenge - the culmination of every bug, every error, every network threat you've ever faced.</p>
            <p><strong>Defeat it to prove your mastery!</strong></p>
        `;

        this.showNarrative('⚠️ BOSS APPROACHING ⚠️', content);
    }

    /**
     * Show contextual hint
     */
    showHint(hintType) {
        const hints = {
            firstEnemy: "There's a bug approaching! Use Left-Click for light attacks, Right-Click for heavy attacks. Chain them for combos!",
            firstObject: "You've found a portfolio artifact! Press [E] to interact and discover the story behind this project.",
            lowHealth: "Your health is low! Defeat enemies to restore vitality. A true warrior never gives up!",
            combo: "Excellent combo! Keep attacking to increase your damage multiplier. Don't let the chain break!"
        };

        if (hints[hintType] && gameEngine.uiManager) {
            gameEngine.uiManager.showHint(hints[hintType]);
        }
    }

    /**
     * Show environmental lore
     */
    showEnvironmentLore(location) {
        const lore = {
            pillars: "Ancient pillars, each representing a core technology mastered: React, Node.js, AWS, PostgreSQL...",
            floatingIsland: "Islands suspended by pure code energy - where impossible ideas become reality.",
            portal: "A gateway to other dimensions... perhaps to alexflux.com itself?",
            runes: "Sacred runes of programming languages: JavaScript, Python, TypeScript, SQL..."
        };

        if (lore[location]) {
            const content = `<p class="lore-text">${lore[location]}</p>`;
            this.showNarrative('📖 Ancient Knowledge', content);
        }
    }
}
