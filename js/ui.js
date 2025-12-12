// UI Manager - Menus, HUD, and Screen Management

export class UIManager {
    constructor(game) {
        this.game = game;

        // Cache DOM elements
        this.elements = {
            menu: document.getElementById('menu'),
            hud: document.getElementById('hud'),
            pauseMenu: document.getElementById('pause-menu'),
            roundComplete: document.getElementById('round-complete'),
            loadingScreen: document.getElementById('loading-screen'),
            apiKeyModal: document.getElementById('api-key-modal'),
            touchZone: document.getElementById('touch-zone'),

            // HUD elements
            scoreValue: document.getElementById('score-value'),
            tummyMeter: document.getElementById('tummy-meter'),
            tummyFill: document.getElementById('tummy-fill'),
            roundFishCount: document.getElementById('round-fish-count'),

            // Buttons
            zenModeBtn: document.getElementById('zen-mode-btn'),
            adventureModeBtn: document.getElementById('adventure-mode-btn'),
            setupAudioBtn: document.getElementById('setup-audio-btn'),
            pauseBtn: document.getElementById('pause-btn'),
            resumeBtn: document.getElementById('resume-btn'),
            quitBtn: document.getElementById('quit-btn'),
            nextRoundBtn: document.getElementById('next-round-btn'),
            roundMenuBtn: document.getElementById('round-menu-btn'),

            // API key modal
            apiKeyInput: document.getElementById('api-key-input'),
            saveApiKeyBtn: document.getElementById('save-api-key-btn'),
            skipAudioBtn: document.getElementById('skip-audio-btn')
        };

        this.bindEvents();
    }

    bindEvents() {
        // Menu buttons
        this.elements.zenModeBtn.addEventListener('click', () => {
            this.game.startGame('zen');
        });

        this.elements.adventureModeBtn.addEventListener('click', () => {
            this.game.startGame('adventure');
        });

        this.elements.setupAudioBtn.addEventListener('click', () => {
            this.showApiKeyModal();
        });

        // Pause button
        this.elements.pauseBtn.addEventListener('click', () => {
            this.game.togglePause();
        });

        // Pause menu buttons
        this.elements.resumeBtn.addEventListener('click', () => {
            this.game.togglePause();
        });

        this.elements.quitBtn.addEventListener('click', () => {
            this.game.quitToMenu();
        });

        // Round complete buttons
        this.elements.nextRoundBtn.addEventListener('click', () => {
            this.game.nextRound();
        });

        this.elements.roundMenuBtn.addEventListener('click', () => {
            this.game.quitToMenu();
        });

        // API key modal
        this.elements.saveApiKeyBtn.addEventListener('click', () => {
            this.saveApiKey();
        });

        this.elements.skipAudioBtn.addEventListener('click', () => {
            this.hideApiKeyModal();
        });

        // Enter key in API input
        this.elements.apiKeyInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.saveApiKey();
            }
        });

        // Touch zone for mobile
        this.elements.touchZone.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.game.onInputStart();
        });

        this.elements.touchZone.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.game.onInputEnd();
        });

        // Prevent double-tap zoom on mobile
        document.addEventListener('touchstart', (e) => {
            if (e.touches.length > 1) {
                e.preventDefault();
            }
        }, { passive: false });

        let lastTouchEnd = 0;
        document.addEventListener('touchend', (e) => {
            const now = Date.now();
            if (now - lastTouchEnd <= 300) {
                e.preventDefault();
            }
            lastTouchEnd = now;
        }, false);
    }

    // Screen management
    showScreen(screenName) {
        // Hide all screens
        this.elements.menu.classList.add('hidden');
        this.elements.pauseMenu.classList.add('hidden');
        this.elements.roundComplete.classList.add('hidden');
        this.elements.loadingScreen.classList.add('hidden');

        // Show requested screen
        switch (screenName) {
            case 'menu':
                this.elements.menu.classList.remove('hidden');
                this.elements.hud.classList.add('hidden');
                this.elements.touchZone.classList.add('hidden');
                break;
            case 'game':
                this.elements.hud.classList.remove('hidden');
                this.elements.touchZone.classList.remove('hidden');
                break;
            case 'pause':
                this.elements.pauseMenu.classList.remove('hidden');
                break;
            case 'roundComplete':
                this.elements.roundComplete.classList.remove('hidden');
                break;
            case 'loading':
                this.elements.loadingScreen.classList.remove('hidden');
                break;
        }
    }

    showMenu() {
        this.showScreen('menu');
    }

    showGame() {
        this.showScreen('game');
    }

    showPauseMenu() {
        this.showScreen('pause');
    }

    hidePauseMenu() {
        this.elements.pauseMenu.classList.add('hidden');
    }

    showRoundComplete(fishCount) {
        this.elements.roundFishCount.textContent = fishCount;
        this.showScreen('roundComplete');
    }

    showLoading() {
        this.showScreen('loading');
    }

    hideLoading() {
        this.elements.loadingScreen.classList.add('hidden');
    }

    // API Key Modal
    showApiKeyModal() {
        this.elements.apiKeyModal.classList.remove('hidden');
        this.elements.apiKeyInput.focus();
    }

    hideApiKeyModal() {
        this.elements.apiKeyModal.classList.add('hidden');
        this.elements.apiKeyInput.value = '';
    }

    async saveApiKey() {
        const apiKey = this.elements.apiKeyInput.value.trim();
        if (!apiKey) return;

        this.game.audioManager.setApiKey(apiKey);
        this.hideApiKeyModal();

        // Try to initialize audio
        this.showLoading();
        const success = await this.game.audioManager.initialize();
        this.hideLoading();

        if (success) {
            this.updateAudioButton(true);
        } else {
            alert('Failed to initialize audio. Please check your API key.');
        }
    }

    updateAudioButton(enabled) {
        if (enabled) {
            this.elements.setupAudioBtn.textContent = '🔊 Sound On';
            this.elements.setupAudioBtn.style.background = 'linear-gradient(180deg, #4CAF50 0%, #2E7D32 100%)';
        } else {
            this.elements.setupAudioBtn.textContent = '🔇 Sound Off';
            this.elements.setupAudioBtn.style.background = 'linear-gradient(180deg, #78909C 0%, #546E7A 100%)';
        }
    }

    // HUD updates
    updateScore(score) {
        this.elements.scoreValue.textContent = score;

        // Add a little bounce animation
        this.elements.scoreValue.style.transform = 'scale(1.2)';
        setTimeout(() => {
            this.elements.scoreValue.style.transform = 'scale(1)';
        }, 100);
    }

    updateTummyMeter(percent) {
        this.elements.tummyFill.style.width = `${Math.min(100, percent)}%`;

        // Color changes as it fills
        if (percent > 80) {
            this.elements.tummyFill.style.background = 'linear-gradient(90deg, #4CAF50, #8BC34A, #FFEB3B)';
        } else if (percent > 50) {
            this.elements.tummyFill.style.background = 'linear-gradient(90deg, #4CAF50, #8BC34A, #CDDC39)';
        } else {
            this.elements.tummyFill.style.background = 'linear-gradient(90deg, #4CAF50, #8BC34A, #CDDC39)';
        }
    }

    showTummyMeter() {
        this.elements.tummyMeter.classList.remove('hidden');
    }

    hideTummyMeter() {
        this.elements.tummyMeter.classList.add('hidden');
    }

    resetHUD() {
        this.updateScore(0);
        this.updateTummyMeter(0);
    }

    // Game mode specific setup
    setupForMode(mode) {
        this.resetHUD();

        if (mode === 'adventure') {
            this.showTummyMeter();
        } else {
            this.hideTummyMeter();
        }
    }

    // Particle effects (spawned from UI)
    createCatchParticles(x, y) {
        const particlesContainer = document.getElementById('particles') || this.createParticlesContainer();

        for (let i = 0; i < 8; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle sparkle';

            const angle = (Math.PI * 2 / 8) * i;
            const distance = 30 + Math.random() * 20;
            const endX = x + Math.cos(angle) * distance;
            const endY = y + Math.sin(angle) * distance;

            particle.style.left = `${x}px`;
            particle.style.top = `${y}px`;

            particlesContainer.appendChild(particle);

            // Animate
            requestAnimationFrame(() => {
                particle.style.left = `${endX}px`;
                particle.style.top = `${endY}px`;
            });

            // Remove after animation
            setTimeout(() => {
                particle.remove();
            }, 500);
        }
    }

    createSplashParticles(x, y) {
        const particlesContainer = document.getElementById('particles') || this.createParticlesContainer();

        for (let i = 0; i < 6; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle splash';

            const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.8;
            const distance = 20 + Math.random() * 30;
            const endX = x + Math.cos(angle) * distance;
            const endY = y + Math.sin(angle) * distance;

            particle.style.left = `${x}px`;
            particle.style.top = `${y}px`;

            particlesContainer.appendChild(particle);

            // Animate
            requestAnimationFrame(() => {
                particle.style.left = `${endX}px`;
                particle.style.top = `${endY}px`;
            });

            // Remove after animation
            setTimeout(() => {
                particle.remove();
            }, 400);
        }
    }

    createParticlesContainer() {
        const container = document.createElement('div');
        container.id = 'particles';
        document.getElementById('game-container').appendChild(container);
        return container;
    }
}
