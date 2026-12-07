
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
let gameOver = false;
let victory = false;

let level = 1;
let score = 0;
let lives = 3;
let timeLeft = 60;

let room = "attic";
let gyroActivated = false;
let doorUnlocked = false;
let chestOpened = false;

let gems = [];
let obstacles = [];
let particles = [];
let sparkles = [];

let message = "Explore the attic!";
let messageUntil = 0;

let lastTimer = 0;
let lastHit = 0;
let shieldUntil = 0;

let facing = 1;
let animationFrame = 0;
let jumpHeight = 0;
let jumpVelocity = 0;

const keys = {};

const player = {
    x: 65,
    y: 330,
    w: 34,
    h: 48,
    speed: 3.5
};

const gyro = { x: 400, y: 270 };
const door = { x: 735, y: 265 };
const chest = { x: 400, y: 325 };

function showMessage(text) {
    message = text;
    messageUntil = Date.now() + 2200;
}

function createGems() {
    const positions = level === 1
        ? [[130, 100], [280, 180], [520, 100], [650, 350], [400, 200]]
        : [[100, 90], [260, 130], [480, 90], [680, 180], [400, 370]];

    gems = positions.map(([x, y]) => ({
        x, y, collected: false,
        phase: Math.random() * Math.PI * 2
    }));
}

function createObstacles() {
    const positions = level === 1
        ? [
            { x: 220, y: 250, r: 19, speed: 1.1, range: 70 },
            { x: 580, y: 220, r: 19, speed: -1, range: 65 }
        ]
        : [
            { x: 170, y: 190, r: 20, speed: 1.8, range: 85 },
            { x: 320, y: 260, r: 18, speed: -1.7, range: 70 },
            { x: 480, y: 170, r: 20, speed: 2, range: 90 },
            { x: 620, y: 280, r: 18, speed: -1.9, range: 75 },
            { x: 400, y: 100, r: 16, speed: 1.6, range: 55 }
        ];

    obstacles = positions.map(o => ({
        ...o,
        startX: o.x,
        angle: 0
    }));
}

function createSparkles() {
    sparkles = Array.from({ length: 55 }, () => ({
        x: Math.random() * 800,
        y: Math.random() * 450,
        size: Math.random() * 2.5 + 0.5,
        speed: Math.random() * 0.6 + 0.2,
        alpha: Math.random()
    }));
}

function resetGame() {
    level = 1;
    score = 0;
    lives = 3;
    timeLeft = 60;

    room = "attic";
    gyroActivated = false;
    doorUnlocked = false;
    chestOpened = false;

    gameOver = false;
    victory = false;

    player.x = 65;
    player.y = 330;

    jumpHeight = 0;
    jumpVelocity = 0;

    shieldUntil = 0;
    lastHit = 0;

    createGems();
    createObstacles();
    createSparkles();

    lastTimer = Date.now();
    showMessage("Find the gyroscope!");
}

function startGame() {
    if (running) return;

    homeScreen?.classList.add("hidden");
    gameScreen?.classList.remove("hidden");

    resetGame();
    running = true;
    requestAnimationFrame(gameLoop);
}

instructionButton?.addEventListener("click", () => {
    instructionBox?.classList.toggle("hidden");
});

startButton?.addEventListener("click", startGame);

restartButton?.addEventListener("click", () => {
    resetGame();
});

window.addEventListener("keydown", (e) => {
    keys[e.key.toLowerCase()] = true;

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
    }

    if (e.key.toLowerCase() === "e" && running && !gameOver && !victory) {
        interact();
    }

    if (e.code === "Space" && jumpHeight === 0 && running && !gameOver && !victory) {
        jumpVelocity = 8;
    }
});

window.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});

function interact() {
    if (room === "attic") {
        if (!gyroActivated && distance(player.x, player.y, gyro.x, gyro.y) < 85) {
            gyroActivated = true;
            doorUnlocked = true;
            showMessage("Gyroscope activated! Door unlocked!");
            addParticles(gyro.x, gyro.y, "#42eaff", 25);
            return;
        }

        if (doorUnlocked && distance(player.x, player.y, door.x, door.y) < 90) {
            room = "treasure";
            player.x = 70;
            player.y = 330;
            chestOpened = false;
            showMessage("Welcome to the treasure room!");
            return;
        }
    } else {
        if (!chestOpened && distance(player.x, player.y, chest.x, chest.y) < 85) {
            chestOpened = true;
            timeLeft = 60;
            lastTimer = Date.now();
            showMessage("Collect all 5 magical gems!");
        }
    }
}

function distance(x1, y1, x2, y2) {
    return Math.hypot(x1 - x2, y1 - y2);
}

function movePlayer() {
    let moving = false;
    let speed = keys["shift"] ? 5.2 : player.speed;

    if (keys["arrowleft"] || keys["a"]) {
        player.x -= speed;
        facing = -1;
        moving = true;
    }

    if (keys["arrowright"] || keys["d"]) {
        player.x += speed;
        facing = 1;
        moving = true;
    }

    if (keys["arrowup"] || keys["w"]) {
        player.y -= speed;
        moving = true;
    }

    if (keys["arrowdown"] || keys["s"]) {
        player.y += speed;
        moving = true;
    }

    player.x = Math.max(5, Math.min(760, player.x));
    player.y = Math.max(65, Math.min(390, player.y));

    if (moving) animationFrame += keys["shift"] ? 0.28 : 0.16;

    if (jumpHeight > 0 || jumpVelocity > 0) {
        jumpHeight += jumpVelocity;
        jumpVelocity -= 0.45;

        if (jumpHeight <= 0) {
            jumpHeight = 0;
            jumpVelocity = 0;
        }
    }
}

function updateGame() {
    if (gameOver || victory) return;

    movePlayer();

    if (room === "treasure" && chestOpened) {
        const now = Date.now();

        if (now - lastTimer >= 1000) {
            timeLeft--;
            lastTimer = now;
        }

        if (timeLeft <= 0) {
            timeLeft = 0;
            gameOver = true;
            return;
        }

        obstacles.forEach(o => {
            o.x += o.speed;

            if (Math.abs(o.x - o.startX) > o.range) {
                o.speed *= -1;
            }

            o.angle += 0.07;

            if (
                distance(player.x + 16, player.y + 22, o.x, o.y) < o.r + 15 &&
                now - lastHit > 1300 &&
                now > shieldUntil
            ) {
                lives--;
                lastHit = now;
                showMessage("Ouch! You lost a life!");
                addParticles(player.x + 16, player.y + 22, "#ff5555", 15);

                if (lives <= 0) gameOver = true;
            }
        });

        gems.forEach(g => {
            if (!g.collected &&
                distance(player.x + 16, player.y + 22, g.x, g.y) < 32) {
                g.collected = true;
                score += 10;
                addParticles(g.x, g.y, "#ffe66d", 18);
                showMessage("+10 Gems collected!");

                if (gems.every(item => item.collected)) {
                    if (level === 1) {
                        level = 2;
                        timeLeft = 60;
                        player.x = 70;
                        player.y = 330;
                        createGems();
                        createObstacles();
                        lastTimer = Date.now();
                        showMessage("LEVEL 2 - New treasure challenge!");
                    } else {
                        victory = true;
                    }
                }
            }
        });
    }

    sparkles.forEach(s => {
        s.y -= s.speed;
        s.alpha += 0.025;

        if (s.y < 0) {
            s.y = 450;
            s.x = Math.random() * 800;
        }
    });

    updateParticles();
}

function addParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x, y,
            vx: (Math.random() - 0.5) * 5,
            vy: (Math.random() - 0.5) * 5,
            life: 35 + Math.random() * 20,
            color,
            size: Math.random() * 4 + 2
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

function drawParticles() {
    particles.forEach(p => {
        ctx.globalAlpha = Math.min(1, p.life / 30);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;
}

function drawSparkles() {
    sparkles.forEach(s => {
        ctx.globalAlpha = 0.25 + Math.abs(Math.sin(s.alpha)) * 0.65;
        ctx.fillStyle = room === "attic" ? "#ffe7a0" : "#a9f5ff";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;
}

// ---------------- BACKGROUND: ATTIC ----------------

function drawAtticBackground() {
    const wall = ctx.createLinearGradient(0, 0, 0, 450);
    wall.addColorStop(0, "#34213f");
    wall.addColorStop(0.65, "#654052");
    wall.addColorStop(1, "#392536");

    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, 800, 450);

    // Brick pattern
    for (let y = 15; y < 340; y += 35) {
        for (let x = (y % 70 === 15 ? 0 : 35); x < 800; x += 70) {
            ctx.fillStyle = "rgba(255,210,180,0.07)";
            ctx.fillRect(x, y, 65, 27);
            ctx.strokeStyle = "rgba(20,10,25,0.25)";
            ctx.strokeRect(x, y, 65, 27);
        }
    }

    // Warm window
    ctx.fillStyle = "#201a35";
    ctx.fillRect(75, 65, 125, 145);

    const windowGlow = ctx.createRadialGradient(137, 135, 5, 137, 135, 110);
    windowGlow.addColorStop(0, "rgba(255,215,120,0.55)");
    windowGlow.addColorStop(1, "rgba(255,180,80,0)");

    ctx.fillStyle = windowGlow;
    ctx.fillRect(20, 15, 250, 260);

    ctx.fillStyle = "#ffd98b";
    ctx.fillRect(88, 78, 99, 119);

    ctx.strokeStyle = "#4d3044";
    ctx.lineWidth = 9;
    ctx.strokeRect(75, 65, 125, 145);

    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(137, 65);
    ctx.lineTo(137, 210);
    ctx.moveTo(75, 138);
    ctx.lineTo(200, 138);
    ctx.stroke();

    // Wall clock
    ctx.fillStyle = "#9b673e";
    ctx.beginPath();
    ctx.arc(620, 110, 45, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f4d69a";
    ctx.beginPath();
    ctx.arc(620, 110, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#573b2d";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(620, 110);
    ctx.lineTo(620, 83);
    ctx.moveTo(620, 110);
    ctx.lineTo(640, 120);
    ctx.stroke();

    // Hanging lamps
    [300, 500, 710].forEach(x => {
        ctx.strokeStyle = "#33202e";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 45);
        ctx.stroke();

        const glow = ctx.createRadialGradient(x, 58, 2, x, 58, 75);
        glow.addColorStop(0, "rgba(255,210,100,0.35)");
        glow.addColorStop(1, "rgba(255,210,100,0)");

        ctx.fillStyle = glow;
        ctx.fillRect(x - 75, 0, 150, 145);

        ctx.fillStyle = "#ffd36b";
        ctx.beginPath();
        ctx.arc(x, 58, 11, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#593c2c";
        ctx.fillRect(x - 18, 44, 36, 5);
    });

    drawFloor("#70482f", "#bd8050");

    // Decorative gears
    drawGear(280, 115, 26, "#98704c", 0.3);
    drawGear(720, 170, 32, "#b18a54", -0.2);

    // Gyroscope
    drawGyroscope();

    // Door
    drawDoor();

    // Ambient floor light
    const floorGlow = ctx.createRadialGradient(400, 360, 10, 400, 360, 300);
    floorGlow.addColorStop(0, "rgba(255,190,90,0.12)");
    floorGlow.addColorStop(1, "rgba(255,190,90,0)");

    ctx.fillStyle = floorGlow;
    ctx.fillRect(0, 200, 800, 250);
}

// ---------------- BACKGROUND: TREASURE ROOM ----------------

function drawTreasureBackground() {
    const wall = ctx.createLinearGradient(0, 0, 0, 450);
    wall.addColorStop(0, "#171b48");
    wall.addColorStop(0.6, "#34316c");
    wall.addColorStop(1, "#181c40");

    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, 800, 450);

    // Magical wall panels
    for (let x = 25; x < 800; x += 100) {
        ctx.fillStyle = "rgba(140,130,255,0.12)";
        ctx.fillRect(x, 55, 70, 260);

        ctx.strokeStyle = "rgba(180,190,255,0.35)";
        ctx.lineWidth = 3;
        ctx.strokeRect(x, 55, 70, 260);

        ctx.fillStyle = "#f8d77c";
        ctx.beginPath();
        ctx.arc(x + 35, 95, 5, 0, Math.PI * 2);
        ctx.fill();
    }

    // Glowing crystals
    [90, 280, 520, 710].forEach((x, i) => {
        const y = 210 + (i % 2) * 20;

        const glow = ctx.createRadialGradient(x, y, 2, x, y, 70);
        glow.addColorStop(0, "rgba(75,225,255,0.5)");
        glow.addColorStop(1, "rgba(75,225,255,0)");

        ctx.fillStyle = glow;
        ctx.fillRect(x - 70, y - 70, 140, 140);

        ctx.fillStyle = "#71edff";
        ctx.beginPath();
        ctx.moveTo(x, y - 28);
        ctx.lineTo(x + 17, y);
        ctx.lineTo(x, y + 28);
        ctx.lineTo(x - 17, y);
        ctx.closePath();
        ctx.fill();
    });

    // Pillars
    [35, 735].forEach(x => {
        ctx.fillStyle = "#9a78b8";
        ctx.fillRect(x, 50, 35, 285);

        ctx.fillStyle = "#d8b5ff";
        ctx.fillRect(x - 10, 45, 55, 15);
        ctx.fillRect(x - 8, 320, 52, 15);

        ctx.fillStyle = "rgba(255,255,255,0.15)";
        ctx.fillRect(x + 6, 60, 5, 250);
    });

    drawFloor("#34345f", "#7771a8");

    // Treasure glow
    const treasureGlow = ctx.createRadialGradient(400, 335, 5, 400, 335, 200);
    treasureGlow.addColorStop(0, "rgba(255,210,80,0.28)");
    treasureGlow.addColorStop(1, "rgba(255,210,80,0)");

    ctx.fillStyle = treasureGlow;
    ctx.fillRect(180, 180, 440, 260);

    drawChest();
}

function drawFloor(topColor, bottomColor) {
    const floor = ctx.createLinearGradient(0, 335, 0, 450);
    floor.addColorStop(0, topColor);
    floor.addColorStop(1, bottomColor);

    ctx.fillStyle = floor;
    ctx.fillRect(0, 335, 800, 115);

    ctx.strokeStyle = "rgba(255,225,180,0.18)";
    ctx.lineWidth = 2;

    for (let y = 350; y < 450; y += 25) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(800, y);
        ctx.stroke();
    }

    for (let x = 0; x < 800; x += 100) {
        ctx.beginPath();
        ctx.moveTo(x, 335);
        ctx.lineTo(x - 30, 450);
        ctx.stroke();
    }
}

function drawGear(x, y, r, color, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    ctx.fillStyle = color;

    for (let i = 0; i < 12; i++) {
        ctx.save();
        ctx.rotate(i * Math.PI / 6);
        ctx.fillRect(-r * 0.2, -r - 7, r * 0.4, 12);
        ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#382a3c";
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawGyroscope() {
    ctx.save();
    ctx.translate(gyro.x, gyro.y);

    ctx.shadowBlur = gyroActivated ? 28 : 12;
    ctx.shadowColor = gyroActivated ? "#37efff" : "#e7ad52";

    ctx.strokeStyle = gyroActivated ? "#47f4ff" : "#d8a65c";
    ctx.lineWidth = 7;

    ctx.beginPath();
    ctx.ellipse(0, 0, 38, 19, 0.6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, 0, 38, 19, -0.6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = gyroActivated ? "#63f6ff" : "#ffcf72";
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.shadowBlur = 0;
}

function drawDoor() {
    ctx.fillStyle = "#281c2b";
    ctx.fillRect(705, 195, 65, 140);

    ctx.fillStyle = doorUnlocked ? "#b16b3e" : "#59404a";
    ctx.fillRect(712, 200, 51, 135);

    ctx.strokeStyle = "#e3b875";
    ctx.lineWidth = 4;
    ctx.strokeRect(712, 200, 51, 135);

    ctx.fillStyle = doorUnlocked ? "#fff09a" : "#b6a5a0";
    ctx.beginPath();
    ctx.arc(750, 270, 5, 0, Math.PI * 2);
    ctx.fill();

    if (doorUnlocked) {
        ctx.fillStyle = "rgba(255,210,100,0.2)";
        ctx.fillRect(700, 185, 75, 155);
    }
}

function drawChest() {
    ctx.fillStyle = "#6a351d";
    ctx.fillRect(chest.x - 42, chest.y - 18, 84, 42);

    ctx.fillStyle = "#a8672c";
    ctx.fillRect(chest.x - 45, chest.y - 28, 90, 22);

    ctx.strokeStyle = "#f3c45e";
    ctx.lineWidth = 5;
    ctx.strokeRect(chest.x - 42, chest.y - 18, 84, 42);

    ctx.fillStyle = "#ffe17d";
    ctx.fillRect(chest.x - 5, chest.y - 9, 10, 15);

    if (chestOpened) {
        ctx.save();
        ctx.translate(chest.x, chest.y - 25);
        ctx.rotate(-0.45);
        ctx.fillStyle = "#a8672c";
        ctx.fillRect(-45, -10, 90, 18);
        ctx.strokeStyle = "#f3c45e";
        ctx.lineWidth = 4;
        ctx.strokeRect(-45, -10, 90, 18);
        ctx.restore();
    }
}

// ---------------- PLAYER ----------------

function drawPlayer() {
    const x = player.x;
    const y = player.y - jumpHeight;
    const bob = Math.sin(animationFrame * 2) * 1.5;

    ctx.save();
    ctx.translate(x + player.w / 2, y + player.h + bob);
    ctx.scale(facing, 1);

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.ellipse(0, 1 + jumpHeight, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    const legMove = Math.sin(animationFrame) * 5;

    ctx.strokeStyle = "#26395e";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(-7, -19);
    ctx.lineTo(-8 + legMove, -5);
    ctx.moveTo(7, -19);
    ctx.lineTo(8 - legMove, -5);
    ctx.stroke();

    // Shoes
    ctx.fillStyle = "#51301f";
    ctx.beginPath();
    ctx.ellipse(-9 + legMove, -4, 9, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(9 - legMove, -4, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = "#087d83";
    ctx.beginPath();
    ctx.roundRect(-13, -43, 26, 28, 7);
    ctx.fill();

    ctx.strokeStyle = "#07565d";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Scarf
    ctx.fillStyle = "#e94c43";
    ctx.fillRect(-12, -43, 24, 6);
    ctx.beginPath();
    ctx.moveTo(5, -38);
    ctx.lineTo(13, -25);
    ctx.lineTo(5, -27);
    ctx.closePath();
    ctx.fill();

    // Arms
    const armMove = Math.sin(animationFrame) * 4;

    ctx.strokeStyle = "#d99a66";
    ctx.lineWidth = 6;

    ctx.beginPath();
    ctx.moveTo(-12, -38);
    ctx.lineTo(-17, -25 + armMove);
    ctx.moveTo(12, -38);
    ctx.lineTo(17, -25 - armMove);
    ctx.stroke();

    // Face
    ctx.fillStyle = "#e9b17e";
    ctx.beginPath();
    ctx.arc(0, -52, 12, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = "#241b20";
    ctx.beginPath();
    ctx.arc(4, -54, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Smile
    ctx.strokeStyle = "#7e392b";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(4, -49, 4, 0.2, 1.5);
    ctx.stroke();

    // Hat
    ctx.fillStyle = "#9b572d";
    ctx.beginPath();
    ctx.roundRect(-12, -69, 24, 10, 4);
    ctx.fill();

    ctx.fillStyle = "#c78343";
    ctx.fillRect(-17, -62, 34, 5);

    ctx.fillStyle = "#f4c46b";
    ctx.fillRect(-7, -68, 14, 3);

    // Shield
    if (Date.now() < shieldUntil) {
        ctx.strokeStyle = "#52f3ff";
        ctx.lineWidth = 3;
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#52f3ff";
        ctx.beginPath();
        ctx.ellipse(0, -35, 28, 42, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
    }

    ctx.restore();
}

// ---------------- TREASURES ----------------

function drawGems() {
    gems.forEach(g => {
        if (g.collected) return;

        const floatY = Math.sin(Date.now() / 250 + g.phase) * 5;

        ctx.save();
        ctx.translate(g.x, g.y + floatY);

        ctx.shadowBlur = 18;
        ctx.shadowColor = "#ffe66d";

        ctx.fillStyle = "#55e9ff";
        ctx.beginPath();
        ctx.moveTo(0, -15);
        ctx.lineTo(13, -3);
        ctx.lineTo(0, 16);
        ctx.lineTo(-13, -3);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();
    });

    ctx.shadowBlur = 0;
}

function drawObstacles() {
    obstacles.forEach(o => {
        drawGear(o.x, o.y, o.r, "#a7a9b8", o.angle);
    });
}

// ---------------- HUD ----------------

function drawHUD() {
    ctx.fillStyle = "rgba(15,15,35,0.82)";
    ctx.beginPath();
    ctx.roundRect(12, 10, 776, 43, 12);
    ctx.fill();

    ctx.font = "bold 17px Arial";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("⭐ Score: " + score, 28, 38);
    ctx.fillText("❤️ Lives: " + lives, 190, 38);
    ctx.fillText("⏱ Time: " + timeLeft, 345, 38);
    ctx.fillText("🏆 Level: " + level, 500, 38);

    ctx.fillStyle = "#ffe5a1";
    ctx.font = "bold 12px Arial";
    ctx.fillText(room === "attic" ? "CLOCKWORK ATTIC" : "MAGICAL TREASURE ROOM", 625, 38);

    if (Date.now() < shieldUntil) {
        ctx.fillStyle = "#5af5ff";
        ctx.fillText("SHIELD ACTIVE", 345, 70);
    }
}

function drawMessage() {
    if (Date.now() < messageUntil) {
        ctx.fillStyle = "rgba(15,15,35,0.88)";
        ctx.beginPath();
        ctx.roundRect(220, 78, 360, 40, 12);
        ctx.fill();

        ctx.fillStyle = "#ffe8a3";
        ctx.font = "bold 16px Arial";
        ctx.textAlign = "center";
        ctx.fillText(message, 400, 103);
        ctx.textAlign = "left";
    }
}

function drawEndScreen(title, subtitle) {
    ctx.fillStyle = "rgba(10,10,25,0.82)";
    ctx.fillRect(0, 0, 800, 450);

    ctx.textAlign = "center";
    ctx.font = "bold 48px Arial";
    ctx.fillStyle = title === "YOU WIN!" ? "#ffe16c" : "#ff7777";
    ctx.fillText(title, 400, 190);

    ctx.font = "bold 21px Arial";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(subtitle, 400, 235);

    ctx.font = "18px Arial";
    ctx.fillStyle = "#c8eaff";
    ctx.fillText("Final Score: " + score, 400, 275);
    ctx.fillText("Click Restart to play again", 400, 315);
    ctx.textAlign = "left";
}

// ---------------- MAIN LOOP ----------------

function gameLoop() {
    if (!running) return;

    updateGame();

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (room === "attic") {
        drawAtticBackground();
    } else {
        drawTreasureBackground();
    }

    drawSparkles();

    if (room === "attic") {
        drawGyroscope();
        drawDoor();

        if (!gyroActivated) {
            ctx.fillStyle = "#fff2c9";
            ctx.font = "bold 13px Arial";
            ctx.fillText("Press E near gyroscope", 330, 225);
        }

        if (doorUnlocked) {
            ctx.fillStyle = "#fff2c9";
            ctx.fillText("Press E near door", 690, 185);
        }
    } else {
        drawChest();

        if (!chestOpened) {
            ctx.fillStyle = "#fff2c9";
            ctx.font = "bold 14px Arial";
            ctx.fillText("Press E to open chest", 330, 280);
        } else {
            drawGems();
            drawObstacles();
        }
    }

    drawPlayer();
    drawParticles();
    drawHUD();
    drawMessage();

    if (gameOver) {
        drawEndScreen("GAME OVER!", "Your adventure has ended");
    }

    if (victory) {
        drawEndScreen("YOU WIN!", "You collected all the magical gems!");
    }

    requestAnimationFrame(gameLoop);
}

// Initial setup
createSparkles();
