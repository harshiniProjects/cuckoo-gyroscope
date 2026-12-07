
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const instructionButton = document.getElementById("instructionButton");
const instructionBox = document.getElementById("instructionBox");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");

canvas.width = 800;
canvas.height = 450;

let running = false;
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
let levelTransition = false;
let gameWon = false;

let keys = {};
let lastHit = 0;
let particles = [];

const bird = {
    x: 65,
    y: 330,
    width: 48,
    height: 48,
    speed: 3.2,
    facing: 1,
    moving: false,
    jump: 0
};

let gears = [];

const gyro = { x: 400, y: 265 };
const door = { x: 735, y: 265 };
const chest = { x: 400, y: 330 };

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
    if (level === 1) {
        gears = [
            { x: 235, y: 275, r: 23, speed: 1.1, range: 65, start: 235, angle: 0 },
            { x: 560, y: 190, r: 19, speed: 1.3, range: 75, start: 560, angle: 0 }
        ];
    } else {
        gears = [
            { x: 200, y: 260, r: 23, speed: 1.8, range: 100, start: 200, angle: 0 },
            { x: 370, y: 180, r: 20, speed: 2, range: 80, start: 370, angle: 0 },
            { x: 560, y: 280, r: 25, speed: 2.2, range: 110, start: 560, angle: 0 },
            { x: 650, y: 160, r: 17, speed: 1.8, range: 60, start: 650, angle: 0 }
        ];
    }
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

    makeGems();
    makeGears();

    lives = 3;
    timeLeft = 60;
    lastTimer = Date.now();
}

function startGame() {
    level = 1;
    score = 0;
    gameWon = false;
    levelTransition = false;

    resetLevel();

    gameState = "playing";
    running = true;

    if (homeScreen) homeScreen.classList.add("hidden");
    if (gameScreen) gameScreen.classList.remove("hidden");
}

startButton?.addEventListener("click", startGame);

instructionButton?.addEventListener("click", () => {
    instructionBox?.classList.toggle("hidden");
});

restartButton?.addEventListener("click", () => {
    startGame();
});

document.addEventListener("keydown", (e) => {
    keys[e.key.toLowerCase()] = true;

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
    }

    if (e.key.toLowerCase() === "e") {
        interact();
    }

    if (e.key === " " && gameState === "playing") {
        bird.jump = 12;
    }

    if (gameState === "won" && e.key === "Enter") {
        startGame();
    }
});

document.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});

function distance(ax, ay, bx, by) {
    return Math.hypot(ax - bx, ay - by);
}

function interact() {
    if (gameState !== "playing" || levelTransition) return;

    const bx = bird.x + 24;
    const by = bird.y + 24;

    if (room === "attic") {
        if (distance(bx, by, gyro.x, gyro.y) < 90 && !gyroActivated) {
            gyroActivated = true;
            doorUnlocked = true;
            createParticles(gyro.x, gyro.y, "#55f5ff", 25);
            return;
        }

        if (distance(bx, by, door.x, door.y) < 90 && doorUnlocked) {
            room = "treasure";
            bird.x = 70;
            bird.y = 340;
            createParticles(door.x, door.y, "#ffd45c", 20);
            return;
        }
    }

    if (room === "treasure") {
        if (distance(bx, by, chest.x, chest.y) < 90 && !chestOpened) {
            chestOpened = true;
            createParticles(chest.x, chest.y, "#ffcc44", 25);
        }
    }
}

function completeLevelOne() {
    if (levelTransition || gameState !== "playing") return;

    levelTransition = true;
    transitionStartTime = Date.now();
    gameState = "levelComplete";
}

function startLevelTwo() {
    level = 2;
    levelTransition = false;
    gameState = "playing";
    resetLevel();
}

function completeLevelTwo() {
    levelTransition = false;
    gameWon = true;
    gameState = "won";
}

function updateTimer() {
    if (gameState !== "playing" || levelTransition) return;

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
    if (gameState !== "playing" || levelTransition) return;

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
    if (gameState !== "playing" || room !== "treasure" || !chestOpened) return;

    gears.forEach(g => {
        g.x += g.speed;

        if (Math.abs(g.x - g.start) > g.range) {
            g.speed *= -1;
        }

        g.angle += 0.07;

        const bx = bird.x + 24;
        const by = bird.y + 24;

        if (
            distance(bx, by, g.x, g.y) < g.r + 17 &&
            Date.now() - lastHit > 1300
        ) {
            lives--;
            lastHit = Date.now();
            createParticles(bx, by, "#ff5555", 12);

            bird.x = 65;
            bird.y = 330;

            if (lives <= 0) {
                gameState = "gameover";
            }
        }
    });
}

function collectGems() {
    if (room !== "treasure" || !chestOpened || gameState !== "playing") return;

    gems.forEach(g => {
        if (!g.collected && distance(bird.x + 24, bird.y + 24, g.x, g.y) < 32) {
            g.collected = true;
            gemsCollected++;
            score += 10;
            createParticles(g.x, g.y, "#52f5ff", 15);

            if (gemsCollected >= 5) {
                if (level === 1) {
                    completeLevelOne();
                } else {
                    completeLevelTwo();
                }
            }
        }
    });
}

function createParticles(x, y, color, amount) {
    for (let i = 0; i < amount; i++) {
        particles.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6,
            life: 35,
            color
        });
    }
}

function updateParticles() {
    particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
    });

    particles = particles.filter(p => p.life > 0);
}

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

    // Wall decorations
    for (let i = 0; i < 800; i += 80) {
        ctx.fillStyle = "rgba(255,255,255,0.035)";
        ctx.fillRect(i, 0, 2, 365);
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

    // Decorative lights
    for (let i = 0; i < 8; i++) {
        const x = 45 + i * 105;

        ctx.fillStyle = "rgba(255,220,120,0.08)";
        ctx.beginPath();
        ctx.arc(x, 100, 35, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffdf8a";
        ctx.beginPath();
        ctx.arc(x, 100, 4, 0, Math.PI * 2);
        ctx.fill();
    }

    if (room === "treasure") {
        for (let i = 0; i < 7; i++) {
            const x = 60 + i * 110;

            ctx.fillStyle = "rgba(105,220,255,0.13)";
            ctx.beginPath();
            ctx.moveTo(x, 405);
            ctx.lineTo(x + 20, 190);
            ctx.lineTo(x + 42, 405);
            ctx.fill();
        }
    }
}

function drawGyroscope() {
    ctx.save();
    ctx.translate(gyro.x, gyro.y);

    ctx.shadowBlur = gyroActivated ? 30 : 12;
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
    if (!gyroActivated) drawText("Press E", gyro.x, gyro.y + 83, 12, "#ffe18a");
    else drawText("ACTIVATED!", gyro.x, gyro.y + 83, 12, "#6fffff");
}

function drawDoor() {
    ctx.save();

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

    if (!doorUnlocked) {
        drawText("LOCKED", 735, 175, 12, "#ffb1a7");
    } else {
        drawText("OPEN", 735, 175, 12, "#9dffdf");
        ctx.fillStyle = "rgba(255,220,100,0.16)";
        ctx.fillRect(690, 190, 15, 215);
    }

    ctx.restore();
}

function drawChest() {
    ctx.save();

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
        ctx.shadowBlur = 25;
        ctx.beginPath();
        ctx.arc(chest.x, chest.y - 35, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    } else {
        drawText("Press E", chest.x, chest.y + 50, 12, "#ffe7a3");
    }

    ctx.restore();
}

function drawGems() {
    gems.forEach(g => {
        if (g.collected || !chestOpened) return;

        const bob = Math.sin(Date.now() / 180 + g.x) * 5;

        ctx.save();
        ctx.translate(g.x, g.y + bob);
        ctx.rotate(Math.sin(Date.now() / 400) * 0.15);

        ctx.shadowColor = "#56eaff";
        ctx.shadowBlur = 20;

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
    ctx.shadowBlur = 12;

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
    const bob = bird.moving ? Math.sin(Date.now() / 65) * 3 : Math.sin(Date.now() / 250) * 2;

    ctx.save();
    ctx.translate(bird.x + 24, bird.y + 24 + bob);
    ctx.scale(bird.facing, 1);

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 23, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tail feathers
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

    // Wing
    ctx.save();
    ctx.translate(-4, 0);
    ctx.rotate(Math.sin(Date.now() / 90) * 0.35);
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

function drawHUD() {
    ctx.fillStyle = "rgba(10,10,25,0.78)";
    ctx.fillRect(0, 0, 800, 48);

    drawText("LEVEL " + level, 75, 30, 18, "#ffdc76");
    drawText("SCORE: " + score, 220, 30, 17, "#ffffff");
    drawText("LIVES: " + "❤️".repeat(Math.max(0, lives)), 410, 30, 16, "#ff9ca8");

    const timerColor = timeLeft <= 10 ? "#ff5c5c" : "#ffffff";
    drawText("TIME: " + timeLeft + "s", 620, 30, 18, timerColor);

    drawText(room === "attic" ? "CLOCKWORK ATTIC" : "TREASURE ROOM", 400, 435, 13, "#ffe6a2");
}

function drawText(text, x, y, size, color) {
    ctx.save();
    ctx.font = `bold ${size}px Arial`;
    ctx.textAlign = "center";
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
}

function drawParticles() {
    particles.forEach(p => {
        ctx.globalAlpha = Math.max(0, p.life / 35);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;
}

function drawInteractionHint() {
    if (gameState !== "playing" || levelTransition) return;

    let message = "";

    if (room === "attic" && !gyroActivated &&
        distance(bird.x + 24, bird.y + 24, gyro.x, gyro.y) < 95) {
        message = "Press E to activate Gyroscope";
    } else if (room === "attic" && doorUnlocked &&
        distance(bird.x + 24, bird.y + 24, door.x, door.y) < 100) {
        message = "Press E to enter Treasure Room";
    } else if (room === "treasure" && !chestOpened &&
        distance(bird.x + 24, bird.y + 24, chest.x, chest.y) < 100) {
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

    ctx.textAlign = "center";
    ctx.shadowColor = "#ffdc55";
    ctx.shadowBlur = 25;

    ctx.fillStyle = "#ffdf65";
    ctx.font = "bold 43px Arial";
    ctx.fillText("LEVEL 1 COMPLETED!", 400, 190);

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 23px Arial";
    ctx.fillText("Get Ready for Level 2!", 400, 245);

    ctx.font = "45px Arial";
    ctx.fillText("🎉 🐦 🎉", 400, 320);
}

function drawVictoryScreen() {
    ctx.fillStyle = "rgba(7,8,28,0.93)";
    ctx.fillRect(0, 0, 800, 450);

    ctx.textAlign = "center";

    ctx.shadowColor = "#ffd84c";
    ctx.shadowBlur = 30;

    ctx.fillStyle = "#ffe36b";
    ctx.font = "bold 58px Arial";
    ctx.fillText("YOU WIN!", 400, 150);

    ctx.shadowBlur = 0;

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 32px Arial";
    ctx.fillText("GAME COMPLETED!", 400, 215);

    ctx.font = "24px Arial";
    ctx.fillStyle = "#9effed";
    ctx.fillText("Amazing Cuckoo Adventure!", 400, 270);

    ctx.font = "42px Arial";
    ctx.fillText("🏆 🐦 💎", 400, 330);

    ctx.fillStyle = "#ffdf75";
    ctx.font = "bold 18px Arial";
    ctx.fillText("Click Restart to Play Again", 400, 390);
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

    if (gameState === "levelComplete") {
        if (Date.now() - transitionStartTime >= 2000) {
            startLevelTwo();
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
