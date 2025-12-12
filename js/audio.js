// Audio Manager - ElevenLabs API Integration

export class AudioManager {
    constructor() {
        this.apiKey = localStorage.getItem('elevenLabsApiKey') || '';
        this.enabled = false;
        this.initialized = false;
        this.loading = false;

        // Audio cache
        this.sounds = {
            splash: null,
            flap: null,
            catch: null,
            waves: null,
            music: null
        };

        // Voice lines cache
        this.voiceLines = {
            greatCatch: null,
            amazing: null,
            wow: null,
            youreDoingGreat: null,
            yummy: null,
            flyingFish: null
        };

        // Currently playing
        this.currentMusic = null;
        this.currentWaves = null;

        // ElevenLabs settings
        this.voiceId = 'EXAVITQu4vr4xnSDxMaL'; // Sarah - friendly voice
        this.modelId = 'eleven_multilingual_v2';

        // Audio context for Web Audio API
        this.audioContext = null;
    }

    async initialize() {
        if (this.initialized || !this.apiKey) return false;

        this.loading = true;

        try {
            // Initialize Web Audio API
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();

            // Generate all sounds in parallel
            await Promise.all([
                this.generateVoiceLines(),
                this.generateSoundEffects()
            ]);

            this.initialized = true;
            this.enabled = true;
            this.loading = false;

            return true;
        } catch (error) {
            console.error('Failed to initialize audio:', error);
            this.loading = false;
            return false;
        }
    }

    async generateVoiceLines() {
        const lines = [
            { key: 'greatCatch', text: 'Great catch!' },
            { key: 'amazing', text: 'Amazing!' },
            { key: 'wow', text: 'Wow!' },
            { key: 'youreDoingGreat', text: "You're doing great!" },
            { key: 'yummy', text: 'Yummy!' },
            { key: 'flyingFish', text: 'A flying fish! Bonus!' }
        ];

        const promises = lines.map(async ({ key, text }) => {
            try {
                const audioData = await this.textToSpeech(text);
                if (audioData) {
                    this.voiceLines[key] = audioData;
                }
            } catch (error) {
                console.warn(`Failed to generate voice line "${key}":`, error);
            }
        });

        await Promise.all(promises);
    }

    async generateSoundEffects() {
        // For sound effects, we'll use ElevenLabs Sound Effects API if available
        // Or generate simple synthesized sounds as fallback

        try {
            // Try to generate splash sound
            this.sounds.splash = await this.generateSoundEffect('splash');
            this.sounds.flap = await this.generateSoundEffect('flap');
            this.sounds.catch = await this.generateSoundEffect('catch');
        } catch (error) {
            console.warn('Sound effect generation failed, using synthesized sounds');
            this.createSynthesizedSounds();
        }

        // Generate ambient music/waves
        try {
            // For music, we could use ElevenLabs or create a simple loop
            this.createAmbientSounds();
        } catch (error) {
            console.warn('Ambient sound creation failed');
        }
    }

    async textToSpeech(text) {
        if (!this.apiKey) return null;

        try {
            const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${this.voiceId}`, {
                method: 'POST',
                headers: {
                    'Accept': 'audio/mpeg',
                    'Content-Type': 'application/json',
                    'xi-api-key': this.apiKey
                },
                body: JSON.stringify({
                    text: text,
                    model_id: this.modelId,
                    voice_settings: {
                        stability: 0.75,
                        similarity_boost: 0.75,
                        style: 0.5,
                        use_speaker_boost: true
                    }
                })
            });

            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }

            const audioBlob = await response.blob();
            const arrayBuffer = await audioBlob.arrayBuffer();
            const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);

            return audioBuffer;
        } catch (error) {
            console.error('TTS failed:', error);
            return null;
        }
    }

    async generateSoundEffect(type) {
        // ElevenLabs Sound Effects API endpoint
        // If not available, fall back to synthesized sounds
        if (!this.apiKey) return null;

        const prompts = {
            splash: 'water splash sound effect, short, cartoon style',
            flap: 'bird wing flap sound, soft, single flap',
            catch: 'happy pop sound effect, game achievement, short'
        };

        try {
            const response = await fetch('https://api.elevenlabs.io/v1/sound-generation', {
                method: 'POST',
                headers: {
                    'Accept': 'audio/mpeg',
                    'Content-Type': 'application/json',
                    'xi-api-key': this.apiKey
                },
                body: JSON.stringify({
                    text: prompts[type],
                    duration_seconds: 1,
                    prompt_influence: 0.3
                })
            });

            if (!response.ok) {
                // API might not support this endpoint
                throw new Error('Sound generation not available');
            }

            const audioBlob = await response.blob();
            const arrayBuffer = await audioBlob.arrayBuffer();
            const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);

            return audioBuffer;
        } catch (error) {
            console.warn(`Sound effect "${type}" generation failed:`, error);
            return null;
        }
    }

    createSynthesizedSounds() {
        if (!this.audioContext) return;

        // Create simple synthesized sounds using Web Audio API
        // Splash sound
        this.sounds.splash = this.synthesizeSplash();

        // Flap sound
        this.sounds.flap = this.synthesizeFlap();

        // Catch sound
        this.sounds.catch = this.synthesizeCatch();
    }

    synthesizeSplash() {
        const sampleRate = this.audioContext.sampleRate;
        const duration = 0.3;
        const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < data.length; i++) {
            const t = i / sampleRate;
            // White noise with envelope
            const envelope = Math.exp(-t * 10);
            data[i] = (Math.random() * 2 - 1) * envelope * 0.5;
        }

        return buffer;
    }

    synthesizeFlap() {
        const sampleRate = this.audioContext.sampleRate;
        const duration = 0.15;
        const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < data.length; i++) {
            const t = i / sampleRate;
            // Soft whoosh
            const envelope = Math.sin(t * Math.PI / duration);
            const noise = Math.random() * 2 - 1;
            data[i] = noise * envelope * 0.2;
        }

        return buffer;
    }

    synthesizeCatch() {
        const sampleRate = this.audioContext.sampleRate;
        const duration = 0.2;
        const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < data.length; i++) {
            const t = i / sampleRate;
            // Cheerful pop - rising frequency
            const frequency = 600 + t * 1000;
            const envelope = Math.exp(-t * 8);
            data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.4;
        }

        return buffer;
    }

    createAmbientSounds() {
        // Create a simple ocean waves loop
        if (!this.audioContext) return;

        const sampleRate = this.audioContext.sampleRate;
        const duration = 4; // 4 second loop
        const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < data.length; i++) {
            const t = i / sampleRate;
            // Gentle wave sound
            const wave1 = Math.sin(t * 0.5) * 0.5 + 0.5;
            const wave2 = Math.sin(t * 0.3 + 1) * 0.5 + 0.5;
            const noise = Math.random() * 2 - 1;
            data[i] = noise * wave1 * wave2 * 0.05;
        }

        this.sounds.waves = buffer;
    }

    // Playback methods
    playSound(soundName, volume = 1) {
        if (!this.enabled || !this.audioContext || !this.sounds[soundName]) return;

        try {
            const source = this.audioContext.createBufferSource();
            source.buffer = this.sounds[soundName];

            const gainNode = this.audioContext.createGain();
            gainNode.gain.value = volume;

            source.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            source.start(0);
        } catch (error) {
            console.warn('Failed to play sound:', soundName);
        }
    }

    playVoiceLine(lineKey) {
        if (!this.enabled || !this.audioContext || !this.voiceLines[lineKey]) return;

        try {
            const source = this.audioContext.createBufferSource();
            source.buffer = this.voiceLines[lineKey];

            const gainNode = this.audioContext.createGain();
            gainNode.gain.value = 0.8;

            source.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            source.start(0);
        } catch (error) {
            console.warn('Failed to play voice line:', lineKey);
        }
    }

    playRandomEncouragement() {
        const lines = ['greatCatch', 'amazing', 'wow', 'youreDoingGreat'];
        const randomLine = lines[Math.floor(Math.random() * lines.length)];
        this.playVoiceLine(randomLine);
    }

    startAmbientSounds() {
        if (!this.enabled || !this.audioContext || !this.sounds.waves) return;

        // Ocean waves loop
        this.currentWaves = this.audioContext.createBufferSource();
        this.currentWaves.buffer = this.sounds.waves;
        this.currentWaves.loop = true;

        const gainNode = this.audioContext.createGain();
        gainNode.gain.value = 0.3;

        this.currentWaves.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        this.currentWaves.start(0);
    }

    stopAmbientSounds() {
        try {
            if (this.currentWaves) {
                this.currentWaves.stop();
                this.currentWaves = null;
            }
            if (this.currentMusic) {
                this.currentMusic.stop();
                this.currentMusic = null;
            }
        } catch (error) {
            // Ignore stop errors
        }
    }

    // Game event sounds
    onDive() {
        this.playSound('flap', 0.5);
    }

    onSplash() {
        this.playSound('splash', 0.7);
    }

    onCatch(fishType) {
        this.playSound('catch', 0.8);

        // Random voice encouragement (not every catch)
        if (Math.random() < 0.4) {
            setTimeout(() => {
                if (fishType === 'flyingfish') {
                    this.playVoiceLine('flyingFish');
                } else {
                    this.playRandomEncouragement();
                }
            }, 200);
        }
    }

    onRoundComplete() {
        this.playVoiceLine('yummy');
    }

    // API key management
    setApiKey(key) {
        this.apiKey = key;
        localStorage.setItem('elevenLabsApiKey', key);
    }

    hasApiKey() {
        return !!this.apiKey;
    }

    isLoading() {
        return this.loading;
    }

    isEnabled() {
        return this.enabled;
    }

    // Enable/disable audio
    toggle() {
        this.enabled = !this.enabled;
        if (!this.enabled) {
            this.stopAmbientSounds();
        }
        return this.enabled;
    }

    // Resume audio context (required after user interaction)
    async resumeContext() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            await this.audioContext.resume();
        }
    }
}

// Export singleton
export const audioManager = new AudioManager();
