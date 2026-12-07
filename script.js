
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const instructionButton = document.getElementById("instructionButton");
const instructionBox = document.getElementById("instructionBox");

const W = canvas.width;
const H = canvas.height;

let gameState = "home";
let level = 1;
let room = "attic";

let score = 0;
let lives = 3;
let timeLeft = 60;

let gyroActivated = false;
let doorUnlocked = false;
let chestOpened = false;
let gemsCollected = 0;

let shieldActive = false;
let shieldUsed = false;
let powerUps = [];
let powerMessage = "";
let powerMessageTime = 0;

let lastTimer = 0;
let lastHit = 0;
let transitionStartTime = 0;
let lastPowerSpawn = 0;
let animationFrame = 0;

const keys = {};

const bird = {
    x: 90,
    y: 265,
    speed: 3.5,
    vy: 0,
    jumping: false,
    facing: 1
};

let gears = [];
let gems = [];
let particles = [];
let stars = [];

function random(min, max) {
    return Math.random() * (max - min) + min;
}

function makeStars() {
    stars = [];

    for (let i = 0; i < 65; i++) {
        stars.push({
            x: random(0, W),
            y: random(0, H),
            r: random(1, 3),
            phase: random(0, 6)
        });
    }
}

function makeGears() {
    gears = [];

    const count = level === 1 ? 2 : 4;

    for (let i = 0; i < count; i++) {
        gears.push({
            x: level === 1 ? 170 + i * 430 : 100 + i * 190,
            y: level === 1 ? 185 + i * 90 : 120 + (i % 2) * 190,
            r: level === 1 ? 23 : 29,
            angle: random(0, 6),
            speed: random(0.015, 0.03) * (level === 1 ? 1 : 2.2),
            dx: random(0.35, 0.8) * (Math.random() < 0.5 ? -1 : 1)
        });
    }
}

function makeGems() {
    gems = [];

    const positions = [
        [145, 145], [285, 215], [455, 145],
        [600, 220], [730, 135]
    ];

    positions.forEach((p, i) => {
        gems.push({
            x: p[0],
            y: p[1],
            phase: i,
            collected: false
        });
    });
}

function resetLevel() {
    room = "attic";

    timeLeft = level === 1 ? 60 : 30;
    lastTimer = Date.now();

    gyroActivated = false;
    doorUnlocked = false;
    chestOpened = false;
    gemsCollected = 0;

    shieldActive = false;
    shieldUsed = false;
    powerUps = [];
    lastPowerSpawn = Date.now();

    bird.x = 90;
    bird.y = 265;
    bird.vy = 0;
    bird.jumping = false;

    makeGears();
    makeGems();

    particles = [];
}

function startGame() {
    level = 1;
    score = 0;
    lives = 3;
    gameState = "playing";

    resetLevel();

    if (homeScreen) homeScreen.classList.add("hidden");
    if (gameScreen) gameScreen.classList.remove("hidden");
    if (instructionBox) instructionBox.classList.add("hidden");

    canvas.focus();
}

function restartGame() {
    gameState = "home";
    level = 1;
    score = 0;
    lives = 3;
    timeLeft = 60;

    shieldActive = false;
    shieldUsed = false;
    powerUps = [];
    particles = [];

    if (gameScreen) gameScreen.classList.add("hidden");
    if (homeScreen) homeScreen.classList.remove("hidden");
    if (instructionBox) instructionBox.classList.add("hidden");

    startGame();
}

if (startButton) {
    startButton.addEventListener("click", startGame);
}

if (restartButton) {
    restartButton.addEventListener("click", restartGame);
}

if (instructionButton) {
    instructionButton.addEventListener("click", () => {
        if (instructionBox) {
            instructionBox.classList.toggle("hidden");
        }
    });
}

window.addEventListener("keydown", e => {
    keys[e.key.toLowerCase()] = true;

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
    }

    if (e.key.toLowerCase() === "e" && gameState === "playing") {
        interact();
    }

    if (e.key === " " && gameState === "playing" && !bird.jumping) {
        bird.vy = -7;
        bird.jumping = true;
    }
});

window.addEventListener("keyup", e => {
    keys[e.key.toLowerCase()] = false;
});

function near(x, y, distance = 65) {
    return Math.hypot(bird.x - x, bird.y - y) < distance;
}

function interact() {
    if (room === "attic") {
        if (!gyroActivated && near(400, 265, 90)) {
            gyroActivated = true;
            doorUnlocked = true;
            burst(400, 265, "#FFE66D", 25);
        } else if (doorUnlocked && near(735, 265, 100)) {
            room = "treasure";
            bird.x = 90;
            bird.y = 265;
        }
    } else if (!chestOpened && near(400, 330, 90)) {
        chestOpened = true;
        burst(400, 330, "#FFD700", 30);
    }
}

function updateTimer() {
    const now = Date.now();

    if (now - lastTimer >= 1000) {
        timeLeft--;
        lastTimer = now;

        if (timeLeft <= 0) {
            timeLeft = 0;
            gameState = "gameover";
        }
    }
}

function updateBird() {
    if (keys["arrowleft"] || keys["a"]) {
        bird.x -= bird.speed;
        bird.facing = -1;
    }

    if (keys["arrowright"] || keys["d"]) {
        bird.x += bird.speed;
        bird.facing = 1;
    }

    if (keys["arrowup"] || keys["w"]) bird.y -= bird.speed;
    if (keys["arrowdown"] || keys["s"]) bird.y += bird.speed;

    bird.x = Math.max(25, Math.min(W - 25, bird.x));
    bird.y = Math.max(90, Math.min(H - 35, bird.y));

    if (bird.jumping) {
        bird.y += bird.vy;
        bird.vy += 0.35;

        if (bird.y >= 265) {
            bird.y = 265;
            bird.vy = 0;
            bird.jumping = false;
        }
    }
}

function updateGears() {
    if (room !== "treasure" || !chestOpened) return;

    gears.forEach(g => {
        g.angle += g.speed;
        g.x += g.dx;

        if (g.x < 65 || g.x > W - 65) g.dx *= -1;

        if (Math.hypot(bird.x - g.x, bird.y - g.y) < g.r + 17) {
            const now = Date.now();

            if (now - lastHit > 1300) {
                lastHit = now;

                if (shieldActive) {
                    shieldActive = false;
                    shieldUsed = true;
                    showPowerMessage("SHIELD PROTECTED YOU!");
                    burst(bird.x, bird.y, "#55EFFF", 25);
                } else {
                    lives--;
                    burst(bird.x, bird.y, "#FF5252", 15);
                }

                bird.x = 80;
                bird.y = 265;

                if (lives <= 0) {
                    lives = 0;
                    gameState = "gameover";
                }
            }
        }
    });
}

function spawnPowerUp() {
    if (room !== "treasure" || !chestOpened) return;

    const now = Date.now();
    const interval = level === 1 ? 9000 : 13000;

    if (now - lastPowerSpawn < interval) return;
    if (powerUps.length > 0) return;

    lastPowerSpawn = now;

    const types = ["shield", "heart", "star"];
    const type = types[Math.floor(Math.random() * types.length)];

    powerUps.push({
        x: random(100, 700),
        y: random(130, 270),
        type,
        phase: random(0, 6),
        life: 900
    });
}

function updatePowerUps() {
    if (room !== "treasure" || !chestOpened) return;

    spawnPowerUp();

    powerUps.forEach(p => {
        p.life--;

        if (Math.hypot(bird.x - p.x, bird.y - p.y) < 35) {
            if (p.type === "shield") {
                shieldActive = true;
                showPowerMessage("GOLDEN SHIELD ACTIVATED!");
                burst(p.x, p.y, "#55EFFF", 25);
            }

            if (p.type === "heart") {
                if (lives < 5) lives++;
                showPowerMessage("EXTRA HEART +1 LIFE!");
                burst(p.x, p.y, "#FF5B83", 25);
            }

            if (p.type === "star") {
                score += 50;
                showPowerMessage("GOLDEN STAR +50 POINTS!");
                burst(p.x, p.y, "#FFD700", 30);
            }

            p.life = 0;
        }
    });

    powerUps = powerUps.filter(p => p.life > 0);
}

function showPowerMessage(message) {
    powerMessage = message;
    powerMessageTime = Date.now() + 1800;
}

function collectGems() {
    if (room !== "treasure" || !chestOpened) return;

    gems.forEach(g => {
        if (!g.collected && Math.hypot(bird.x - g.x, bird.y - g.y) < 35) {
            g.collected = true;
            gemsCollected++;
            score += 10;
            burst(g.x, g.y, "#FFE66D", 18);
        }
    });

    if (gemsCollected >= 5) {
        if (level === 1) {
            gameState = "levelComplete";
            transitionStartTime = Date.now();
            burst(W / 2, H / 2, "#FFD700", 60);
        } else {
            gameState = "won";
            burst(W / 2, H / 2, "#FFE66D", 100);
        }
    }
}

function burst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
        const angle = random(0, Math.PI * 2);
        const speed = random(1, 4);

        particles.push({
            x, y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: random(25, 55),
            color,
            size: random(2, 5)
        });
    }
}

function updateParticles() {
    particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.025;
        p.life--;
    });

    particles = particles.filter(p => p.life > 0);
}

function drawParticles() {
    particles.forEach(p => {
        ctx.globalAlpha = Math.min(1, p.life / 25);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;
}

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, H);

    if (level === 1) {
        gradient.addColorStop(0, "#38234F");
        gradient.addColorStop(0.55, "#9B633E");
        gradient.addColorStop(1, "#F5B95C");
    } else {
        gradient.addColorStop(0, "#100E3B");
        gradient.addColorStop(0.55, "#40227B");
        gradient.addColorStop(1, "#147C9B");
    }

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    stars.forEach(s => {
        const alpha = 0.4 + Math.sin(animationFrame * 0.04 + s.phase) * 0.35;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = level === 1 ? "#FFE4A3" : "#8EF9FF";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;

    ctx.fillStyle = level === 1 ? "#573B32" : "#152B60";
    ctx.fillRect(0, 310, W, 140);

    ctx.fillStyle = level === 1 ? "#D99B54" : "#31BBD2";
    ctx.fillRect(0, 310, W, 7);

    if (level === 1) {
        ctx.fillStyle = "#FFE6A8";
        ctx.font = "bold 14px Arial";
        ctx.fillText("CLOCKWORK ATTIC", 45, 62);
    } else {
        for (let i = 0; i < 7; i++) {
            const x = 50 + i * 115;
            ctx.fillStyle = "#4FEAFF";
            ctx.globalAlpha = 0.45;
            ctx.beginPath();
            ctx.moveTo(x, 310);
            ctx.lineTo(x + 25, 225 + Math.sin(animationFrame * 0.03 + i) * 12);
            ctx.lineTo(x + 50, 310);
            ctx.fill();
        }

        ctx.globalAlpha = 1;
        ctx.fillStyle = "#B8FAFF";
        ctx.font = "bold 14px Arial";
        ctx.fillText("CRYSTAL TREASURE CAVE", 45, 62);
    }
}

function drawGyroscope() {
    ctx.save();
    ctx.translate(400, 265);
    ctx.rotate(animationFrame * 0.025);

    for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = i === 0 ? "#FFE36E" : i === 1 ? "#63E7FF" : "#F9A7FF";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(0, 0, 35 + i * 7, 23 + i * 7, i * 0.8, 0, Math.PI * 2);
        ctx.stroke();
    }

    ctx.fillStyle = "#FFF1A6";
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "13px Arial";
    ctx.textAlign = "center";
    ctx.fillText(gyroActivated ? "GYROSCOPE ACTIVE ✓" : "GYROSCOPE - PRESS E", 400, 220);
    ctx.textAlign = "left";
}

function drawDoor() {
    const x = 735, y = 225;

    ctx.fillStyle = "#2A1835";
    ctx.fillRect(x - 27, y - 35, 54, 90);

    ctx.fillStyle = doorUnlocked ? "#FFD45D" : "#7B5368";
    ctx.fillRect(x - 21, y - 29, 42, 84);

    ctx.fillStyle = "#FFF2B0";
    ctx.beginPath();
    ctx.arc(x + 12, y + 13, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "12px Arial";
    ctx.textAlign = "center";
    ctx.fillText(doorUnlocked ? "ENTER - E" : "LOCKED", x, y - 45);
    ctx.textAlign = "left";
}

function drawChest() {
    const x = 400, y = 330;

    ctx.fillStyle = "#6B351D";
    ctx.fillRect(x - 38, y - 5, 76, 35);

    ctx.fillStyle = "#F7B72C";
    ctx.fillRect(x - 38, y + 5, 76, 8);

    ctx.fillStyle = "#FFD968";
    ctx.fillRect(x - 5, y + 3, 10, 15);

    if (chestOpened) {
        ctx.fillStyle = "#FFE66D";
        ctx.shadowColor = "#FFD700";
        ctx.shadowBlur = 20;
        ctx.fillRect(x - 32, y - 25, 64, 20);
        ctx.shadowBlur = 0;
    } else {
        ctx.fillStyle = "#9B572C";
        ctx.fillRect(x - 38, y - 18, 76, 22);
    }

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "12px Arial";
    ctx.textAlign = "center";
    ctx.fillText(chestOpened ? "COLLECT 5 GEMS!" : "CHEST - PRESS E", x, y - 35);
    ctx.textAlign = "left";
}

function drawGems() {
    gems.forEach(g => {
        if (g.collected) return;

        const bob = Math.sin(animationFrame * 0.07 + g.phase) * 7;

        ctx.save();
        ctx.translate(g.x, g.y + bob);
        ctx.rotate(animationFrame * 0.02);

        ctx.shadowColor = level === 1 ? "#FFE66D" : "#48F5FF";
        ctx.shadowBlur = 20;

        ctx.fillStyle = level === 1 ? "#FFE66D" : "#55F4FF";
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(11, -3);
        ctx.lineTo(0, 15);
        ctx.lineTo(-11, -3);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    });
}

function drawGear(g) {
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.rotate(g.angle);

    ctx.shadowColor = level === 1 ? "#FFB64D" : "#65EFFF";
    ctx.shadowBlur = 12;

    ctx.fillStyle = level === 1 ? "#EAA13E" : "#45CBEA";

    for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6);
        ctx.fillRect(-5, -g.r - 6, 10, 13);
    }

    ctx.beginPath();
    ctx.arc(0, 0, g.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = level === 1 ? "#60405B" : "#24265F";
    ctx.beginPath();
    ctx.arc(0, 0, g.r * 0.42, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawPowerUps() {
    powerUps.forEach(p => {
        const bob = Math.sin(animationFrame * 0.09 + p.phase) * 6;

        ctx.save();
        ctx.translate(p.x, p.y + bob);

        ctx.shadowBlur = 20;

        if (p.type === "shield") {
            ctx.shadowColor = "#54EFFF";
            ctx.fillStyle = "#54EFFF";
            ctx.beginPath();
            ctx.moveTo(0, -17);
            ctx.lineTo(15, -10);
            ctx.lineTo(12, 8);
            ctx.lineTo(0, 18);
            ctx.lineTo(-12, 8);
            ctx.lineTo(-15, -10);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = "#174E78";
            ctx.font = "bold 13px Arial";
            ctx.fillText("S", -5, 5);
        }

        if (p.type === "heart") {
            ctx.shadowColor = "#FF477E";
            ctx.fillStyle = "#FF477E";
            ctx.font = "30px Arial";
            ctx.textAlign = "center";
            ctx.fillText("♥", 0, 10);
        }

        if (p.type === "star") {
            ctx.shadowColor = "#FFD700";
            ctx.fillStyle = "#FFD700";
            ctx.font = "32px Arial";
            ctx.textAlign = "center";
            ctx.fillText("★", 0, 10);
        }

        ctx.restore();
    });
}

function drawBird() {
    const flap = Math.sin(animationFrame * 0.25) * 5;

    ctx.save();
    ctx.translate(bird.x, bird.y);
    ctx.scale(bird.facing, 1);

    ctx.fillStyle = "#8A4B22";
    ctx.beginPath();
    ctx.moveTo(-12, 5);
    ctx.lineTo(-27, 0);
    ctx.lineTo(-17, 12);
    ctx.fill();

    ctx.fillStyle = "#9B542A";
    ctx.beginPath();
    ctx.ellipse(0, 5, 19, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFE1A5";
    ctx.beginPath();
    ctx.ellipse(4, 11, 11, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#6F351F";
    ctx.beginPath();
    ctx.ellipse(-4, 7 + flap, 10, 7, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#B66A35";
    ctx.beginPath();
    ctx.arc(5, -17, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#E84458";
    ctx.fillRect(-5, -34, 21, 6);

    ctx.beginPath();
    ctx.moveTo(-2, -34);
    ctx.lineTo(4, -45);
    ctx.lineTo(13, -34);
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(11, -19, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#161616";
    ctx.beginPath();
    ctx.arc(13, -19, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFB52E";
    ctx.beginPath();
    ctx.moveTo(18, -14);
    ctx.lineTo(30, -9);
    ctx.lineTo(18, -6);
    ctx.fill();

    ctx.fillStyle = "#E94343";
    ctx.fillRect(-12, 24, 13, 5);
    ctx.fillRect(4, 24, 13, 5);

    if (shieldActive) {
        ctx.strokeStyle = "#55EFFF";
        ctx.lineWidth = 3;
        ctx.shadowColor = "#55EFFF";
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.arc(0, 0, 35, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
    }

    ctx.restore();
}

function drawHUD() {
    ctx.fillStyle = "rgba(12,10,30,0.78)";
    ctx.fillRect(0, 0, W, 43);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 16px Arial";

    ctx.fillText("LEVEL " + level, 18, 27);
    ctx.fillText("SCORE: " + score, 130, 27);
    ctx.fillText("LIVES: " + "❤️".repeat(lives), 270, 27);
    ctx.fillText("TIME: " + timeLeft + "s", 450, 27);
    ctx.fillText("GEMS: " + gemsCollected + "/5", 610, 27);

    ctx.font = "12px Arial";
    ctx.fillStyle = shieldActive ? "#55EFFF" : "#FFFFFF";
    ctx.fillText(shieldActive ? "SHIELD ACTIVE" : "SHIELD: OFF", 690, 60);
}

function drawHint() {
    let message = "";

    if (room === "attic") {
        if (!gyroActivated && near(400, 265, 100)) {
            message = "Press E to activate Gyroscope";
        } else if (gyroActivated && near(735, 265, 110)) {
            message = "Press E to enter the door";
        } else if (!gyroActivated) {
            message = "Find the Gyroscope!";
        } else {
            message = "The door is unlocked!";
        }
    } else if (!chestOpened && near(400, 330, 100)) {
        message = "Press E to open the chest";
    } else if (!chestOpened) {
        message = "Find the Treasure Chest!";
    } else {
        message = "Collect gems and special power-ups!";
    }

    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.fillRect(225, 405, 350, 30);

    ctx.fillStyle = "#FFE9A3";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    ctx.fillText(message, 400, 425);
    ctx.textAlign = "left";

    if (Date.now() < powerMessageTime) {
        ctx.fillStyle = "rgba(0,0,0,0.75)";
        ctx.fillRect(230, 75, 340, 38);

        ctx.fillStyle = "#FFE66D";
        ctx.font = "bold 15px Arial";
        ctx.textAlign = "center";
        ctx.fillText(powerMessage, 400, 99);
        ctx.textAlign = "left";
    }
}

function drawOverlay(title, subtitle, color) {
    ctx.fillStyle = "rgba(5,5,25,0.83)";
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";
    ctx.shadowColor = color;
    ctx.shadowBlur = 20;

    ctx.fillStyle = color;
    ctx.font = "bold 38px Arial";
    ctx.fillText(title, W / 2, 190);

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "20px Arial";
    ctx.fillText(subtitle, W / 2, 240);

    ctx.textAlign = "left";
}

function update() {
    if (gameState !== "playing") return;

    updateTimer();

    if (gameState !== "playing") return;

    updateBird();
    updateGears();
    updatePowerUps();
    collectGems();
}

function draw() {
    animationFrame++;

    drawBackground();

    if (room === "attic") {
        drawGyroscope();
        drawDoor();
    } else {
        drawChest();

        if (chestOpened) {
            drawGems();
            gears.forEach(drawGear);
            drawPowerUps();
        }
    }

    drawBird();
    drawParticles();

    if (gameState === "playing") {
        drawHUD();
        drawHint();
    }

    if (gameState === "levelComplete") {
        drawOverlay(
            "LEVEL 1 COMPLETED!",
            "Welcome to the Crystal Treasure Cave...",
            "#FFE66D"
        );

        if (Date.now() - transitionStartTime >= 2000) {
            level = 2;
            resetLevel();
            gameState = "playing";
        }
    }

    if (gameState === "won") {
        drawOverlay(
            "YOU WIN!",
            "GAME COMPLETED! FINAL SCORE: " + score,
            "#68FFF2"
        );
    }

    if (gameState === "gameover") {
        drawOverlay(
            "GAME OVER!",
            "Final Score: " + score + " | Click RESTART",
            "#FF6969"
        );
    }
}

function gameLoop() {
    update();
    updateParticles();
    draw();
    requestAnimationFrame(gameLoop);
}

makeStars();
makeGears();
makeGems();
gameLoop();
