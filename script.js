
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
let keys = {};

let birdDirection = 1;
let birdAnimation = 0;
let flying = false;
let jumpHeight = 0;
let jumpVelocity = 0;

let lastTimer = 0;
let lastHit = 0;
let shieldUntil = 0;

let message = "";
let messageUntil = 0;

const bird = {
    x: 65,
    y: 330,
    w: 48,
    h: 45,
    speed: 3.5
};

let gyro = { x: 400, y: 270 };
let door = { x: 735, y: 265 };
let chest = { x: 400, y: 325 };

// ---------------- HELPERS ----------------

function showMessage(text) {
    message = text;
    messageUntil = Date.now() + 2300;
}

function distance(x1, y1, x2, y2) {
    return Math.hypot(x1 - x2, y1 - y2);
}

function createGems() {
    const positions = level === 1
        ? [[130, 100], [280, 180], [520, 100], [650, 350], [400, 200]]
        : [[100, 90], [260, 130], [480, 90], [680, 180], [400, 370]];

    gems = positions.map(([x, y]) => ({
        x,
        y,
        collected: false,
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
    sparkles = Array.from({ length: 65 }, () => ({
        x: Math.random() * 800,
        y: Math.random() * 450,
        size: Math.random() * 2.5 + 0.5,
        speed: Math.random() * 0.6 + 0.2,
        phase: Math.random() * 6
    }));
}

// ---------------- GAME START ----------------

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

    bird.x = 65;
    bird.y = 330;

    birdDirection = 1;
    birdAnimation = 0;
    flying = false;
    jumpHeight = 0;
    jumpVelocity = 0;

    shieldUntil = 0;
    lastHit = 0;
    particles = [];

    createGems();
    createObstacles();
    createSparkles();

    // TIMER STARTS IMMEDIATELY
    lastTimer = Date.now();

    showMessage("Cuckoo Bird Adventure Begins!");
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
    if (!running) {
        startGame();
    } else {
        resetGame();
    }
});

// ---------------- KEYBOARD ----------------

window.addEventListener("keydown", e => {
    keys[e.key.toLowerCase()] = true;

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
    }

    if (
        e.key.toLowerCase() === "e" &&
        running &&
        !gameOver &&
        !victory
    ) {
        interact();
    }

    if (
        e.code === "Space" &&
        jumpHeight === 0 &&
        running &&
        !gameOver &&
        !victory
    ) {
        jumpVelocity = 8;
    }
});

window.addEventListener("keyup", e => {
    keys[e.key.toLowerCase()] = false;
});

// ---------------- INTERACTION ----------------

function interact() {
    const bx = bird.x + 22;
    const by = bird.y + 22;

    if (room === "attic") {
        if (!gyroActivated && distance(bx, by, gyro.x, gyro.y) < 85) {
            gyroActivated = true;
            doorUnlocked = true;

            addParticles(gyro.x, gyro.y, "#49efff", 30);
            showMessage("Cuckoo activated the gyroscope!");
            return;
        }

        if (doorUnlocked && distance(bx, by, door.x, door.y) < 90) {
            room = "treasure";
            bird.x = 70;
            bird.y = 330;
            chestOpened = false;

            showMessage("Welcome to the treasure room!");
            return;
        }
    } else {
        if (!chestOpened && distance(bx, by, chest.x, chest.y) < 85) {
            chestOpened = true;
            showMessage("Collect all 5 magical gems!");
        }
    }
}

// ---------------- BIRD MOVEMENT ----------------

function moveBird() {
    let moving = false;
    const speed = keys["shift"] ? 5.2 : bird.speed;

    if (keys["arrowleft"] || keys["a"]) {
        bird.x -= speed;
        birdDirection = -1;
        moving = true;
    }

    if (keys["arrowright"] || keys["d"]) {
        bird.x += speed;
        birdDirection = 1;
        moving = true;
    }

    if (keys["arrowup"] || keys["w"]) {
        bird.y -= speed;
        moving = true;
    }

    if (keys["arrowdown"] || keys["s"]) {
        bird.y += speed;
        moving = true;
    }

    bird.x = Math.max(5, Math.min(745, bird.x));
    bird.y = Math.max(65, Math.min(390, bird.y));

    flying = moving;

    if (moving) {
        birdAnimation += keys["shift"] ? 0.32 : 0.19;
    } else {
        birdAnimation += 0.035;
    }

    if (jumpHeight > 0 || jumpVelocity > 0) {
        jumpHeight += jumpVelocity;
        jumpVelocity -= 0.45;

        if (jumpHeight <= 0) {
            jumpHeight = 0;
            jumpVelocity = 0;
        }
    }
}

// ---------------- LEVEL 2 ----------------

function startLevelTwo() {
    level = 2;

    room = "attic";
    gyroActivated = false;
    doorUnlocked = false;
    chestOpened = false;

    timeLeft = 60;
    lastTimer = Date.now();

    bird.x = 65;
    bird.y = 330;

    createGems();
    createObstacles();

    showMessage("LEVEL 2! Find the second gyroscope!");
}

// ---------------- GAME UPDATE ----------------

function updateGame() {
    if (gameOver || victory) return;

    // TIMER RUNS FROM START BUTTON
    const now = Date.now();

    if (now - lastTimer >= 1000) {
        const elapsedSeconds = Math.floor((now - lastTimer) / 1000);
        timeLeft -= elapsedSeconds;
        lastTimer += elapsedSeconds * 1000;

        if (timeLeft <= 0) {
            timeLeft = 0;
            gameOver = true;
            showMessage("Time is over!");
            return;
        }
    }

    moveBird();

    if (room === "treasure" && chestOpened) {
        obstacles.forEach(o => {
            o.x += o.speed;

            if (Math.abs(o.x - o.startX) > o.range) {
                o.speed *= -1;
            }

            o.angle += 0.07;

            if (
                distance(bird.x + 22, bird.y + 22, o.x, o.y) < o.r + 18 &&
                now - lastHit > 1300 &&
                now > shieldUntil
            ) {
                lives--;
                lastHit = now;

                addParticles(bird.x + 22, bird.y + 22, "#ff5555", 20);
                showMessage("Cuckoo hit a moving gear!");

                if (lives <= 0) {
                    gameOver = true;
                }
            }
        });

        gems.forEach(g => {
            if (
                !g.collected &&
                distance(bird.x + 22, bird.y + 22, g.x, g.y) < 35
            ) {
                g.collected = true;
                score += 10;

                addParticles(g.x, g.y, "#ffe66d", 22);
                showMessage("+10 Points! Gem collected!");

                if (gems.every(item => item.collected)) {
                    if (level === 1) {
                        startLevelTwo();
                    } else {
                        victory = true;
                    }
                }
            }
        });
    }

    updateEnvironment();
    updateParticles();
}

function updateEnvironment() {
    sparkles.forEach(s => {
        s.y -= s.speed;
        s.phase += 0.04;

        if (s.y < 0) {
            s.y = 450;
            s.x = Math.random() * 800;
        }
    });
}

// ---------------- PARTICLES ----------------

function addParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x,
            y,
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

// ---------------- BACKGROUND ----------------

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

function drawSparkles() {
    sparkles.forEach(s => {
        ctx.globalAlpha = 0.25 + Math.abs(Math.sin(s.phase)) * 0.65;
        ctx.fillStyle = level === 1 ? "#ffe7a0" : "#a9f5ff";

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;
}

// ---------------- LEVEL 1 BACKGROUND ----------------

function drawAtticBackground() {
    const wall = ctx.createLinearGradient(0, 0, 0, 450);
    wall.addColorStop(0, "#34213f");
    wall.addColorStop(0.65, "#654052");
    wall.addColorStop(1, "#392536");

    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, 800, 450);

    for (let y = 15; y < 340; y += 35) {
        for (let x = (y % 70 === 15 ? 0 : 35); x < 800; x += 70) {
            ctx.fillStyle = "rgba(255,210,180,0.07)";
            ctx.fillRect(x, y, 65, 27);
        }
    }

    // Window
    const glow = ctx.createRadialGradient(137, 135, 5, 137, 135, 110);
    glow.addColorStop(0, "rgba(255,215,120,0.55)");
    glow.addColorStop(1, "rgba(255,180,80,0)");

    ctx.fillStyle = glow;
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

    // Clock
    ctx.fillStyle = "#9b673e";
    ctx.beginPath();
    ctx.arc(620, 110, 45, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f4d69a";
    ctx.beginPath();
    ctx.arc(620, 110, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(620, 110);
    ctx.rotate(Date.now() / 5000);

    ctx.strokeStyle = "#573b2d";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -27);
    ctx.moveTo(0, 0);
    ctx.lineTo(20, 10);
    ctx.stroke();
    ctx.restore();

    // Lamps
    [300, 500, 710].forEach((x, i) => {
        ctx.strokeStyle = "#33202e";
        ctx.lineWidth = 4;

        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 45);
        ctx.stroke();

        const lampGlow = ctx.createRadialGradient(x, 58, 2, x, 58, 75);
        lampGlow.addColorStop(
            0,
            `rgba(255,210,100,${0.25 + Math.sin(Date.now() / 500 + i) * 0.1})`
        );
        lampGlow.addColorStop(1, "rgba(255,210,100,0)");

        ctx.fillStyle = lampGlow;
        ctx.fillRect(x - 75, 0, 150, 145);

        ctx.fillStyle = "#ffd36b";
        ctx.beginPath();
        ctx.arc(x, 58, 11, 0, Math.PI * 2);
        ctx.fill();
    });

    drawFloor("#70482f", "#bd8050");

    drawGear(280, 115, 26, "#98704c", Date.now() / 1800);
    drawGear(720, 170, 32, "#b18a54", -Date.now() / 2100);
}

// ---------------- LEVEL 2 BACKGROUND ----------------

function drawTreasureBackground() {
    const wall = ctx.createLinearGradient(0, 0, 0, 450);
    wall.addColorStop(0, "#171b48");
    wall.addColorStop(0.6, "#34316c");
    wall.addColorStop(1, "#181c40");

    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, 800, 450);

    for (let x = 25; x < 800; x += 100) {
        ctx.fillStyle = "rgba(140,130,255,0.12)";
        ctx.fillRect(x, 55, 70, 260);

        ctx.strokeStyle = "rgba(180,190,255,0.35)";
        ctx.lineWidth = 3;
        ctx.strokeRect(x, 55, 70, 260);
    }

    [90, 280, 520, 710].forEach((x, i) => {
        const y = 210 + (i % 2) * 20;
        const pulse = 0.3 + Math.abs(Math.sin(Date.now() / 450 + i)) * 0.3;

        const crystalGlow = ctx.createRadialGradient(x, y, 2, x, y, 75);
        crystalGlow.addColorStop(0, `rgba(75,225,255,${pulse})`);
        crystalGlow.addColorStop(1, "rgba(75,225,255,0)");

        ctx.fillStyle = crystalGlow;
        ctx.fillRect(x - 75, y - 75, 150, 150);

        ctx.fillStyle = "#71edff";
        ctx.beginPath();
        ctx.moveTo(x, y - 28);
        ctx.lineTo(x + 17, y);
        ctx.lineTo(x, y + 28);
        ctx.lineTo(x - 17, y);
        ctx.closePath();
        ctx.fill();
    });

    [35, 735].forEach(x => {
        ctx.fillStyle = "#9a78b8";
        ctx.fillRect(x, 50, 35, 285);

        ctx.fillStyle = "#d8b5ff";
        ctx.fillRect(x - 10, 45, 55, 15);
        ctx.fillRect(x - 8, 320, 52, 15);
    });

    drawFloor("#34345f", "#7771a8");
}

// ---------------- GYROSCOPE / DOOR / CHEST ----------------

function drawGyroscope() {
    ctx.save();
    ctx.translate(gyro.x, gyro.y);

    ctx.shadowBlur = gyroActivated ? 28 : 12;
    ctx.shadowColor = gyroActivated ? "#37efff" : "#e7ad52";

    ctx.strokeStyle = gyroActivated ? "#47f4ff" : "#d8a65c";
    ctx.lineWidth = 7;

    ctx.beginPath();
    ctx.ellipse(0, 0, 38, 19, Date.now() / 1200, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, 0, 38, 19, -Date.now() / 1200, 0, Math.PI * 2);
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

// ---------------- CUCKOO BIRD CHARACTER ----------------

function drawBird() {
    const x = bird.x;
    const y = bird.y - jumpHeight;

    const bob = Math.sin(birdAnimation * 2) * 2;
    const wingFlap = Math.sin(birdAnimation * 2.8) * (flying ? 17 : 6);

    ctx.save();
    ctx.translate(x + 22, y + 23 + bob);
    ctx.scale(birdDirection, 1);

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 27 + jumpHeight, 25, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tail feathers
    ctx.fillStyle = "#236c9a";

    for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate(-0.18 + i * 0.16);
        ctx.beginPath();
        ctx.ellipse(-25, 9 + i * 2, 15, 5, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // Body
    const bodyGradient = ctx.createLinearGradient(-15, -18, 18, 20);
    bodyGradient.addColorStop(0, "#76e5dc");
    bodyGradient.addColorStop(0.55, "#249bb0");
    bodyGradient.addColorStop(1, "#155f88");

    ctx.fillStyle = bodyGradient;
    ctx.beginPath();
    ctx.ellipse(0, 7, 23, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Belly
    ctx.fillStyle = "#f6e8c5";
    ctx.beginPath();
    ctx.ellipse(5, 14, 14, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wing
    ctx.save();
    ctx.translate(-3, 0);
    ctx.rotate(wingFlap * Math.PI / 180);

    ctx.fillStyle = "#176b9c";
    ctx.beginPath();
    ctx.ellipse(-7, 5, 17, 9, -0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#69c8db";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(-16, 4);
    ctx.lineTo(-6, 9);
    ctx.moveTo(-12, 0);
    ctx.lineTo(-2, 5);
    ctx.stroke();

    ctx.restore();

    // Head
    ctx.fillStyle = "#258eae";
    ctx.beginPath();
    ctx.arc(12, -16, 17, 0, Math.PI * 2);
    ctx.fill();

    // Face patch
    ctx.fillStyle = "#fff0ce";
    ctx.beginPath();
    ctx.ellipse(18, -10, 10, 9, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Eye white
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(18, -20, 7, 0, Math.PI * 2);
    ctx.fill();

    // Eye pupil
    ctx.fillStyle = "#17263c";
    ctx.beginPath();
    ctx.arc(21, -20, 3.4, 0, Math.PI * 2);
    ctx.fill();

    // Eye sparkle
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(22, -22, 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Beak
    ctx.fillStyle = "#ffb52e";
    ctx.beginPath();
    ctx.moveTo(27, -13);
    ctx.lineTo(42, -8);
    ctx.lineTo(27, -4);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#d77d20";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Crest feathers
    ctx.fillStyle = "#ef7655";

    ctx.beginPath();
    ctx.moveTo(5, -31);
    ctx.quadraticCurveTo(-1, -45, 9, -40);
    ctx.quadraticCurveTo(15, -48, 17, -32);
    ctx.fill();

    // Cheek
    ctx.fillStyle = "#ff9d9d";
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.arc(25, -11, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Feet
    ctx.strokeStyle = "#e99a35";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";

    const footMove = Math.sin(birdAnimation) * 3;

    ctx.beginPath();
    ctx.moveTo(-7, 25);
    ctx.lineTo(-8 + footMove, 31);
    ctx.lineTo(-15 + footMove, 32);

    ctx.moveTo(8, 25);
    ctx.lineTo(9 - footMove, 31);
    ctx.lineTo(16 - footMove, 32);
    ctx.stroke();

    // Small scarf
    ctx.fillStyle = "#e84e67";
    ctx.beginPath();
    ctx.roundRect(2, -1, 16, 5, 3);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(13, 2);
    ctx.lineTo(21, 12);
    ctx.lineTo(13, 8);
    ctx.closePath();
    ctx.fill();

    // Shield effect
    if (Date.now() < shieldUntil) {
        ctx.strokeStyle = "#52f3ff";
        ctx.lineWidth = 3;
        ctx.shadowBlur = 18;
        ctx.shadowColor = "#52f3ff";

        ctx.beginPath();
        ctx.ellipse(3, 1, 35, 38, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.shadowBlur = 0;
    }

    ctx.restore();
}

// ---------------- GEMS AND GEARS ----------------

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
    ctx.fillStyle = "rgba(15,15,35,0.88)";
    ctx.beginPath();
    ctx.roundRect(12, 10, 776, 43, 12);
    ctx.fill();

    ctx.font = "bold 17px Arial";
    ctx.fillStyle = "#ffffff";

    ctx.fillText("⭐ Score: " + score, 28, 38);
    ctx.fillText("❤️ Lives: " + lives, 190, 38);

    ctx.fillStyle = timeLeft <= 10 ? "#ff7777" : "#ffffff";
    ctx.fillText("⏱ Time: " + timeLeft, 345, 38);

    ctx.fillStyle = "#ffffff";
    ctx.fillText("🏆 Level: " + level, 500, 38);

    ctx.fillStyle = "#ffe5a1";
    ctx.font = "bold 12px Arial";

    ctx.fillText(
        room === "attic" ? "CUCKOO CLOCK ATTIC" : "MAGICAL TREASURE ROOM",
        625,
        38
    );

    if (Date.now() < shieldUntil) {
        ctx.fillStyle = "#5af5ff";
        ctx.fillText("SHIELD ACTIVE", 345, 70);
    }
}

function drawMessage() {
    if (Date.now() < messageUntil) {
        ctx.fillStyle = "rgba(15,15,35,0.9)";
        ctx.beginPath();
        ctx.roundRect(190, 78, 420, 40, 12);
        ctx.fill();

        ctx.fillStyle = "#ffe8a3";
        ctx.font = "bold 16px Arial";
        ctx.textAlign = "center";
        ctx.fillText(message, 400, 103);
        ctx.textAlign = "left";
    }
}

function drawEndScreen(title, subtitle) {
    ctx.fillStyle = "rgba(10,10,25,0.86)";
    ctx.fillRect(0, 0, 800, 450);

    ctx.textAlign = "center";

    ctx.font = "bold 48px Arial";
    ctx.fillStyle = title === "YOU WIN!" ? "#ffe16c" : "#ff7777";
    ctx.fillText(title, 400, 185);

    ctx.font = "bold 21px Arial";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(subtitle, 400, 230);

    ctx.font = "20px Arial";
    ctx.fillStyle = "#c8eaff";
    ctx.fillText("Final Score: " + score, 400, 275);

    ctx.font = "17px Arial";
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
        drawTreasureBackground();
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

    drawSparkles();
    drawBird();
    drawParticles();
    drawHUD();
    drawMessage();

    if (gameOver) {
        drawEndScreen("GAME OVER!", "Cuckoo's adventure has ended");
    }

    if (victory) {
        drawEndScreen("YOU WIN!", "Cuckoo collected all magical gems!");
    }

    requestAnimationFrame(gameLoop);
}

// Initial setup
createSparkles();
