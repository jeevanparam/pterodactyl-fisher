// Background - Parallax Ocean Scene

export class Background {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');

        // Water level (percentage of canvas height)
        this.waterLevelPercent = 0.55;
        this.waterLevel = canvas.height * this.waterLevelPercent;

        // Parallax layers scroll positions
        this.cloudOffset = 0;
        this.waveOffset = 0;
        this.underwaterOffset = 0;

        // Clouds
        this.clouds = this.generateClouds();

        // Wave properties
        this.waveAmplitude = 8;
        this.waveFrequency = 0.02;
        this.waveSpeed = 0.03;
        this.waveTime = 0;

        // Colors
        this.skyColorTop = '#87CEEB';     // Light sky blue
        this.skyColorBottom = '#4AA5D4';   // Deeper blue
        this.waterColorTop = '#1E90FF';    // Dodger blue
        this.waterColorMiddle = '#0066CC'; // Ocean blue
        this.waterColorBottom = '#003366'; // Deep ocean
        this.sunColor = '#FFE066';

        // Palm trees
        this.palmTrees = this.generatePalmTrees();

        // Bubbles (underwater decoration)
        this.bubbles = [];
        for (let i = 0; i < 15; i++) {
            this.bubbles.push(this.createBubble());
        }
    }

    generateClouds() {
        const clouds = [];
        const numClouds = 8;

        for (let i = 0; i < numClouds; i++) {
            clouds.push({
                x: Math.random() * this.canvas.width * 2,
                y: 30 + Math.random() * (this.canvas.height * 0.25),
                width: 80 + Math.random() * 120,
                height: 30 + Math.random() * 40,
                speed: 0.2 + Math.random() * 0.3,
                opacity: 0.7 + Math.random() * 0.3
            });
        }

        return clouds;
    }

    generatePalmTrees() {
        return [
            { x: 0.02, height: 0.25, lean: 0.1 },
            { x: 0.08, height: 0.2, lean: 0.15 },
            { x: 0.92, height: 0.22, lean: -0.12 },
            { x: 0.97, height: 0.18, lean: -0.08 }
        ];
    }

    createBubble() {
        return {
            x: Math.random() * this.canvas.width,
            y: this.canvas.height + Math.random() * 50,
            size: 3 + Math.random() * 8,
            speed: 0.5 + Math.random() * 1,
            wobble: Math.random() * Math.PI * 2
        };
    }

    update() {
        // Update wave animation
        this.waveTime += this.waveSpeed;

        // Update cloud positions
        this.clouds.forEach(cloud => {
            cloud.x -= cloud.speed;
            if (cloud.x + cloud.width < 0) {
                cloud.x = this.canvas.width + 50;
                cloud.y = 30 + Math.random() * (this.canvas.height * 0.25);
            }
        });

        // Update bubbles
        this.bubbles.forEach(bubble => {
            bubble.y -= bubble.speed;
            bubble.wobble += 0.05;
            bubble.x += Math.sin(bubble.wobble) * 0.5;

            // Reset bubble when it reaches surface
            if (bubble.y < this.waterLevel) {
                Object.assign(bubble, this.createBubble());
            }
        });
    }

    draw() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        // === SKY GRADIENT ===
        const skyGradient = ctx.createLinearGradient(0, 0, 0, this.waterLevel);
        skyGradient.addColorStop(0, this.skyColorTop);
        skyGradient.addColorStop(1, this.skyColorBottom);
        ctx.fillStyle = skyGradient;
        ctx.fillRect(0, 0, w, this.waterLevel);

        // === SUN ===
        this.drawSun(ctx);

        // === CLOUDS ===
        this.drawClouds(ctx);

        // === PALM TREES (background) ===
        this.drawPalmTrees(ctx);

        // === WATER ===
        this.drawWater(ctx);

        // === BUBBLES ===
        this.drawBubbles(ctx);
    }

    drawSun(ctx) {
        const sunX = this.canvas.width * 0.85;
        const sunY = this.canvas.height * 0.12;
        const sunRadius = 40;

        // Sun glow
        const glowGradient = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunRadius * 2);
        glowGradient.addColorStop(0, 'rgba(255, 224, 102, 0.4)');
        glowGradient.addColorStop(1, 'rgba(255, 224, 102, 0)');
        ctx.fillStyle = glowGradient;
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunRadius * 2, 0, Math.PI * 2);
        ctx.fill();

        // Sun body
        ctx.fillStyle = this.sunColor;
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
        ctx.fill();
    }

    drawClouds(ctx) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';

        this.clouds.forEach(cloud => {
            ctx.globalAlpha = cloud.opacity;

            // Draw fluffy cloud with multiple circles
            const cx = cloud.x;
            const cy = cloud.y;

            ctx.beginPath();
            ctx.arc(cx, cy, cloud.height * 0.5, 0, Math.PI * 2);
            ctx.arc(cx + cloud.width * 0.25, cy - cloud.height * 0.2, cloud.height * 0.6, 0, Math.PI * 2);
            ctx.arc(cx + cloud.width * 0.5, cy, cloud.height * 0.5, 0, Math.PI * 2);
            ctx.arc(cx + cloud.width * 0.35, cy + cloud.height * 0.1, cloud.height * 0.4, 0, Math.PI * 2);
            ctx.fill();

            ctx.globalAlpha = 1;
        });
    }

    drawPalmTrees(ctx) {
        this.palmTrees.forEach(tree => {
            const x = this.canvas.width * tree.x;
            const baseY = this.waterLevel - 10;
            const trunkHeight = this.canvas.height * tree.height;

            // Trunk
            ctx.fillStyle = '#4A3728';
            ctx.beginPath();
            ctx.moveTo(x - 8, baseY);
            ctx.quadraticCurveTo(
                x + tree.lean * trunkHeight,
                baseY - trunkHeight * 0.5,
                x + tree.lean * trunkHeight * 1.5 - 5,
                baseY - trunkHeight
            );
            ctx.lineTo(x + tree.lean * trunkHeight * 1.5 + 5, baseY - trunkHeight);
            ctx.quadraticCurveTo(
                x + tree.lean * trunkHeight,
                baseY - trunkHeight * 0.5,
                x + 8,
                baseY
            );
            ctx.fill();

            // Palm fronds
            const topX = x + tree.lean * trunkHeight * 1.5;
            const topY = baseY - trunkHeight;

            ctx.fillStyle = '#228B22';
            for (let i = 0; i < 7; i++) {
                const angle = (i / 7) * Math.PI * 2 + Math.sin(this.waveTime * 0.5) * 0.1;
                const frondLength = 40 + Math.random() * 20;

                ctx.beginPath();
                ctx.moveTo(topX, topY);
                ctx.quadraticCurveTo(
                    topX + Math.cos(angle) * frondLength * 0.6,
                    topY + Math.sin(angle) * frondLength * 0.3 - 10,
                    topX + Math.cos(angle) * frondLength,
                    topY + Math.sin(angle) * frondLength * 0.5 + 10
                );
                ctx.quadraticCurveTo(
                    topX + Math.cos(angle) * frondLength * 0.5,
                    topY + Math.sin(angle) * frondLength * 0.2,
                    topX,
                    topY
                );
                ctx.fill();
            }
        });
    }

    drawWater(ctx) {
        const w = this.canvas.width;
        const h = this.canvas.height;

        // Water gradient
        const waterGradient = ctx.createLinearGradient(0, this.waterLevel, 0, h);
        waterGradient.addColorStop(0, this.waterColorTop);
        waterGradient.addColorStop(0.4, this.waterColorMiddle);
        waterGradient.addColorStop(1, this.waterColorBottom);

        // Draw water with wavy top
        ctx.fillStyle = waterGradient;
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(0, this.waterLevel);

        // Wavy surface
        for (let x = 0; x <= w; x += 5) {
            const waveY = this.waterLevel +
                Math.sin(x * this.waveFrequency + this.waveTime) * this.waveAmplitude +
                Math.sin(x * this.waveFrequency * 2 + this.waveTime * 1.5) * (this.waveAmplitude * 0.5);
            ctx.lineTo(x, waveY);
        }

        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();

        // Surface highlights
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 5) {
            const waveY = this.waterLevel +
                Math.sin(x * this.waveFrequency + this.waveTime) * this.waveAmplitude +
                Math.sin(x * this.waveFrequency * 2 + this.waveTime * 1.5) * (this.waveAmplitude * 0.5);
            if (x === 0) {
                ctx.moveTo(x, waveY);
            } else {
                ctx.lineTo(x, waveY);
            }
        }
        ctx.stroke();

        // Light rays underwater
        ctx.save();
        ctx.globalAlpha = 0.1;
        for (let i = 0; i < 5; i++) {
            const rayX = (w / 5) * i + Math.sin(this.waveTime + i) * 20;
            const gradient = ctx.createLinearGradient(rayX, this.waterLevel, rayX + 50, h);
            gradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
            gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.moveTo(rayX, this.waterLevel);
            ctx.lineTo(rayX + 30, this.waterLevel);
            ctx.lineTo(rayX + 80, h);
            ctx.lineTo(rayX + 20, h);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    drawBubbles(ctx) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = 1;

        this.bubbles.forEach(bubble => {
            if (bubble.y > this.waterLevel) {
                ctx.beginPath();
                ctx.arc(bubble.x, bubble.y, bubble.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                // Highlight
                ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                ctx.beginPath();
                ctx.arc(bubble.x - bubble.size * 0.3, bubble.y - bubble.size * 0.3, bubble.size * 0.2, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            }
        });
    }

    getWaterLevel() {
        return this.waterLevel;
    }

    getWaveYAt(x) {
        return this.waterLevel +
            Math.sin(x * this.waveFrequency + this.waveTime) * this.waveAmplitude +
            Math.sin(x * this.waveFrequency * 2 + this.waveTime * 1.5) * (this.waveAmplitude * 0.5);
    }

    resize(canvas) {
        this.canvas = canvas;
        this.waterLevel = canvas.height * this.waterLevelPercent;
        this.clouds = this.generateClouds();
    }
}
