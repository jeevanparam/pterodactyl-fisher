// Pterodactyl - Player Character

export class Pterodactyl {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');

        // Position and size
        this.width = 80;
        this.height = 50;
        this.x = canvas.width * 0.2;
        this.y = canvas.height * 0.3;

        // Physics
        this.velocityY = 0;
        this.velocityX = 2;
        this.gravity = 0.15;
        this.diveForce = 0.5;
        this.riseForce = -0.3;
        this.maxDiveSpeed = 8;
        this.maxRiseSpeed = -4;
        this.floatSpeed = 0.5; // Gentle hover

        // State
        this.isDiving = false;
        this.isInWater = false;
        this.rotation = 0;
        this.targetRotation = 0;

        // Animation
        this.wingAngle = 0;
        this.wingSpeed = 0.15;
        this.wingAmplitude = 0.3;
        this.flapTimer = 0;

        // Visual
        this.bodyColor = '#8B4513'; // Brown
        this.wingColor = '#A0522D'; // Sienna
        this.bellyColor = '#DEB887'; // Burlywood
        this.beakColor = '#FF6B35'; // Orange
        this.eyeColor = '#FFFFFF';
        this.pupilColor = '#1a1a1a';

        // Beak position for collision
        this.beakX = 0;
        this.beakY = 0;
    }

    startDive() {
        this.isDiving = true;
    }

    stopDive() {
        this.isDiving = false;
    }

    update(waterLevel) {
        // Check if in water
        this.isInWater = this.y + this.height * 0.5 > waterLevel;

        // Apply physics
        if (this.isDiving) {
            // Diving down
            this.velocityY += this.diveForce;
            this.targetRotation = 0.4; // Nose down
        } else {
            if (this.isInWater) {
                // Rising out of water - stronger force
                this.velocityY += this.riseForce * 1.5;
            } else {
                // Gentle floating in air
                this.velocityY += this.gravity;
                // Add slight hover effect
                this.velocityY += Math.sin(this.flapTimer * 0.1) * 0.05;
            }
            this.targetRotation = this.velocityY * 0.05; // Natural angle based on movement
        }

        // Clamp velocity
        this.velocityY = Math.max(this.maxRiseSpeed, Math.min(this.maxDiveSpeed, this.velocityY));

        // Slow down in water (drag)
        if (this.isInWater) {
            this.velocityY *= 0.95;
            this.velocityX *= 0.98;
        }

        // Update position
        this.y += this.velocityY;
        this.x += this.velocityX;

        // Screen wrapping (horizontal)
        if (this.x > this.canvas.width + this.width) {
            this.x = -this.width;
        }

        // Boundary limits (vertical)
        const minY = 20;
        const maxY = this.canvas.height - 50;

        if (this.y < minY) {
            this.y = minY;
            this.velocityY = Math.max(0, this.velocityY);
        }
        if (this.y > maxY) {
            this.y = maxY;
            this.velocityY = Math.min(0, this.velocityY);
        }

        // Smooth rotation
        this.rotation += (this.targetRotation - this.rotation) * 0.1;

        // Wing animation
        this.flapTimer++;
        if (!this.isInWater) {
            // Flap wings in air
            this.wingAngle = Math.sin(this.flapTimer * this.wingSpeed) * this.wingAmplitude;
        } else {
            // Wings folded in water
            this.wingAngle = -0.2;
        }

        // Update beak position for collision detection
        this.beakX = this.x + this.width * 0.9;
        this.beakY = this.y + this.height * 0.4;

        // Restore horizontal speed
        if (this.velocityX < 2 && !this.isInWater) {
            this.velocityX += 0.02;
        }
    }

    draw() {
        const ctx = this.ctx;

        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.rotation);

        // Draw shadow on water (if near water)
        // (handled in game.js)

        // === BODY ===
        // Main body (elongated oval)
        ctx.fillStyle = this.bodyColor;
        ctx.beginPath();
        ctx.ellipse(0, 0, this.width * 0.4, this.height * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();

        // Belly (lighter)
        ctx.fillStyle = this.bellyColor;
        ctx.beginPath();
        ctx.ellipse(0, this.height * 0.08, this.width * 0.3, this.height * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // === HEAD ===
        // Head
        ctx.fillStyle = this.bodyColor;
        ctx.beginPath();
        ctx.ellipse(this.width * 0.3, -this.height * 0.1, this.width * 0.2, this.height * 0.25, 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Crest (pterodactyl head crest)
        ctx.fillStyle = this.beakColor;
        ctx.beginPath();
        ctx.moveTo(this.width * 0.2, -this.height * 0.25);
        ctx.lineTo(this.width * 0.05, -this.height * 0.5);
        ctx.lineTo(this.width * 0.35, -this.height * 0.2);
        ctx.closePath();
        ctx.fill();

        // === BEAK ===
        ctx.fillStyle = this.beakColor;
        ctx.beginPath();
        ctx.moveTo(this.width * 0.35, -this.height * 0.05);
        ctx.lineTo(this.width * 0.55, -this.height * 0.02);
        ctx.lineTo(this.width * 0.35, this.height * 0.08);
        ctx.closePath();
        ctx.fill();

        // === EYE ===
        // Eye white
        ctx.fillStyle = this.eyeColor;
        ctx.beginPath();
        ctx.arc(this.width * 0.32, -this.height * 0.12, this.height * 0.12, 0, Math.PI * 2);
        ctx.fill();

        // Pupil (big and cute!)
        ctx.fillStyle = this.pupilColor;
        ctx.beginPath();
        ctx.arc(this.width * 0.34, -this.height * 0.1, this.height * 0.08, 0, Math.PI * 2);
        ctx.fill();

        // Eye shine
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(this.width * 0.36, -this.height * 0.14, this.height * 0.03, 0, Math.PI * 2);
        ctx.fill();

        // === WINGS ===
        ctx.fillStyle = this.wingColor;

        // Left wing (top)
        ctx.save();
        ctx.translate(-this.width * 0.1, -this.height * 0.2);
        ctx.rotate(-this.wingAngle - 0.3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-this.width * 0.4, -this.height * 0.3, -this.width * 0.6, -this.height * 0.1);
        ctx.quadraticCurveTo(-this.width * 0.5, this.height * 0.1, -this.width * 0.2, this.height * 0.05);
        ctx.closePath();
        ctx.fill();

        // Wing membrane lines
        ctx.strokeStyle = this.bodyColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-this.width * 0.1, -this.height * 0.05);
        ctx.lineTo(-this.width * 0.5, -this.height * 0.15);
        ctx.moveTo(-this.width * 0.15, 0);
        ctx.lineTo(-this.width * 0.45, -this.height * 0.05);
        ctx.stroke();
        ctx.restore();

        // Right wing (bottom - behind body when diving)
        ctx.save();
        ctx.translate(-this.width * 0.1, this.height * 0.1);
        ctx.rotate(this.wingAngle + 0.3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-this.width * 0.35, this.height * 0.25, -this.width * 0.5, this.height * 0.15);
        ctx.quadraticCurveTo(-this.width * 0.4, -this.height * 0.05, -this.width * 0.15, -this.height * 0.02);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // === TAIL ===
        ctx.fillStyle = this.wingColor;
        ctx.beginPath();
        ctx.moveTo(-this.width * 0.35, 0);
        ctx.quadraticCurveTo(-this.width * 0.5, this.height * 0.1, -this.width * 0.45, this.height * 0.2);
        ctx.quadraticCurveTo(-this.width * 0.4, this.height * 0.1, -this.width * 0.3, this.height * 0.05);
        ctx.closePath();
        ctx.fill();

        // === FEET (when in water) ===
        if (this.isInWater) {
            ctx.fillStyle = this.beakColor;
            // Left foot
            ctx.beginPath();
            ctx.moveTo(-this.width * 0.05, this.height * 0.25);
            ctx.lineTo(-this.width * 0.15, this.height * 0.4);
            ctx.lineTo(0, this.height * 0.35);
            ctx.closePath();
            ctx.fill();
            // Right foot
            ctx.beginPath();
            ctx.moveTo(this.width * 0.1, this.height * 0.25);
            ctx.lineTo(this.width * 0.02, this.height * 0.4);
            ctx.lineTo(this.width * 0.18, this.height * 0.35);
            ctx.closePath();
            ctx.fill();
        }

        ctx.restore();
    }

    // Get collision bounds (circular around beak area)
    getCollisionCircle() {
        return {
            x: this.x + this.width * 0.7,
            y: this.y + this.height * 0.4,
            radius: this.height * 0.3
        };
    }

    // Reset for new game
    reset() {
        this.x = this.canvas.width * 0.2;
        this.y = this.canvas.height * 0.3;
        this.velocityY = 0;
        this.velocityX = 2;
        this.isDiving = false;
        this.rotation = 0;
    }

    // Resize handler
    resize(canvas) {
        this.canvas = canvas;
        // Keep relative position
        if (this.x > canvas.width) {
            this.x = canvas.width * 0.2;
        }
    }
}
