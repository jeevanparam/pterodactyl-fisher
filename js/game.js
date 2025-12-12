// Pterodactyl Fisher - Main Game Engine

import { Pterodactyl } from './pterodactyl.js';
import { Background } from './background.js';
import { FishManager } from './fish.js';
import { audioManager } from './audio.js';
import { UIManager } from './ui.js';

class Game {
    constructor() {
        // Canvas setup
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');

        // Resize canvas
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        // Game state
        this.state = 'menu'; // menu, playing, paused, roundComplete
        this.mode = null; // zen, adventure
        this.score = 0;
        this.round = 1;
        this.tummyProgress = 0;
        this.tummyTarget = 50; // Points needed to fill tummy

        // Game objects
        this.background = new Background(this.canvas);
        this.pterodactyl = new Pterodactyl(this.canvas);
        this.fishManager = new FishManager(this.canvas, this.background.getWaterLevel());

        // Audio
        this.audioManager = audioManager;

        // UI Manager
        this.ui = new UIManager(this);

        // Input state
        this.isDiving = false;
        this.wasInWater = false;

        // Bind input events
        this.bindInputEvents();

        // Check for saved API key
        if (this.audioManager.hasApiKey()) {
            this.ui.updateAudioButton(true);
        }

        // Start render loop (always runs for menu background)
        this.lastTime = 0;
        this.animate = this.animate.bind(this);
        requestAnimationFrame(this.animate);
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;

        // Update game objects with new size
        if (this.background) {
            this.background.resize(this.canvas);
        }
        if (this.pterodactyl) {
            this.pterodactyl.resize(this.canvas);
        }
        if (this.fishManager) {
            this.fishManager.resize(this.canvas, this.background.getWaterLevel());
        }
    }

    bindInputEvents() {
        // Keyboard
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && this.state === 'playing') {
                e.preventDefault();
                this.onInputStart();
            }
            if (e.code === 'Escape' && this.state === 'playing') {
                this.togglePause();
            }
        });

        document.addEventListener('keyup', (e) => {
            if (e.code === 'Space') {
                this.onInputEnd();
            }
        });

        // Mouse (for desktop without keyboard)
        this.canvas.addEventListener('mousedown', (e) => {
            if (this.state === 'playing') {
                this.onInputStart();
            }
        });

        this.canvas.addEventListener('mouseup', () => {
            this.onInputEnd();
        });

        // Touch handled by UI manager (touch-zone element)
    }

    onInputStart() {
        if (this.state !== 'playing') return;

        this.isDiving = true;
        this.pterodactyl.startDive();

        // Play wing flap sound
        this.audioManager.onDive();

        // Resume audio context on first interaction
        this.audioManager.resumeContext();
    }

    onInputEnd() {
        this.isDiving = false;
        this.pterodactyl.stopDive();
    }

    startGame(mode) {
        this.mode = mode;
        this.state = 'playing';
        this.score = 0;
        this.round = 1;
        this.tummyProgress = 0;

        // Reset game objects
        this.pterodactyl.reset();
        this.fishManager.reset();

        // Setup UI for mode
        this.ui.setupForMode(mode);
        this.ui.showGame();

        // Start ambient sounds
        if (this.audioManager.isEnabled()) {
            this.audioManager.startAmbientSounds();
        }
    }

    togglePause() {
        if (this.state === 'playing') {
            this.state = 'paused';
            this.ui.showPauseMenu();
            this.audioManager.stopAmbientSounds();
        } else if (this.state === 'paused') {
            this.state = 'playing';
            this.ui.hidePauseMenu();
            if (this.audioManager.isEnabled()) {
                this.audioManager.startAmbientSounds();
            }
        }
    }

    quitToMenu() {
        this.state = 'menu';
        this.ui.showMenu();
        this.audioManager.stopAmbientSounds();
    }

    nextRound() {
        this.round++;
        this.tummyProgress = 0;
        this.tummyTarget += 20; // Increase target each round

        // Increase difficulty
        this.fishManager.setDifficulty(this.round);

        this.state = 'playing';
        this.ui.showGame();
        this.ui.updateTummyMeter(0);

        if (this.audioManager.isEnabled()) {
            this.audioManager.startAmbientSounds();
        }
    }

    update(deltaTime) {
        if (this.state !== 'playing') return;

        // Update background
        this.background.update();

        // Update pterodactyl
        this.pterodactyl.update(this.background.getWaterLevel());

        // Check for water entry/exit
        const isInWater = this.pterodactyl.isInWater;
        if (isInWater && !this.wasInWater) {
            // Just entered water - splash!
            this.audioManager.onSplash();
            this.ui.createSplashParticles(
                this.pterodactyl.x + this.pterodactyl.width * 0.5,
                this.background.getWaterLevel()
            );
        }
        this.wasInWater = isInWater;

        // Update fish
        this.fishManager.update();

        // Check collisions
        const collision = this.fishManager.checkCollision(this.pterodactyl);
        if (collision.caught) {
            this.onFishCaught(collision);
        }
    }

    onFishCaught(collision) {
        // Update score
        this.score += collision.points;
        this.ui.updateScore(this.score);

        // Play sound
        this.audioManager.onCatch(collision.type);

        // Create particles
        this.ui.createCatchParticles(collision.x, collision.y);

        // Adventure mode: update tummy meter
        if (this.mode === 'adventure') {
            this.tummyProgress += collision.points;
            const percent = (this.tummyProgress / this.tummyTarget) * 100;
            this.ui.updateTummyMeter(percent);

            // Check for round complete
            if (this.tummyProgress >= this.tummyTarget) {
                this.onRoundComplete();
            }
        }
    }

    onRoundComplete() {
        this.state = 'roundComplete';
        this.audioManager.onRoundComplete();
        this.audioManager.stopAmbientSounds();

        // Count total fish caught this round
        const fishCount = Math.floor(this.tummyProgress / 10); // Approximate
        this.ui.showRoundComplete(fishCount);
    }

    draw() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Always draw background (even in menu for nice effect)
        this.background.draw();

        if (this.state === 'playing' || this.state === 'paused' || this.state === 'roundComplete') {
            // Draw fish
            this.fishManager.draw(this.ctx);

            // Draw pterodactyl shadow on water
            this.drawPterodactylShadow();

            // Draw pterodactyl
            this.pterodactyl.draw();
        }
    }

    drawPterodactylShadow() {
        const ptero = this.pterodactyl;
        const waterLevel = this.background.getWaterLevel();

        // Only show shadow when above water and close to it
        if (ptero.y < waterLevel && ptero.y > waterLevel - 150) {
            const shadowY = waterLevel + 10;
            const distanceToWater = waterLevel - ptero.y;
            const shadowOpacity = Math.max(0, 1 - distanceToWater / 150) * 0.3;
            const shadowScale = 1 - distanceToWater / 300;

            this.ctx.save();
            this.ctx.globalAlpha = shadowOpacity;
            this.ctx.fillStyle = '#000033';

            // Distorted ellipse shadow
            this.ctx.beginPath();
            this.ctx.ellipse(
                ptero.x + ptero.width * 0.5,
                shadowY + Math.sin(this.background.waveTime) * 3,
                ptero.width * 0.4 * shadowScale,
                ptero.height * 0.15 * shadowScale,
                0,
                0,
                Math.PI * 2
            );
            this.ctx.fill();
            this.ctx.restore();
        }
    }

    animate(currentTime) {
        // Calculate delta time
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        // Update game logic
        this.update(deltaTime);

        // Draw everything
        this.draw();

        // Continue animation loop
        requestAnimationFrame(this.animate);
    }
}

// Start the game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.game = new Game();
});
