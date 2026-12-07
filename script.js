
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

let gameState = "home";
let level = 1;
let room = "attic";

let score = 0;
let lives = 3;
let timeLeft = 60;
let lastTimer = 0;
let lastHit = 0;
let levelCompleteTime = 0;

let gyroActivated = false;
let doorUnlocked = false;
let chestOpened = false;
let gemsCollected = 0;

let gears = [];
let gems = [];
let particles = [];
let powerUps = [];
let energyOrbs = [];
let projectiles = [];
let bossShots = [];

let shieldActive = false;
let energy = 0;
let bossHealth = 3;
let bossActive = false;
let bossDefeated = false;

let lastAttack = 0;
let lastBossShot = 0;
let lastPowerUp = 0;

let keys = {};

const bird = {
    x: 85,
    y: 265,
    w: 42,
    h: 42,
    speed: 3.5,
    vy: 0,
    jumping: false,
    facing: 1,
    frame: 0
};

const gyro = { x: 400, y: 265 };
const door = { x: 735, y: 265 };
const chest = { x: 400, y: 330 };

const boss = {
    x: 650,
    y: 260,
    direction: 1,
    speed: 1.3
};

// ---------------- START / RESTART ----------------

function startGame() {
    level = 1;
    score = 0;
    lives = 3;
    gameState = "playing";

    if (homeScreen) homeScreen.classList.add("hidden");
    if (gameScreen) gameScreen.classList.remove("hidden");
    if (instructionBox) instructionBox.classList.add("hidden");

    if (restartButton) restartButton.classList.add("hidden");

    resetLevel();
}

function restartGame() {
    startGame();
}

function resetLevel() {
    room = "attic";
    timeLeft = level === 1 ? 60 : 30;
    lastTimer = Date.now();

    gyroActivated = false;
    doorUnlocked = false;
    chestOpened = false;
    gemsCollected = 0;

    bird.x = 85;
    bird.y = 265;
    bird.vy = 0;
    bird.jumping = false;
    bird.facing = 1;

    shieldActive = false;
    energy = 0;

    bossHealth = 3;
    bossActive = false;
    bossDefeated = false;
    boss.x = 650;
    boss.direction = 1;

    gears = [];
    gems = [];
    particles = [];
    powerUps = [];
    energyOrbs = [];
    projectiles = [];
    bossShots = [];

    lastHit = 0;
    lastAttack = 0;
    lastBossShot = Date.now();
    lastPowerUp = Date.now();

    makeGears();
    makeGems();
}

function makeGears() {
    const count = level === 1 ? 2 : 4;

    for (let i = 0; i < count; i++) {
        gears.push({
            x: 160 + i * 160,
            baseX: 160 + i * 160,
            y: 160 + (i % 2) * 130,
            r: level === 1 ? 23 : 28,
            angle: 0,
            speed: level === 1 ? 0.025 : 0.055,
            phase: i * 2,
            range: 30
        });
    }
}

function makeGems() {
    for (let i = 0; i < 5; i++) {
        gems.push({
            x: 120 + i * 140,
            y: 130 + (i % 2) * 100,
            collected: false,
            float: Math.random() * 5
        });
    }

    if (level === 2) {
        for (let i = 0; i < 6; i++) {
            energyOrbs.push({
                x: 110 + i * 110,
                y: 100 + (i % 3) * 80,
                collected: false,
                float: Math.random() * 5
            });
        }
    }
}

// ---------------- INPUT ----------------

document.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();

    if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        e.preventDefault();
    }

    keys[key] = true;

    if (key === "e") interact();
    if (key === " " && gameState === "playing") jump();
    if (key === "f") attack();
});

document.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});

if (instructionButton) {
    instructionButton.addEventListener("click", () => {
        if (instructionBox) instructionBox.classList.toggle("hidden");
    });
}

if (startButton) {
    startButton.addEventListener("click", startGame);
}

if (restartButton) {
    restartButton.addEventListener("click", restartGame);
}

// Canvas restart button click
canvas.addEventListener("click", (e) => {
    if (gameState !== "won" && gameState !== "gameover") return;

    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * canvas.width / rect.width;
    const my = (e.clientY - rect.top) * canvas.height / rect.height;

    if (mx >= 300 && mx <= 500 && my >= 270 && my <= 345) {
        restartGame();
    }
});

// ---------------- INTERACTIONS ----------------

function near(a, b, distance = 85) {
    return Math.hypot(a.x - b.x, a.y - b.y) < distance;
}

function interact() {
    if (gameState !== "playing") return;

    if (room === "attic") {
        if (!gyroActivated && near(bird, gyro)) {
            gyroActivated = true;
            doorUnlocked = true;
            createParticles(gyro.x, gyro.y, "#ffe66d", 25);
        } else if (doorUnlocked && near(bird, door)) {
            room = "treasure";
            bird.x = 85;
            bird.y = 265;
        }
    } else if (!chestOpened && near(bird, chest)) {
        chestOpened = true;
        createParticles(chest.x, chest.y, "#ffe66d", 25);
    }
}

function jump() {
    if (!bird.jumping) {
        bird.vy = -8;
        bird.jumping = true;
    }
}

function attack() {
    if (
        gameState !== "playing" ||
        level !== 2 ||
        !bossActive ||
        bossDefeated ||
        energy <= 0 ||
        Date.now() - lastAttack < 450
    ) return;

    energy--;
    lastAttack = Date.now();

    projectiles.push({
        x: bird.x + bird.facing * 22,
        y: bird.y,
        vx: bird.facing * 8
    });
}

// ---------------- EFFECTS ----------------

function createParticles(x, y, color, amount = 12) {
    for (let i = 0; i < amount; i++) {
        particles.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6,
            life: 40,
            color,
            size: 2 + Math.random() * 4
        });
    }
}

function loseLife() {
    if (Date.now() - lastHit < 1300) return;

    if (shieldActive) {
        shieldActive = false;
        createParticles(bird.x, bird.y, "#55eaff", 20);
        lastHit = Date.now();
        return;
    }

    lives--;
    lastHit = Date.now();
    createParticles(bird.x, bird.y, "#ff5252", 18);

    if (lives <= 0) {
        gameState = "gameover";
    }
}

// ---------------- UPDATE ----------------

function update() {
    if (gameState === "levelComplete") {
        if (Date.now() - levelCompleteTime >= 2000) {
            level = 2;
            resetLevel();
            gameState = "playing";
        }
        return;
    }

    if (gameState !== "playing") return;

    if (Date.now() - lastTimer >= 1000) {
        timeLeft--;
        lastTimer = Date.now();

        if (timeLeft <= 0) {
            timeLeft = 0;
            gameState = "gameover";
            return;
        }
    }

    // FREE 2D MOVEMENT
    if (keys["arrowleft"] || keys["a"]) {
        bird.x -= bird.speed;
        bird.facing = -1;
    }

    if (keys["arrowright"] || keys["d"]) {
        bird.x += bird.speed;
        bird.facing = 1;
    }

    if (keys["arrowup"] || keys["w"]) {
        bird.y -= bird.speed;
    }

    if (keys["arrowdown"] || keys["s"]) {
        bird.y += bird.speed;
    }

    // Jump physics, without locking vertical movement
    if (bird.jumping) {
        bird.vy += 0.35;
        bird.y += bird.vy;

        if (bird.y >= 265) {
            bird.y = 265;
            bird.vy = 0;
            bird.jumping = false;
        }
    }

    bird.x = Math.max(25, Math.min(760, bird.x));
    bird.y = Math.max(65, Math.min(390, bird.y));
    bird.frame += 0.15;

    // Moving gears
    gears.forEach(g => {
        g.angle += g.speed;
        g.x = g.baseX + Math.sin(Date.now() / 600 + g.phase) * g.range;

        if (
            room === "treasure" &&
            chestOpened &&
            Math.hypot(bird.x - g.x, bird.y - g.y) < g.r + 18
        ) {
            loseLife();
        }
    });

    if (room === "treasure" && chestOpened) {
        updateGems();
        updatePowerUps();

        if (level === 2) {
            updateEnergy();
            updateBoss();
            updateProjectiles();
            updateBossShots();
        }

        if (gemsCollected >= 5) {
            if (level === 1) {
                gameState = "levelComplete";
                levelCompleteTime = Date.now();
            } else if (bossDefeated) {
                gameState = "won";
                createParticles(400, 220, "#ffe66d", 80);
            }
        }
    }

    updateParticles();
}

function updateGems() {
    gems.forEach(g => {
        g.float += 0.08;

        if (!g.collected && Math.hypot(bird.x - g.x, bird.y - g.y) < 29) {
            g.collected = true;
            gemsCollected++;
            score += 10;
            createParticles(g.x, g.y, "#ffe66d", 15);
        }
    });
}

function updatePowerUps() {
    if (Date.now() - lastPowerUp > (level === 1 ? 9000 : 7000)) {
        const types = ["shield", "life", "star"];
        const type = types[Math.floor(Math.random() * types.length)];

        powerUps.push({
            x: 120 + Math.random() * 560,
            y: 100 + Math.random() * 240,
            type,
            float: 0,
            life: 900
        });

        lastPowerUp = Date.now();
    }

    for (let i = powerUps.length - 1; i >= 0; i--) {
        const p = powerUps[i];
        p.float += 0.08;
        p.life--;

        if (Math.hypot(bird.x - p.x, bird.y - p.y) < 28) {
            if (p.type === "shield") shieldActive = true;
            if (p.type === "life") lives = Math.min(5, lives + 1);
            if (p.type === "star") score += 50;

            createParticles(p.x, p.y, "#ffffff", 15);
            powerUps.splice(i, 1);
        } else if (p.life <= 0) {
            powerUps.splice(i, 1);
        }
    }
}

function updateEnergy() {
    energyOrbs.forEach(o => {
        o.float += 0.08;

        if (!o.collected && Math.hypot(bird.x - o.x, bird.y - o.y) < 28) {
            o.collected = true;
            energy++;
            createParticles(o.x, o.y, "#5beaff", 12);
        }
    });
}

function updateBoss() {
    if (gemsCollected >= 5 && !bossDefeated) {
        bossActive = true;
    }

    if (!bossActive || bossDefeated) return;

    boss.x += boss.speed * boss.direction;

    if (boss.x > 710 || boss.x < 550) {
        boss.direction *= -1;
    }

    if (Date.now() - lastBossShot > 1800) {
        bossShots.push({
            x: boss.x - 35,
            y: boss.y + 20,
            speed: 4
        });

        lastBossShot = Date.now();
    }
}

function updateProjectiles() {
    for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.x += p.vx;

        if (Math.hypot(p.x - boss.x, p.y - boss.y) < 65) {
            bossHealth--;
            createParticles(boss.x, boss.y, "#55eaff", 22);
            projectiles.splice(i, 1);

            if (bossHealth <= 0) {
                bossHealth = 0;
                bossDefeated = true;
                bossActive = false;
                score += 100;
                createParticles(boss.x, boss.y, "#ffe66d", 60);
            }
        } else if (p.x < 0 || p.x > 800) {
            projectiles.splice(i, 1);
        }
    }
}

function updateBossShots() {
    for (let i = bossShots.length - 1; i >= 0; i--) {
        const s = bossShots[i];
        s.x -= s.speed;

        if (Math.hypot(bird.x - s.x, bird.y - s.y) < 27) {
            loseLife();
            bossShots.splice(i, 1);
        } else if (s.x < 0) {
            bossShots.splice(i, 1);
        }
    }
}

function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life--;

        if (p.life <= 0) particles.splice(i, 1);
    }
}

// ---------------- DRAWING ----------------

function drawBackground() {
    const grad = ctx.createLinearGradient(0, 0, 0, 450);

    if (level === 1) {
        grad.addColorStop(0, "#281738");
        grad.addColorStop(1, "#95582d");
    } else {
        grad.addColorStop(0, "#100d3b");
        grad.addColorStop(1, "#263d86");
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 800, 450);

    for (let i = 0; i < 45; i++) {
        const x = (i * 137) % 800;
        const y = (i * 79) % 450;

        ctx.globalAlpha = 0.35 + Math.sin(Date.now() / 500 + i) * 0.2;
        ctx.fillStyle = level === 1 ? "#ffe6a1" : "#9ceeff";

        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.globalAlpha = 1;

    ctx.fillStyle = level === 1 ? "#60402e" : "#29366c";
    ctx.fillRect(0, 405, 800, 45);

    ctx.fillStyle = level === 1 ? "#c28a48" : "#6488d0";
    ctx.fillRect(0, 405, 800, 7);
}

function drawGyroscope() {
    ctx.save();
    ctx.translate(gyro.x, gyro.y);

    const rotation = Date.now() / 700;

    ctx.rotate(rotation);
    ctx.strokeStyle = "#ffe56a";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 38, 15, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(-rotation * 2);
    ctx.strokeStyle = "#6deaff";
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 39, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = gyroActivated ? "#50ff9b" : "#ffad35";
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    label(
        gyroActivated ? "GYROSCOPE ACTIVE" : "PRESS E TO ACTIVATE",
        gyro.x, 325, 13
    );
}

function drawDoor() {
    ctx.fillStyle = doorUnlocked ? "#31d98b" : "#633b28";
    ctx.fillRect(door.x, door.y - 50, 45, 100);

    ctx.strokeStyle = doorUnlocked ? "#aaffd0" : "#e5a85e";
    ctx.lineWidth = 5;
    ctx.strokeRect(door.x, door.y - 50, 45, 100);

    ctx.fillStyle = "#ffe18a";
    ctx.beginPath();
    ctx.arc(door.x + 33, door.y, 4, 0, Math.PI * 2);
    ctx.fill();

    label(doorUnlocked ? "PRESS E" : "LOCKED", door.x + 20, 325, 13);
}

function drawChest() {
    ctx.fillStyle = level === 1 ? "#b36a25" : "#4c43a8";
    ctx.fillRect(chest.x - 32, chest.y - 20, 65, 45);

    ctx.fillStyle = "#ffd45c";
    ctx.fillRect(chest.x - 32, chest.y - 20, 65, 9);

    ctx.fillStyle = "#ffe58a";
    ctx.fillRect(chest.x - 4, chest.y - 5, 10, 15);

    label(chestOpened ? "TREASURE OPEN!" : "PRESS E", chest.x, 390, 13);
}

function drawBird() {
    ctx.save();
    ctx.translate(bird.x, bird.y);

    if (Date.now() - lastHit < 500 && Math.floor(Date.now() / 100) % 2 === 0) {
        ctx.globalAlpha = 0.4;
    }

    if (shieldActive) {
        ctx.strokeStyle = "#5beaff";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 30, 0, Math.PI * 2);
        ctx.stroke();
    }

    // Body
    ctx.fillStyle = "#e6a044";
    ctx.beginPath();
    ctx.ellipse(0, 0, 21, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = "#f6c36d";
    ctx.beginPath();
    ctx.arc(7, -16, 15, 0, Math.PI * 2);
    ctx.fill();

    // Hat
    ctx.fillStyle = "#4c2c78";
    ctx.fillRect(-7, -34, 27, 5);
    ctx.fillRect(0, -45, 15, 12);

    // Eye
    ctx.fillStyle = "#222";
    ctx.beginPath();
    ctx.arc(12, -19, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Beak
    ctx.fillStyle = "#ff8b23";
    ctx.beginPath();
    ctx.moveTo(20, -14);
    ctx.lineTo(31, -10);
    ctx.lineTo(20, -6);
    ctx.fill();

    // Wing
    ctx.fillStyle = "#bd7438";
    ctx.beginPath();
    ctx.ellipse(-5, 0, 12, 8, Math.sin(bird.frame) * 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Feet
    ctx.strokeStyle = "#ff8b23";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-5, 16);
    ctx.lineTo(-7, 23);
    ctx.moveTo(9, 16);
    ctx.lineTo(11, 23);
    ctx.stroke();

    ctx.restore();
}

function drawGears() {
    gears.forEach(g => {
        ctx.save();
        ctx.translate(g.x, g.y);
        ctx.rotate(g.angle);

        ctx.fillStyle = level === 1 ? "#e9a64a" : "#57d7ff";

        for (let i = 0; i < 12; i++) {
            ctx.rotate(Math.PI / 6);
            ctx.fillRect(-5, -g.r - 6, 10, 13);
        }

        ctx.beginPath();
        ctx.arc(0, 0, g.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#29233e";
        ctx.beginPath();
        ctx.arc(0, 0, g.r * 0.45, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    });
}

function drawGems() {
    gems.forEach(g => {
        if (g.collected) return;

        const y = g.y + Math.sin(g.float) * 7;

        ctx.fillStyle = "#ffe45c";
        ctx.shadowColor = "#ffe45c";
        ctx.shadowBlur = 18;

        ctx.beginPath();
        ctx.moveTo(g.x, y - 15);
        ctx.lineTo(g.x + 12, y);
        ctx.lineTo(g.x, y + 15);
        ctx.lineTo(g.x - 12, y);
        ctx.closePath();
        ctx.fill();

        ctx.shadowBlur = 0;
    });
}

function drawPowerUps() {
    powerUps.forEach(p => {
        const y = p.y + Math.sin(p.float) * 6;

        const colors = {
            shield: "#48eaff",
            life: "#ff5d89",
            star: "#ffe45c"
        };

        ctx.fillStyle = colors[p.type];
        ctx.shadowColor = colors[p.type];
        ctx.shadowBlur = 18;

        ctx.beginPath();
        ctx.arc(p.x, y, 13, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
        label(p.type === "shield" ? "S" : p.type === "life" ? "+" : "★", p.x, y + 5, 14);
    });
}

function drawEnergy() {
    energyOrbs.forEach(o => {
        if (o.collected) return;

        ctx.fillStyle = "#62edff";
        ctx.shadowColor = "#62edff";
        ctx.shadowBlur = 18;

        ctx.beginPath();
        ctx.arc(o.x, o.y + Math.sin(o.float) * 5, 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
    });

    projectiles.forEach(p => {
        ctx.fillStyle = "#62edff";
        ctx.shadowColor = "#62edff";
        ctx.shadowBlur = 18;

        ctx.beginPath();
        ctx.arc(p.x, p.y, 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
    });
}

function drawBoss() {
    if (!bossActive || bossDefeated) return;

    ctx.save();
    ctx.translate(boss.x, boss.y);

    ctx.shadowColor = "#62eaff";
    ctx.shadowBlur = 25;

    ctx.fillStyle = "#403d9e";
    ctx.beginPath();
    ctx.moveTo(0, -60);
    ctx.lineTo(40, -35);
    ctx.lineTo(45, 25);
    ctx.lineTo(0, 55);
    ctx.lineTo(-45, 25);
    ctx.lineTo(-40, -35);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#8bf4ff";
    ctx.beginPath();
    ctx.moveTo(-22, -40);
    ctx.lineTo(-8, -52);
    ctx.lineTo(0, -35);
    ctx.lineTo(8, -52);
    ctx.lineTo(22, -40);
    ctx.lineTo(17, -25);
    ctx.lineTo(-17, -25);
    ctx.fill();

    ctx.fillStyle = "#ff4f89";
    ctx.fillRect(-20, -10, 11, 6);
    ctx.fillRect(9, -10, 11, 6);

    ctx.shadowBlur = 0;
    ctx.restore();

    label("CRYSTAL GUARDIAN", boss.x, boss.y - 75, 15);

    ctx.fillStyle = "#3d234d";
    ctx.fillRect(boss.x - 45, boss.y - 67, 90, 8);

    ctx.fillStyle = "#ff4d87";
    ctx.fillRect(boss.x - 45, boss.y - 67, 90 * bossHealth / 3, 8);
}

function drawBossShots() {
    bossShots.forEach(s => {
        ctx.fillStyle = "#ff4d91";
        ctx.shadowColor = "#ff4d91";
        ctx.shadowBlur = 15;

        ctx.beginPath();
        ctx.arc(s.x, s.y, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
    });
}

function drawParticles() {
    particles.forEach(p => {
        ctx.globalAlpha = Math.max(0, p.life / 40);
        ctx.fillStyle = p.color;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;
}

function drawHUD() {
    ctx.fillStyle = "rgba(10,10,35,0.78)";
    ctx.fillRect(10, 10, 780, 43);

    ctx.fillStyle = "#fff";
    ctx.font = "bold 17px Arial";
    ctx.textAlign = "left";

    ctx.fillText("LEVEL " + level, 25, 38);
    ctx.fillText("SCORE: " + score, 145, 38);
    ctx.fillText("LIVES: " + "❤".repeat(Math.max(0, lives)), 285, 38);
    ctx.fillText("TIME: " + timeLeft + "s", 470, 38);
    ctx.fillText("GEMS: " + gemsCollected + "/5", 620, 38);

    if (level === 2 && room === "treasure" && chestOpened) {
        ctx.fillStyle = "#75edff";
        ctx.fillText("ENERGY: " + energy, 650, 80);
    }

    if (shieldActive) {
        ctx.fillStyle = "#75edff";
        ctx.fillText("SHIELD ACTIVE", 25, 80);
    }
}

function label(text, x, y, size = 14) {
    ctx.fillStyle = "#fff";
    ctx.font = "bold " + size + "px Arial";
    ctx.textAlign = "center";
    ctx.fillText(text, x, y);
}

function drawGame() {
    drawBackground();

    if (room === "attic") {
        drawGyroscope();
        drawDoor();
        label("MECHANICAL ATTIC", 400, 100, 20);
    } else {
        drawChest();
        label(level === 1 ? "GOLDEN TREASURE ROOM" : "CRYSTAL CAVE", 400, 100, 20);

        if (chestOpened) {
            drawGears();
            drawGems();
            drawPowerUps();

            if (level === 2) {
                drawEnergy();
                drawBoss();
                drawBossShots();
            }
        }
    }

    drawBird();
    drawParticles();
    drawHUD();
}

function drawOverlay(title, subtitle, color) {
    ctx.fillStyle = "rgba(8,8,30,0.88)";
    ctx.fillRect(0, 0, 800, 450);

    ctx.textAlign = "center";

    ctx.fillStyle = color;
    ctx.font = "bold 42px Arial";
    ctx.fillText(title, 400, 175);

    ctx.fillStyle = "#fff";
    ctx.font = "20px Arial";
    ctx.fillText(subtitle, 400, 225);

    // Canvas restart button
    ctx.fillStyle = "#ffe45c";
    ctx.fillRect(300, 270, 200, 65);

    ctx.fillStyle = "#231d3a";
    ctx.font = "bold 22px Arial";
    ctx.fillText("RESTART", 400, 311);

    ctx.fillStyle = "#fff";
    ctx.font = "13px Arial";
    ctx.fillText("Click the yellow button to play again", 400, 365);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (gameState === "home") {
        drawBackground();
        label("CUCKOO GYROSCOPE", 400, 200, 36);
        label("Activate • Explore • Collect • Defeat the Guardian", 400, 245, 17);
        return;
    }

    if (gameState === "playing") {
        drawGame();
    }

    if (gameState === "levelComplete") {
        drawGame();
        drawOverlay("LEVEL 1 COMPLETED!", "Level 2 is starting...", "#ffe45c");
    }

    if (gameState === "won") {
        drawOverlay("YOU WIN!", "GAME COMPLETED! Amazing work!", "#7dffbd");
    }

    if (gameState === "gameover") {
        drawOverlay("GAME OVER!", "Try again and save the treasure!", "#ff6688");
    }
}

// ---------------- GAME LOOP ----------------

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();
