
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 450;

const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const instructionButton = document.getElementById("instructionButton");
const instructionBox = document.getElementById("instructionBox");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");

let gameState = "home";
let level = 1;
let room = "attic";

let score = 0;
let lives = 3;
let timeLeft = 60;
let lastTimer = 0;

let gyroActivated = false;
let doorUnlocked = false;
let chestOpened = false;

let gemsCollected = 0;
let gems = [];

let transitionStartTime = 0;
let gameWon = false;

let keys = {};
let lastHit = 0;

let particles = [];
let fireworks = [];
let stars = [];

const bird = {
    x: 65,
    y: 330,
    speed: 3.2,
    facing: 1,
    moving: false,
    jump: 0
};

let gears = [];

const gyro = { x: 400, y: 265 };
const door = { x: 735, y: 265 };
const chest = { x: 400, y: 330 };

function random(min, max) {
    return Math.random() * (max - min) + min;
}

function makeGems() {
    gems = [
        { x: 175, y: 145, collected: false },
        { x: 320, y: 220, collected: false },
        { x: 490, y: 150, collected: false },
        { x: 610, y: 275, collected: false },
        { x: 400, y: 370, collected: false }
    ];
}

function makeGears() {
    gears = level === 1
        ? [
            { x: 235, y: 275, r: 23, speed: 1.1, range: 65, start: 235, angle: 0 },
            { x: 560, y: 190, r: 19, speed: 1.3, range: 75, start: 560, angle: 0 }
        ]
        : [
            { x: 200, y: 260, r: 23, speed: 1.8, range: 100, start: 200, angle: 0 },
            { x: 370, y: 180, r: 20, speed: 2, range: 80, start: 370, angle: 0 },
            { x: 560, y: 280, r: 25, speed: 2.2, range: 110, start: 560, angle: 0 },
            { x: 650, y: 160, r: 17, speed: 1.8, range: 60, start: 650, angle: 0 }
        ];
}

function resetLevel() {
    room = "attic";
    gyroActivated = false;
    doorUnlocked = false;
    chestOpened = false;
    gemsCollected = 0;

    bird.x = 65;
    bird.y = 330;
    bird.jump = 0;

    lives = 3;
    timeLeft = 60;
    lastTimer = Date.now();
    lastHit = 0;

    makeGems();
    makeGears();
}

function startGame() {
    level = 1;
    score = 0;
    gameWon = false;
    particles = [];
    fireworks = [];

    resetLevel();

    gameState = "playing";

    if (homeScreen) homeScreen.classList.add("hidden");
    if (gameScreen) gameScreen.classList.remove("hidden");
}

startButton?.addEventListener("click", startGame);

restartButton?.addEventListener("click", startGame);

instructionButton?.addEventListener("click", () => {
    instructionBox?.classList.toggle("hidden");
});

document.addEventListener("keydown", e => {
    keys[e.key.toLowerCase()] = true;

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
    }

    if (e.key.toLowerCase() === "e") interact();

    if (e.key === " " && gameState === "playing") {
        bird.jump = 12;
    }

    if (gameState === "won" && e.key === "Enter") {
        startGame();
    }
});

document.addEventListener("keyup", e => {
    keys[e.key.toLowerCase()] = false;
});

function distance(ax, ay, bx, by) {
    return Math.hypot(ax - bx, ay - by);
}

function interact() {
    if (gameState !== "playing") return;

    const bx = bird.x + 24;
    const by = bird.y + 24;

    if (room === "attic") {
        if (!gyroActivated && distance(bx, by, gyro.x, gyro.y) < 90) {
            gyroActivated = true;
            doorUnlocked = true;
            createBurst(gyro.x, gyro.y, "#5df7ff", 35);
            return;
        }

        if (doorUnlocked && distance(bx, by, door.x, door.y) < 90) {
            room = "treasure";
            bird.x = 70;
            bird.y = 340;
            createBurst(door.x, door.y, "#ffd45c", 30);
            return;
        }
    }

    if (room === "treasure" && !chestOpened &&
        distance(bx, by, chest.x, chest.y) < 90) {
        chestOpened = true;
        createBurst(chest.x, chest.y, "#ffdf60", 35);
    }
}

function updateTimer() {
    if (gameState !== "playing") return;

    const now = Date.now();

    if (now - lastTimer >= 1000) {
        timeLeft--;
        lastTimer = now;
    }

    if (timeLeft <= 0) {
        timeLeft = 0;
        gameState = "gameover";
    }
}

function updateBird() {
    bird.moving = false;

    if (keys["arrowleft"] || keys["a"]) {
        bird.x -= bird.speed;
        bird.facing = -1;
        bird.moving = true;
    }

    if (keys["arrowright"] || keys["d"]) {
        bird.x += bird.speed;
        bird.facing = 1;
        bird.moving = true;
    }

    if (keys["arrowup"] || keys["w"]) {
        bird.y -= bird.speed;
        bird.moving = true;
    }

    if (keys["arrowdown"] || keys["s"]) {
        bird.y += bird.speed;
        bird.moving = true;
    }

    if (bird.jump > 0) {
        bird.y -= bird.jump;
        bird.jump -= 0.7;
    }

    bird.x = Math.max(5, Math.min(750, bird.x));
    bird.y = Math.max(75, Math.min(390, bird.y));
}

function updateGears() {
    if (room !== "treasure" || !chestOpened) return;

    gears.forEach(g => {
        g.x += g.speed;

        if (Math.abs(g.x - g.start) > g.range) {
            g.speed *= -1;
        }

        g.angle += 0.07;

        if (distance(bird.x + 24, bird.y + 24, g.x, g.y) < g.r + 17 &&
            Date.now() - lastHit > 1300) {

            lives--;
            lastHit = Date.now();

            createBurst(bird.x + 24, bird.y + 24, "#ff5656", 20);

            bird.x = 65;
            bird.y = 330;

            if (lives <= 0) {
                gameState = "gameover";
            }
        }
    });
}

function collectGems() {
    if (room !== "treasure" || !chestOpened) return;

    gems.forEach(g => {
        if (!g.collected && distance(bird.x + 24, bird.y + 24, g.x, g.y) < 32) {
            g.collected = true;
            gemsCollected++;
            score += 10;

            createBurst(g.x, g.y, "#58f5ff", 30);

            if (gemsCollected === 5) {
                if (level === 1) {
                    gameState = "levelComplete";
                    transitionStartTime = Date.now();
                    createFireworks();
                } else {
                    gameState = "won";
                    gameWon = true;
                    createFireworks();
                }
            }
        }
    });
}

// Sparkle particles
function createBurst(x, y, color, amount) {
    for (let i = 0; i < amount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = random(1, 5);

        particles.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: random(25, 45),
            maxLife: 45,
            size: random(2, 5),
            color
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
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = p.color;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
}

// Fireworks
function createFireworks() {
    for (let i = 0; i < 6; i++) {
        const x = random(100, 700);
        const y = random(80, 260);
        const color = ["#ffdf55", "#5df7ff", "#ff65b8", "#a78bfa"][i % 4];

        for (let j = 0; j < 28; j++) {
            const angle = Math.PI * 2 * j / 28;
            const speed = random(1.5, 4);

            fireworks.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 55,
                color
            });
        }
    }
}

function updateFireworks() {
    fireworks.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.035;
        p.life--;
    });

    fireworks = fireworks.filter(p => p.life > 0);

    if (gameState === "won" && fireworks.length < 15) {
        createFireworks();
    }
}

function drawFireworks() {
    fireworks.forEach(p => {
        ctx.globalAlpha = Math.max(0, p.life / 55);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 15;

        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
}

// Background
function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, 450);

    if (room === "attic") {
        gradient.addColorStop(0, "#25163e");
        gradient.addColorStop(0.65, "#49305b");
        gradient.addColorStop(1, "#171326");
    } else {
        gradient.addColorStop(0, "#101b49");
        gradient.addColorStop(0.65, "#34216b");
        gradient.addColorStop(1, "#101126");
    }

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 450);

    // Magical floating lights
    for (let i = 0; i < 18; i++) {
        const x = (i * 83 + Date.now() / 35) % 800;
        const y = 65 + (i * 41) % 300 + Math.sin(Date.now() / 600 + i) * 10;

        ctx.fillStyle = room === "attic"
            ? "rgba(255,220,130,0.16)"
            : "rgba(100,235,255,0.2)";

        ctx.beginPath();
        ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
    }

    // Floor
    ctx.fillStyle = room === "attic" ? "#49301f" : "#25204c";
    ctx.fillRect(0, 405, 800, 45);

    ctx.strokeStyle = "rgba(255,210,120,0.2)";
    ctx.lineWidth = 2;

    for (let i = 0; i < 800; i += 60) {
        ctx.beginPath();
        ctx.moveTo(i, 405);
        ctx.lineTo(i, 450);
        ctx.stroke();
    }

    // Ambient lights
    for (let i = 0; i < 8; i++) {
        const x = 45 + i * 105;
        const glow = 20 + Math.sin(Date.now() / 400 + i) * 6;

        ctx.fillStyle = room === "attic"
            ? "rgba(255,220,120,0.08)"
            : "rgba(100,220,255,0.08)";

        ctx.beginPath();
        ctx.arc(x, 100, glow, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawGyroscope() {
    ctx.save();
    ctx.translate(gyro.x, gyro.y);

    ctx.shadowBlur = 25;
    ctx.shadowColor = gyroActivated ? "#4dffff" : "#d59bff";

    for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate(Date.now() / 1000 * (i % 2 ? -1 : 1) + i);

        ctx.strokeStyle = ["#f4c15d", "#64e9ff", "#d49aff"][i];
        ctx.lineWidth = 7;

        ctx.beginPath();
        ctx.ellipse(0, 0, 43 - i * 7, 20 + i * 8, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.restore();
    }

    ctx.shadowBlur = 0;
    ctx.fillStyle = gyroActivated ? "#aaffff" : "#ffdb79";

    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    drawText("GYROSCOPE", gyro.x, gyro.y + 65, 13, "#ffffff");
    drawText(gyroActivated ? "ACTIVATED!" : "Press E", gyro.x, gyro.y + 83, 12, "#ffe18a");
}

function drawDoor() {
    ctx.fillStyle = "#57351f";
    ctx.fillRect(705, 190, 60, 215);

    ctx.strokeStyle = "#dba64e";
    ctx.lineWidth = 5;
    ctx.strokeRect(705, 190, 60, 215);

    ctx.fillStyle = doorUnlocked ? "#6b3f87" : "#292238";
    ctx.fillRect(713, 198, 44, 207);

    ctx.fillStyle = doorUnlocked ? "#ffe07a" : "#777";
    ctx.beginPath();
    ctx.arc(746, 300, 5, 0, Math.PI * 2);
    ctx.fill();

    drawText(doorUnlocked ? "OPEN" : "LOCKED", 735, 175, 12,
        doorUnlocked ? "#9dffdf" : "#ffb1a7");
}

function drawChest() {
    ctx.fillStyle = "#7c421d";
    ctx.fillRect(chest.x - 48, chest.y - 23, 96, 55);

    ctx.fillStyle = "#e2ad43";
    ctx.fillRect(chest.x - 48, chest.y - 23, 96, 10);

    ctx.strokeStyle = "#ffda75";
    ctx.lineWidth = 3;
    ctx.strokeRect(chest.x - 48, chest.y - 23, 96, 55);

    ctx.fillStyle = "#ffd45a";
    ctx.fillRect(chest.x - 7, chest.y - 5, 14, 18);

    if (chestOpened) {
        ctx.fillStyle = "#fff0a0";
        ctx.shadowColor = "#ffdb57";
        ctx.shadowBlur = 30;

        ctx.beginPath();
        ctx.arc(chest.x, chest.y - 35, 28, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
    } else {
        drawText("Press E", chest.x, chest.y + 50, 12, "#ffe7a3");
    }
}

function drawGems() {
    gems.forEach(g => {
        if (g.collected || !chestOpened) return;

        const bob = Math.sin(Date.now() / 180 + g.x) * 5;

        ctx.save();
        ctx.translate(g.x, g.y + bob);
        ctx.rotate(Math.sin(Date.now() / 400) * 0.15);

        ctx.shadowColor = "#56eaff";
        ctx.shadowBlur = 22;

        ctx.fillStyle = "#54f4ff";
        ctx.beginPath();
        ctx.moveTo(0, -16);
        ctx.lineTo(13, -5);
        ctx.lineTo(9, 13);
        ctx.lineTo(-9, 13);
        ctx.lineTo(-13, -5);
        ctx.closePath();
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();
    });
}

function drawGear(g) {
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.rotate(g.angle);

    ctx.shadowColor = "#ff9d50";
    ctx.shadowBlur = 17;

    ctx.fillStyle = "#d88b42";

    for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6);
        ctx.fillRect(-5, -g.r - 7, 10, 15);
    }

    ctx.beginPath();
    ctx.arc(0, 0, g.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#573c54";
    ctx.beginPath();
    ctx.arc(0, 0, g.r * 0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#ffd28a";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.restore();
}

function drawBird() {
    const bob = bird.moving
        ? Math.sin(Date.now() / 65) * 3
        : Math.sin(Date.now() / 250) * 2;

    ctx.save();
    ctx.translate(bird.x + 24, bird.y + 24 + bob);
    ctx.scale(bird.facing, 1);

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 23, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tail
    ctx.fillStyle = "#168f9f";
    for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(-19, 9 + i * 4, 15, 5, -0.25, 0, Math.PI * 2);
        ctx.fill();
    }

    // Body
    ctx.fillStyle = "#20c5bd";
    ctx.beginPath();
    ctx.ellipse(0, 5, 23, 21, 0, 0, Math.PI * 2);
    ctx.fill();

    // Belly
    ctx.fillStyle = "#fff0d4";
    ctx.beginPath();
    ctx.ellipse(4, 11, 13, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animated wing
    ctx.save();
    ctx.translate(-4, 0);
    ctx.rotate(Math.sin(Date.now() / 65) * (bird.moving ? 0.8 : 0.3));
    ctx.fillStyle = "#138c9c";

    ctx.beginPath();
    ctx.ellipse(0, 5, 15, 8, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Head
    ctx.fillStyle = "#26d2c7";
    ctx.beginPath();
    ctx.arc(6, -17, 17, 0, Math.PI * 2);
    ctx.fill();

    // Crest
    ctx.fillStyle = "#ff5e65";
    ctx.beginPath();
    ctx.moveTo(-1, -32);
    ctx.lineTo(3, -44);
    ctx.lineTo(10, -33);
    ctx.lineTo(15, -43);
    ctx.lineTo(19, -30);
    ctx.fill();

    // Eye
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(13, -19, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#17233a";
    ctx.beginPath();
    ctx.arc(15, -19, 3, 0, Math.PI * 2);
    ctx.fill();

    // Beak
    ctx.fillStyle = "#ff9e32";
    ctx.beginPath();
    ctx.moveTo(21, -13);
    ctx.lineTo(36, -8);
    ctx.lineTo(21, -4);
    ctx.closePath();
    ctx.fill();

    // Scarf
    ctx.fillStyle = "#ff5575";
    ctx.fillRect(-7, -3, 17, 5);

    // Feet
    ctx.strokeStyle = "#ff9b38";
    ctx.lineWidth = 3;

    for (let i = -1; i <= 1; i += 2) {
        ctx.beginPath();
        ctx.moveTo(i * 8, 21);
        ctx.lineTo(i * 8, 27);
        ctx.lineTo(i * 13, 27);
        ctx.stroke();
    }

    ctx.restore();
}

function drawText(text, x, y, size, color) {
    ctx.save();
    ctx.font = `bold ${size}px Arial`;
    ctx.textAlign = "center";
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
}

function drawHUD() {
    ctx.fillStyle = "rgba(10,10,25,0.78)";
    ctx.fillRect(0, 0, 800, 48);

    drawText("LEVEL " + level, 75, 30, 18, "#ffdc76");
    drawText("SCORE: " + score, 220, 30, 17, "#ffffff");
    drawText("LIVES: " + "❤️".repeat(Math.max(0, lives)), 410, 30, 16, "#ff9ca8");

    drawText("TIME: " + timeLeft + "s", 620, 30, 18,
        timeLeft <= 10 ? "#ff5c5c" : "#ffffff");

    drawText(room === "attic" ? "CLOCKWORK ATTIC" : "TREASURE ROOM",
        400, 435, 13, "#ffe6a2");
}

function drawInteractionHint() {
    if (gameState !== "playing") return;

    const bx = bird.x + 24;
    const by = bird.y + 24;
    let message = "";

    if (room === "attic" && !gyroActivated &&
        distance(bx, by, gyro.x, gyro.y) < 95) {
        message = "Press E to activate Gyroscope";
    } else if (room === "attic" && doorUnlocked &&
        distance(bx, by, door.x, door.y) < 100) {
        message = "Press E to enter Treasure Room";
    } else if (room === "treasure" && !chestOpened &&
        distance(bx, by, chest.x, chest.y) < 100) {
        message = "Press E to open Treasure Chest";
    }

    if (message) {
        ctx.fillStyle = "rgba(0,0,0,0.75)";
        ctx.fillRect(210, 55, 380, 35);
        drawText(message, 400, 78, 15, "#fff0a3");
    }
}

function drawCompletionScreen() {
    ctx.fillStyle = "rgba(9,8,30,0.88)";
    ctx.fillRect(0, 0, 800, 450);

    drawText("LEVEL 1 COMPLETED!", 400, 190, 43, "#ffdf65");
    drawText("Get Ready for Level 2!", 400, 245, 23, "#ffffff");
    drawText("🎉 🐦 🎉", 400, 320, 45, "#ffffff");

    drawFireworks();
}

function drawVictoryScreen() {
    ctx.fillStyle = "rgba(7,8,28,0.91)";
    ctx.fillRect(0, 0, 800, 450);

    drawText("YOU WIN!", 400, 150, 58, "#ffe36b");
    drawText("GAME COMPLETED!", 400, 215, 32, "#ffffff");
    drawText("Amazing Cuckoo Adventure!", 400, 270, 24, "#9effed");
    drawText("🏆 🐦 💎", 400, 330, 42, "#ffffff");
    drawText("Click Restart to Play Again", 400, 390, 18, "#ffdf75");

    drawFireworks();
}

function drawGameOver() {
    ctx.fillStyle = "rgba(8,8,25,0.9)";
    ctx.fillRect(0, 0, 800, 450);

    drawText("GAME OVER!", 400, 190, 48, "#ff6868");
    drawText("Your Score: " + score, 400, 245, 25, "#ffffff");
    drawText("Click Restart to Try Again", 400, 300, 20, "#ffdf78");
}

function update() {
    updateParticles();
    updateFireworks();

    if (gameState === "levelComplete") {
        if (Date.now() - transitionStartTime >= 2000) {
            level = 2;
            resetLevel();
            gameState = "playing";
        }
        return;
    }

    if (gameState !== "playing") return;

    updateTimer();

    if (gameState !== "playing") return;

    updateBird();
    updateGears();
    collectGems();
}

function draw() {
    drawBackground();

    if (room === "attic") {
        drawGyroscope();
        drawDoor();
    } else {
        drawChest();
        drawGems();

        if (chestOpened) {
            gears.forEach(drawGear);
        }
    }

    drawBird();
    drawParticles();

    if (gameState === "playing" || gameState === "levelComplete") {
        drawHUD();
        drawInteractionHint();
    }

    if (gameState === "levelComplete") {
        drawCompletionScreen();
    }

    if (gameState === "won") {
        drawVictoryScreen();
    }

    if (gameState === "gameover") {
        drawGameOver();
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();
