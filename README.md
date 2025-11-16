# ⚔️ Portfolio Quest: The Code Warrior

An epic, God of War-inspired 3D action-adventure game built entirely with Three.js. Experience the journey of **Alex Lux**, the Code Warrior, as you battle through hordes of bug monsters and discover legendary portfolio artifacts in a mystical fantasy realm.

![Portfolio Quest Banner](https://img.shields.io/badge/Three.js-Game-00ffff?style=for-the-badge&logo=three.js) ![Deployable](https://img.shields.io/badge/Static-Deployable-9966ff?style=for-the-badge) ![Portfolio](https://img.shields.io/badge/Interactive-Portfolio-ffaa00?style=for-the-badge)

## 🎮 About The Game

**Portfolio Quest** seamlessly blends portfolio presentation with immersive gameplay. As you explore the arena, combat enemies, and discover artifacts, you'll uncover the story of Alex Lux's professional journey in web development and cybersecurity.

### Key Features

- **🎬 Cinematic Third-Person Camera**: God of War-style over-the-shoulder perspective with smooth camera controls
- **⚔️ Dynamic Combat System**: Light and heavy attacks with combo chains, damage multipliers, and visual feedback
- **🌍 Epic Fantasy Environment**: Mystical arena with floating islands, ancient pillars, glowing runes, and atmospheric effects
- **📜 Interactive Portfolio**: 8 unique artifacts representing real projects and skills, each with detailed descriptions
- **👹 Enemy AI**: Smart bug monsters with chase, attack, and patrol behaviors
- **👑 Boss Battles**: Epic boss fight against "The Network Devourer" with special attacks
- **📖 Rich Narrative**: Story-driven exploration with dialogue boxes and achievement notifications
- **💎 Full Portfolio Integration**: Direct links to [alexflux.com](https://alexflux.com) and [GitHub repositories](https://github.com/alexlux58)

## 🚀 Quick Start

### Option 1: Open Locally

1. **Clone or download** this repository
2. **Open** `index.html` in a modern web browser
3. **Play!** No build process or dependencies required

```bash
# Navigate to the game directory
cd Games

# Open with default browser (macOS)
open index.html

# Or use Python's simple server
python3 -m http.server 8000
# Then visit http://localhost:8000
```

### Option 2: Deploy to Static Hosting

The game is a **pure static website** with no server requirements. Deploy to any static hosting service:

#### Deploy to AWS S3

```bash
# Create S3 bucket
aws s3 mb s3://portfolio-quest

# Configure bucket for static website hosting
aws s3 website s3://portfolio-quest --index-document index.html

# Upload files
aws s3 sync . s3://portfolio-quest --acl public-read

# Your game is now live at:
# http://portfolio-quest.s3-website-us-east-1.amazonaws.com
```

#### Deploy to Hostinger

1. **Upload files** via FTP/File Manager to your public_html directory
2. **Ensure** all files maintain their structure
3. **Access** via your domain (e.g., https://yourdomain.com/portfolio-quest)

#### Deploy to Netlify (Easiest)

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
cd Games
netlify deploy --prod

# Or drag-and-drop the folder at https://app.netlify.com/drop
```

#### Deploy to GitHub Pages

```bash
# Push to GitHub repository
git init
git add .
git commit -m "Initial commit - Portfolio Quest"
git remote add origin https://github.com/yourusername/portfolio-quest.git
git push -u origin main

# Enable GitHub Pages in repository settings
# Settings → Pages → Source: main branch
```

## 🎯 How to Play

### Controls

| Input | Action |
|-------|--------|
| **W, A, S, D** | Move character |
| **Mouse** | Look around / Rotate camera |
| **Left Mouse Button** | Light attack (quick, lower damage) |
| **Right Mouse Button** | Heavy attack (slow, high damage) |
| **E** | Interact with portfolio artifacts |
| **Tab** | Open/close portfolio menu |
| **Space** | Continue dialogue |
| **Shift** | Sprint |

### Gameplay Tips

1. **Explore the Arena**: Portfolio artifacts are scattered throughout the mystical realm
2. **Combat Enemies**: Defeat bug monsters to protect the realm and gain experience
3. **Build Combos**: Chain attacks together for damage multipliers (up to 3x)
4. **Discover Artifacts**: Interact with glowing objects to unlock portfolio items
5. **Face the Boss**: After discovering half the artifacts, "The Network Devourer" appears
6. **Complete Your Quest**: Discover all 8 artifacts to complete your journey

## 📁 Project Structure

```
Games/
├── index.html              # Main HTML file with UI structure
├── styles.css              # God of War-inspired styling
├── game-engine.js          # Core game loop and scene management
├── player.js               # Player character with combat mechanics
├── camera-controller.js    # Cinematic third-person camera
├── combat.js               # Combo system, damage, particles
├── enemies.js              # AI enemies and boss
├── portfolio-objects.js    # Interactive artifacts (8 projects)
├── environment.js          # Arena, pillars, floating islands
├── ui-manager.js           # Health bars, combo counter, menus
├── narrative.js            # Story system and dialogue
└── main.js                 # Initialization and game setup
```

## 🎨 Portfolio Artifacts

The game features **8 interactive artifacts** representing Alex Lux's portfolio:

1. **📺 alexflux.com** - Personal portfolio website (Terminal)
2. **🔐 Network Security Framework** - Cybersecurity implementation (Crystal)
3. **💻 Full-Stack Dashboard** - Enterprise admin dashboard (Terminal)
4. **☁️ Cloud Infrastructure** - AWS-based scalable architecture (Crystal)
5. **⚛️ React Component Library** - Reusable UI components (Book)
6. **🔒 Authentication System** - Secure auth with JWT/OAuth (Crystal)
7. **🗄️ Database Architecture** - Advanced SQL optimization (Book)
8. **🌐 GitHub Portfolio** - Open-source project collection (Terminal)

Each artifact displays:
- Project name and category
- Detailed description
- Technologies used
- Links to live demos or repositories

## 🛠️ Technical Implementation

### Architecture Highlights

**Modular Design**: Each system (player, enemies, combat, environment) is separated into its own module for maintainability and clarity.

**Pure Three.js**: No external dependencies beyond Three.js. All game logic, physics, and rendering use vanilla JavaScript and Three.js primitives.

**Performance Optimized**:
- Object pooling for particles and damage numbers
- Efficient raycasting for interactions
- Optimized shadow rendering
- Geometry instancing where applicable

**Portfolio Integration**:
```javascript
// Each portfolio object contains real project data
const ALEX_LUX_PROJECTS = [
    {
        name: 'alexflux.com',
        description: 'Personal portfolio website...',
        link: 'https://alexflux.com',
        category: 'Web Development'
    },
    // ... more projects
];
```

### Key Systems

#### Combat System ([combat.js](combat.js:1))
- Combo tracking with 2-second timeout
- Damage multipliers up to 3x
- Floating damage numbers with physics
- Particle effects for hits and explosions
- Camera shake for impact feedback

#### Enemy AI ([enemies.js](enemies.js:1))
- State machine: idle → chase → attack
- Detection radius and attack range
- Boss with multi-phase battle and special attacks
- Health bars that follow camera orientation

#### Camera Controller ([camera-controller.js](camera-controller.js:1))
- Over-the-shoulder third-person view
- Smooth lerp-based following
- Pitch/yaw rotation with constraints
- Zoom effects for dramatic moments
- Shake effects for impacts

#### Environment ([environment.js](environment.js:1))
- Procedural arena with ancient aesthetic
- Floating islands with animated bobbing
- Glowing runes and mystical particles
- Dynamic lighting effects
- Atmospheric fog and effects

## 🎮 Developer Commands

Open browser console and use these helper commands:

```javascript
// Heal player
devHelpers.heal()

// Discover all portfolio projects instantly
devHelpers.discoverAll()

// Remove all enemies from arena
devHelpers.clearEnemies()

// Spawn the boss enemy
devHelpers.spawnBoss()

// Activate god mode (infinite health)
devHelpers.godMode()
```

## 🌐 Deployment Checklist

Before deploying to production:

- [ ] Test on multiple browsers (Chrome, Firefox, Safari, Edge)
- [ ] Verify all portfolio links work correctly
- [ ] Check mobile responsiveness
- [ ] Test with different screen sizes
- [ ] Ensure Three.js CDN is accessible
- [ ] Validate all assets load correctly
- [ ] Test gameplay on different devices
- [ ] Add analytics if desired (Google Analytics, etc.)

### Performance Considerations

**Minimum Requirements**:
- Modern browser with WebGL support
- 2GB RAM
- Integrated graphics or better

**Recommended**:
- Chrome/Firefox latest version
- 4GB+ RAM
- Dedicated GPU for smoother particles and shadows

### Browser Compatibility

| Browser | Version | Support |
|---------|---------|---------|
| Chrome | 90+ | ✅ Full |
| Firefox | 88+ | ✅ Full |
| Safari | 14+ | ✅ Full |
| Edge | 90+ | ✅ Full |
| Mobile | iOS 14+, Android 10+ | ⚠️ Limited (touch controls not implemented) |

## 🔧 Customization Guide

### Changing Portfolio Projects

Edit [portfolio-objects.js](portfolio-objects.js:1):

```javascript
const ALEX_LUX_PROJECTS = [
    {
        name: 'Your Project Name',
        type: 'terminal', // or 'crystal', 'book'
        description: 'Your project description...',
        color: 0x00ffff, // Hex color
        category: 'Web Development',
        link: 'https://your-link.com', // Optional
        position: new THREE.Vector3(10, 3, -10) // 3D position
    },
    // Add more projects...
];
```

### Adjusting Difficulty

Edit [player.js](player.js:1) and [enemies.js](enemies.js:1):

```javascript
// Player stats (player.js)
this.maxHealth = 150; // Increase for easier game
this.lightAttackDamage = 20; // Higher damage
this.attackCooldownTime = 0.3; // Faster attacks

// Enemy stats (enemies.js)
this.maxHealth = 20; // Lower enemy health
this.damage = 5; // Less enemy damage
```

### Styling Changes

Edit [styles.css](styles.css:1) to match your brand:

```css
/* Change primary color theme */
:root {
    --primary-color: #00ffff; /* Your brand color */
    --secondary-color: #9966ff;
    --accent-color: #ffaa00;
}
```

## 📊 Analytics Integration

Add Google Analytics or similar:

```html
<!-- In index.html <head> -->
<script async src="https://www.googletagmanager.com/gtag/js?id=YOUR-ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'YOUR-TRACKING-ID');
</script>
```

## 🐛 Troubleshooting

**Game doesn't load**:
- Check browser console for errors
- Ensure Three.js CDN is accessible
- Try clearing browser cache
- Verify JavaScript is enabled

**Performance issues**:
- Reduce shadow quality in [game-engine.js](game-engine.js:1)
- Lower particle counts in [combat.js](combat.js:1)
- Disable ambient particles in [environment.js](environment.js:1)

**Controls not working**:
- Click on the game to capture pointer lock
- Check that you're not in a dialogue or menu
- Verify keyboard/mouse permissions in browser

## 📝 License

This project is created for **Alex Lux's portfolio**. Feel free to use this code as inspiration for your own portfolio projects, but please:

- Give credit where appropriate
- Replace portfolio content with your own
- Modify branding and styling to match your identity

## 🙏 Credits

**Developed by**: AI Assistant (Claude) for Alex Lux
**Powered by**: [Three.js](https://threejs.org/)
**Inspired by**: God of War (Santa Monica Studio)
**Portfolio**: [alexflux.com](https://alexflux.com)
**GitHub**: [github.com/alexlux58](https://github.com/alexlux58)

## 🚀 Future Enhancements

Potential additions for v2.0:
- [ ] Sound effects and background music
- [ ] More enemy types and boss variants
- [ ] Save/load game progress
- [ ] Achievements system
- [ ] Multiplayer leaderboard
- [ ] Mobile touch controls
- [ ] VR support
- [ ] Procedurally generated levels
- [ ] Character customization
- [ ] More portfolio artifact types

## 📞 Contact

**Alex Lux**
Portfolio: [alexflux.com](https://alexflux.com)
GitHub: [@alexlux58](https://github.com/alexlux58)
Repositories: [View All Projects](https://github.com/alexlux58?tab=repositories)

---

**⚔️ May your code be bug-free and your deployments smooth! ⚔️**
