// Fish - Various fish types with swimming behavior

// Base Fish class
class Fish {
    constructor(canvas, waterLevel, type = 'angelfish') {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.type = type;
        this.waterLevel = waterLevel;

        // Size based on type
        const sizes = {
            angelfish: { width: 35, height: 40 },
            parrotfish: { width: 45, height: 25 },
            flyingfish: { width: 40, height: 20 }
        };

        const size = sizes[type] || sizes.angelfish;
        this.width = size.width;
        this.height = size.height;

        // Spawn position (from right side, underwater)
        this.x = canvas.width + this.width;
        this.y = waterLevel + 30 + Math.random() * (canvas.height - waterLevel - 80);

        // Movement
        this.baseSpeed = 1.5 + Math.random() * 1;
        this.speed = this.baseSpeed;
        this.direction = -1; // Moving left
        this.wobbleOffset = Math.random() * Math.PI * 2;
        this.wobbleSpeed = 0.05 + Math.random() * 0.03;
        this.wobbleAmplitude = 15 + Math.random() * 10;

        // Flying fish specific
        this.isJumping = false;
        this.jumpVelocity = 0;
        this.gravity = 0.2;

        // Animation
        this.tailAngle = 0;
        this.tailSpeed = 0.2;

        // Points value
        const points = {
            angelfish: 10,
            parrotfish: 5,
            flyingfish: 25
        };
        this.points = points[type] || 10;

        // State
        this.alive = true;
        this.caught = false;
        this.catchAnimation = 0;

        // Colors based on type
        this.setColors();
    }

    setColors() {
        switch (this.type) {
            case 'angelfish':
                // Bright tropical angelfish
                this.bodyColor = '#FFD700'; // Gold
                this.stripeColor = '#000000'; // Black stripes
                this.finColor = '#FFA500'; // Orange
                this.hasStripes = true;
                break;

            case 'parrotfish':
                // Vibrant parrotfish
                this.bodyColor = '#00CED1'; // Dark turquoise
                this.scaleColor = '#20B2AA'; // Light sea green
                this.finColor = '#FF69B4'; // Hot pink
                this.hasStripes = false;
                break;

            case 'flyingfish':
                // Sleek flying fish
                this.bodyColor = '#4169E1'; // Royal blue
                this.wingColor = '#87CEEB'; // Sky blue (wings)
                this.bellyColor = '#E0E0E0'; // Silver belly
                this.hasStripes = false;
                break;

            default:
                this.bodyColor = '#FF6347';
                this.finColor = '#FF4500';
        }
    }

    update() {
        if (!this.alive) {
            // Catch animation
            this.catchAnimation += 0.1;
            return this.catchAnimation < 1;
        }

        // Horizontal movement
        this.x += this.speed * this.direction;

        // Flying fish jump behavior
        if (this.type === 'flyingfish') {
            if (this.isJumping) {
                this.jumpVelocity += this.gravity;
                this.y += this.jumpVelocity;

                // Check if back in water
                if (this.y > this.waterLevel + 20) {
                    this.isJumping = false;
                    this.y = this.waterLevel + 20;
                }
            } else {
                // Random chance to jump
                if (Math.random() < 0.005 && this.y > this.waterLevel) {
                    this.isJumping = true;
                    this.jumpVelocity = -8 - Math.random() * 4;
                }

                // Normal wobble underwater
                this.wobbleOffset += this.wobbleSpeed;
                this.y += Math.sin(this.wobbleOffset) * 0.5;
            }
        } else {
            // Normal fish wobble
            this.wobbleOffset += this.wobbleSpeed;
            const wobble = Math.sin(this.wobbleOffset) * this.wobbleAmplitude * 0.1;
            this.y += wobble;
        }

        // Tail animation
        this.tailAngle = Math.sin(this.wobbleOffset * 3) * 0.3;

        // Keep fish in water (except flying fish when jumping)
        if (!this.isJumping) {
            this.y = Math.max(this.waterLevel + 10, Math.min(this.canvas.height - 30, this.y));
        }

        // Check if off screen
        if (this.x + this.width < 0) {
            return false; // Remove fish
        }

        return true;
    }

    draw() {
        const ctx = this.ctx;

        ctx.save();

        if (!this.alive) {
            // Catch animation - shrink and fade
            ctx.globalAlpha = 1 - this.catchAnimation;
            ctx.translate(this.x + this.width / 2, this.y);
            ctx.scale(1 - this.catchAnimation, 1 - this.catchAnimation);
            ctx.translate(-this.width / 2, 0);
        } else {
            ctx.translate(this.x, this.y);
        }

        // Flip fish to face direction of movement
        if (this.direction > 0) {
            ctx.scale(-1, 1);
            ctx.translate(-this.width, 0);
        }

        // Draw based on type
        switch (this.type) {
            case 'angelfish':
                this.drawAngelfish(ctx);
                break;
            case 'parrotfish':
                this.drawParrotfish(ctx);
                break;
            case 'flyingfish':
                this.drawFlyingfish(ctx);
                break;
            default:
                this.drawAngelfish(ctx);
        }

        ctx.restore();
    }

    drawAngelfish(ctx) {
        const w = this.width;
        const h = this.height;

        // Body (tall diamond shape)
        ctx.fillStyle = this.bodyColor;
        ctx.beginPath();
        ctx.moveTo(w * 0.5, 0); // Top
        ctx.quadraticCurveTo(w * 0.8, h * 0.3, w * 0.9, h * 0.5); // Right curve
        ctx.quadraticCurveTo(w * 0.8, h * 0.7, w * 0.5, h); // Bottom right
        ctx.quadraticCurveTo(w * 0.2, h * 0.7, w * 0.1, h * 0.5); // Bottom left
        ctx.quadraticCurveTo(w * 0.2, h * 0.3, w * 0.5, 0); // Top left
        ctx.fill();

        // Stripes
        ctx.fillStyle = this.stripeColor;
        ctx.fillRect(w * 0.35, h * 0.15, w * 0.08, h * 0.7);
        ctx.fillRect(w * 0.55, h * 0.15, w * 0.08, h * 0.7);

        // Tail
        ctx.save();
        ctx.translate(w * 0.1, h * 0.5);
        ctx.rotate(this.tailAngle);
        ctx.fillStyle = this.finColor;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-w * 0.25, -h * 0.2);
        ctx.lineTo(-w * 0.25, h * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Dorsal fin (top)
        ctx.fillStyle = this.finColor;
        ctx.beginPath();
        ctx.moveTo(w * 0.4, h * 0.1);
        ctx.quadraticCurveTo(w * 0.5, -h * 0.15, w * 0.6, h * 0.1);
        ctx.closePath();
        ctx.fill();

        // Eye
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(w * 0.7, h * 0.45, h * 0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(w * 0.72, h * 0.45, h * 0.04, 0, Math.PI * 2);
        ctx.fill();
    }

    drawParrotfish(ctx) {
        const w = this.width;
        const h = this.height;

        // Body (rounded, chunky)
        ctx.fillStyle = this.bodyColor;
        ctx.beginPath();
        ctx.ellipse(w * 0.45, h * 0.5, w * 0.4, h * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Scales pattern
        ctx.fillStyle = this.scaleColor;
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 2; j++) {
                ctx.beginPath();
                ctx.arc(w * (0.3 + i * 0.15), h * (0.35 + j * 0.3), h * 0.1, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Beak/mouth (parrotfish have beak-like mouths)
        ctx.fillStyle = this.finColor;
        ctx.beginPath();
        ctx.moveTo(w * 0.85, h * 0.4);
        ctx.lineTo(w, h * 0.5);
        ctx.lineTo(w * 0.85, h * 0.6);
        ctx.closePath();
        ctx.fill();

        // Tail
        ctx.save();
        ctx.translate(w * 0.08, h * 0.5);
        ctx.rotate(this.tailAngle);
        ctx.fillStyle = this.finColor;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-w * 0.2, -h * 0.3);
        ctx.quadraticCurveTo(-w * 0.25, 0, -w * 0.2, h * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Dorsal fin
        ctx.fillStyle = this.finColor;
        ctx.beginPath();
        ctx.moveTo(w * 0.25, h * 0.15);
        ctx.quadraticCurveTo(w * 0.45, -h * 0.1, w * 0.65, h * 0.15);
        ctx.closePath();
        ctx.fill();

        // Eye
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(w * 0.7, h * 0.4, h * 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(w * 0.72, h * 0.4, h * 0.06, 0, Math.PI * 2);
        ctx.fill();
    }

    drawFlyingfish(ctx) {
        const w = this.width;
        const h = this.height;

        // Body (sleek, elongated)
        ctx.fillStyle = this.bodyColor;
        ctx.beginPath();
        ctx.ellipse(w * 0.45, h * 0.5, w * 0.45, h * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();

        // Belly (lighter)
        ctx.fillStyle = this.bellyColor;
        ctx.beginPath();
        ctx.ellipse(w * 0.45, h * 0.6, w * 0.35, h * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Pectoral fins (wings) - spread when jumping
        const wingAngle = this.isJumping ? -0.3 : 0.1;
        const wingSize = this.isJumping ? 1.2 : 0.8;

        ctx.fillStyle = this.wingColor;

        // Top wing
        ctx.save();
        ctx.translate(w * 0.4, h * 0.3);
        ctx.rotate(wingAngle);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(w * 0.2 * wingSize, -h * 0.4 * wingSize, w * 0.5 * wingSize, -h * 0.3 * wingSize);
        ctx.quadraticCurveTo(w * 0.3 * wingSize, -h * 0.1 * wingSize, 0, 0);
        ctx.fill();
        ctx.restore();

        // Bottom wing
        ctx.save();
        ctx.translate(w * 0.4, h * 0.7);
        ctx.rotate(-wingAngle);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(w * 0.2 * wingSize, h * 0.3 * wingSize, w * 0.4 * wingSize, h * 0.2 * wingSize);
        ctx.quadraticCurveTo(w * 0.25 * wingSize, h * 0.05 * wingSize, 0, 0);
        ctx.fill();
        ctx.restore();

        // Tail
        ctx.save();
        ctx.translate(w * 0.05, h * 0.5);
        ctx.rotate(this.tailAngle);
        ctx.fillStyle = this.bodyColor;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-w * 0.15, -h * 0.25);
        ctx.lineTo(-w * 0.15, h * 0.25);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Head point
        ctx.fillStyle = this.bodyColor;
        ctx.beginPath();
        ctx.moveTo(w * 0.85, h * 0.5);
        ctx.lineTo(w, h * 0.5);
        ctx.lineTo(w * 0.85, h * 0.6);
        ctx.closePath();
        ctx.fill();

        // Eye
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(w * 0.75, h * 0.45, h * 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(w * 0.77, h * 0.45, h * 0.05, 0, Math.PI * 2);
        ctx.fill();
    }

    getCollisionCircle() {
        return {
            x: this.x + this.width * 0.5,
            y: this.y + this.height * 0.5,
            radius: Math.min(this.width, this.height) * 0.4
        };
    }

    catch() {
        this.alive = false;
        this.caught = true;
        return this.points;
    }
}

// Fish Manager
export class FishManager {
    constructor(canvas, waterLevel) {
        this.canvas = canvas;
        this.waterLevel = waterLevel;
        this.fish = [];

        // Spawn settings
        this.spawnTimer = 0;
        this.spawnInterval = 60; // Frames between spawns
        this.maxFish = 8;

        // Fish type probabilities
        this.fishTypes = [
            { type: 'parrotfish', weight: 50 },
            { type: 'angelfish', weight: 35 },
            { type: 'flyingfish', weight: 15 }
        ];
    }

    update() {
        // Spawn new fish
        this.spawnTimer++;
        if (this.spawnTimer >= this.spawnInterval && this.fish.length < this.maxFish) {
            this.spawnFish();
            this.spawnTimer = 0;
            // Randomize next spawn
            this.spawnInterval = 40 + Math.random() * 60;
        }

        // Update existing fish
        this.fish = this.fish.filter(fish => fish.update());
    }

    spawnFish() {
        const type = this.getRandomFishType();
        const fish = new Fish(this.canvas, this.waterLevel, type);
        this.fish.push(fish);
    }

    getRandomFishType() {
        const totalWeight = this.fishTypes.reduce((sum, f) => sum + f.weight, 0);
        let random = Math.random() * totalWeight;

        for (const fishType of this.fishTypes) {
            random -= fishType.weight;
            if (random <= 0) {
                return fishType.type;
            }
        }

        return 'angelfish';
    }

    draw(ctx) {
        this.fish.forEach(fish => fish.draw());
    }

    checkCollision(pterodactyl) {
        const pteroCircle = pterodactyl.getCollisionCircle();

        for (const fish of this.fish) {
            if (!fish.alive) continue;

            const fishCircle = fish.getCollisionCircle();

            // Circle collision detection
            const dx = pteroCircle.x - fishCircle.x;
            const dy = pteroCircle.y - fishCircle.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < pteroCircle.radius + fishCircle.radius) {
                const points = fish.catch();
                return { caught: true, points, type: fish.type, x: fish.x, y: fish.y };
            }
        }

        return { caught: false };
    }

    reset() {
        this.fish = [];
        this.spawnTimer = 0;
    }

    resize(canvas, waterLevel) {
        this.canvas = canvas;
        this.waterLevel = waterLevel;
    }

    setDifficulty(level) {
        // Adjust spawn rate and fish types based on round
        this.spawnInterval = Math.max(30, 60 - level * 5);
        this.maxFish = Math.min(12, 8 + level);

        // More flying fish in later rounds
        if (level > 2) {
            this.fishTypes[2].weight = 20 + level * 2;
        }
    }
}
