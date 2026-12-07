
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 450;

let gameStarted = false;
let currentRoom = "attic";
let victory = false;
let gameOver = false;

const keys = {};

const player = {
    x: 100, y: 330,
    width: 35, height: 50,
    speed: 3.5
};

let gyroActivated = false;
let doorUnlocked = false;
let doorOpen = false;
let treasureOpened = false;

let score = 0;
let collectedGems = 0;
let chestProgress = 0;

let timeLeft = 120;
let lastTimerUpdate = 0;

let message = "Find and activate the gyroscope!";
let messageTimer = 180;
let animationFrame = 0;

const gyroscope = { x: 400, y: 315, angle: 0 };
const door = { x: 735, y: 290, width: 45, height: 110 };
const chest = { x: 400, y: 330, width: 90, height: 65 };

let gems = [];
let particles = [];
let scorePopups = [];

function resetGame() {
    gameStarted = true;
    currentRoom = "attic";
    victory = false;
    gameOver = false;

    player.x = 100;
    player.y = 330;

    gyroActivated = false;
    doorUnlocked = false;
    doorOpen = false;
    treasureOpened = false;

    score = 0;
    collectedGems = 0;
    chestProgress = 0;

    timeLeft = 120;
    lastTimerUpdate = performance.now();

    animationFrame = 0;
    particles = [];
    scorePopups = [];

    gems = [
        { x: 220, y: 180, collected: false },
        { x: 340, y: 240, collected: false },
        { x: 500, y: 180, collected: false },
        { x: 590, y: 300, collected: false },
        { x: 400, y: 120, collected: false }
    ];

    showMessage("Find and activate the gyroscope!");
    requestAnimationFrame(gameLoop);
}

function showMessage(text) {
    message = text;
    messageTimer = 180;
}

function distance(x1, y1, x2, y2) {
    return Math.hypot(x1 - x2, y1 - y2);
}

document.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    keys[key] = true;

    if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)
    ) {
        e.preventDefault();
    }

    if (key === "e" && gameStarted && !victory && !gameOver && !e.repeat) {
        interact();
    }
});

document.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});

function interact() {
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;

    if (currentRoom === "attic") {
        if (!gyroActivated &&
            distance(px, py, gyroscope.x, gyroscope.y) < 100) {
            gyroActivated = true;
            doorUnlocked = true;
            showMessage("GYROSCOPE ACTIVATED! DOOR UNLOCKED!");
            return;
        }

        if (doorUnlocked &&
            distance(px, py, door.x, door.y + 50) < 110) {
            if (!doorOpen) {
                doorOpen = true;
                showMessage("DOOR OPENED! PRESS E AGAIN TO ENTER!");
            } else {
                currentRoom = "treasure";
                player.x = 100;
                player.y = 330;
                showMessage("COLLECT ALL 5 GOLDEN GEMS!");
            }
            return;
        }

        showMessage("Go near the gyroscope or unlocked door!");
        return;
    }

    if (!treasureOpened &&
        distance(px, py, chest.x + 45, chest.y + 30) < 110) {
        treasureOpened = true;
        chestProgress = 0;
        showMessage("CHEST OPENING! COLLECT THE GEMS!");
        return;
    }

    if (treasureOpened && chestProgress >= 1) {
        for (const gem of gems) {
            if (!gem.collected &&
                distance(px, py, gem.x, gem.y) < 45) {
                gem.collected = true;
                collectedGems++;
                score += 10;

                createParticles(gem.x, gem.y);
                scorePopups.push({
                    x: gem.x,
                    y: gem.y,
                    life: 50
                });

                if (collectedGems === 5) {
                    victory = true;
                    showMessage("ALL TREASURES COLLECTED!");
                } else {
                    showMessage("GEM COLLECTED! +10 POINTS");
                }
                return;
            }
        }
    }

    showMessage("Go near the chest or a golden gem and press E!");
}

function updateTimer() {
    if (victory || gameOver) return;

    const now = performance.now();

    if (!lastTimerUpdate) lastTimerUpdate = now;

    const elapsed = (now - lastTimerUpdate) / 1000;

    if (elapsed >= 1) {
        const secondsPassed = Math.floor(elapsed);
        timeLeft = Math.max(0, timeLeft - secondsPassed);
        lastTimerUpdate += secondsPassed * 1000;
    }

    if (timeLeft <= 0) {
        gameOver = true;
        showMessage("TIME'S UP!");
    }
}

function updatePlayer() {
    if (keys["arrowup"] || keys["w"]) player.y -= player.speed;
    if (keys["arrowdown"] || keys["s"]) player.y += player.speed;
    if (keys["arrowleft"] || keys["a"]) player.x -= player.speed;
    if (keys["arrowright"] || keys["d"]) player.x += player.speed;

    player.x = Math.max(10, Math.min(755, player.x));
    player.y = Math.max(90, Math.min(390, player.y));
}

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, 450);
    gradient.addColorStop(0, "#20243b");
    gradient.addColorStop(1, "#654b38");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 450);

    ctx.fillStyle = "#503b2e";
    ctx.fillRect(0, 390, 800, 60);

    ctx.fillStyle = "#8bd9e8";
    ctx.fillRect(80, 120, 100, 100);

    ctx.strokeStyle = "#d5d5d5";
    ctx.lineWidth = 6;
    ctx.strokeRect(80, 120, 100, 100);

    ctx.beginPath();
    ctx.moveTo(130, 120);
    ctx.lineTo(130, 220);
    ctx.moveTo(80, 170);
    ctx.lineTo(180, 170);
    ctx.stroke();

    ctx.fillStyle = "#d5a85c";
    ctx.font = "18px Arial";
    ctx.fillText("CLOCKMAKER'S ATTIC", 270, 45);
}

function drawGear(x, y, radius, teeth, angle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;

    for (let i = 0; i < teeth; i++) {
        ctx.save();
        ctx.rotate(Math.PI * 2 / teeth * i);
        ctx.fillRect(-5, -radius - 7, 10, 17);
        ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#252525";
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawGyroscope() {
    gyroscope.angle += 0.025;

    drawGear(gyroscope.x, gyroscope.y, 48, 12,
        gyroscope.angle, "#b5b5b5");

    ctx.save();
    ctx.translate(gyroscope.x, gyroscope.y);
    ctx.rotate(-gyroscope.angle * 1.5);

    ctx.strokeStyle = gyroActivated ? "#00ffff" : "#e6bd65";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(0, 0, 65, 25, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();

    ctx.fillStyle = gyroActivated ? "#00ffff" : "#ffd166";
    ctx.beginPath();
    ctx.arc(gyroscope.x, gyroscope.y, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "white";
    ctx.font = "13px Arial";
    ctx.fillText("GYROSCOPE", 350, 390);
}

function drawDoor() {
    ctx.fillStyle = "#d5a45d";
    ctx.fillRect(door.x - 8, door.y - 8, door.width + 16, door.height + 8);

    if (!doorOpen) {
        ctx.fillStyle = doorUnlocked ? "#8b552d" : "#40302a";
        ctx.fillRect(door.x, door.y, door.width, door.height);

        ctx.strokeStyle = doorUnlocked ? "#ffd166" : "#777";
        ctx.lineWidth = 3;
        ctx.strokeRect(door.x, door.y, door.width, door.height);
    } else {
        ctx.fillStyle = "#8b552d";
        ctx.fillRect(door.x + 40, door.y, 12, door.height);

        ctx.fillStyle = "#9bdbb2";
        ctx.fillRect(door.x - 2, door.y + 5, 35, door.height - 10);
    }

    ctx.fillStyle = "white";
    ctx.font = "13px Arial";
    ctx.fillText(doorUnlocked ? "UNLOCKED" : "LOCKED", 710, 275);
}

function drawTreasureRoom() {
    const gradient = ctx.createLinearGradient(0, 0, 0, 450);
    gradient.addColorStop(0, "#35245c");
    gradient.addColorStop(1, "#16152d");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 450);

    ctx.fillStyle = "#65452d";
    ctx.fillRect(0, 390, 800, 60);

    ctx.fillStyle = "#ffd166";
    ctx.font = "bold 25px Arial";
    ctx.fillText("TREASURE ROOM", 285, 55);

    drawTreasureChest();

    if (treasureOpened && chestProgress >= 1) {
        gems.forEach(gem => {
            if (!gem.collected) drawGem(gem);
        });
    }

    drawParticles();
    drawScorePopups();
}

function drawTreasureChest() {
    const lidAngle = treasureOpened
        ? -Math.min(chestProgress, 1) * 0.9
        : 0;

    ctx.fillStyle = "#8b4513";
    ctx.fillRect(chest.x, chest.y + 20, chest.width, 45);

    ctx.save();
    ctx.translate(chest.x, chest.y + 20);
    ctx.rotate(lidAngle);

    ctx.fillStyle = "#d69b32";
    ctx.fillRect(0, -12, chest.width, 18);
    ctx.restore();

    ctx.fillStyle = "#ffd166";
    ctx.fillRect(chest.x + 38, chest.y + 25, 14, 20);
}

function drawGem(gem) {
    const pulse = 1 + Math.sin(animationFrame * 0.08 + gem.x) * 0.12;

    ctx.save();
    ctx.translate(gem.x, gem.y);
    ctx.rotate(animationFrame * 0.035);
    ctx.scale(pulse, pulse);

    ctx.shadowColor = "#ffe66d";
    ctx.shadowBlur = 20;

    ctx.fillStyle = "#ffdf32";
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(13, -5);
    ctx.lineTo(9, 12);
    ctx.lineTo(-9, 12);
    ctx.lineTo(-13, -5);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
}

function createParticles(x, y) {
    for (let i = 0; i < 18; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 3;

        particles.push({
            x, y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 35,
            size: 2 + Math.random() * 4
        });
    }
}

function drawParticles() {
    particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life--;

        ctx.globalAlpha = Math.max(0, p.life / 35);
        ctx.fillStyle = "#ffe66d";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;
    particles = particles.filter(p => p.life > 0);
}

function drawScorePopups() {
    scorePopups.forEach(p => {
        p.y -= 0.7;
        p.life--;

        ctx.globalAlpha = Math.max(0, p.life / 50);
        ctx.fillStyle = "#fff176";
        ctx.font = "bold 20px Arial";
        ctx.textAlign = "center";
        ctx.fillText("+10", p.x, p.y);
        ctx.textAlign = "left";
    });

    ctx.globalAlpha = 1;
    scorePopups = scorePopups.filter(p => p.life > 0);
}

function drawPlayer() {
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath();
    ctx.ellipse(player.x + 17, player.y + 49, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#2878c8";
    ctx.fillRect(player.x + 5, player.y + 19, 25, 28);

    ctx.fillStyle = "#f2c49b";
    ctx.beginPath();
    ctx.arc(player.x + 17, player.y + 12, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#34251f";
    ctx.beginPath();
    ctx.arc(player.x + 17, player.y + 7, 12, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#252525";
    ctx.fillRect(player.x + 7, player.y + 45, 8, 5);
    ctx.fillRect(player.x + 21, player.y + 45, 8, 5);
}

function drawHUD() {
    ctx.fillStyle = "rgba(0,0,0,0.75)";
    ctx.fillRect(10, 10, 280, 105);

    ctx.fillStyle = "#ffffff";
    ctx.font = "15px Arial";
    ctx.fillText("Room: " + (currentRoom === "attic" ? "Attic" : "Treasure Room"), 22, 32);
    ctx.fillText("Gyroscope: " + (gyroActivated ? "Activated" : "Inactive"), 22, 53);
    ctx.fillText("Score: " + score + "   Gems: " + collectedGems + "/5", 22, 74);

    ctx.fillStyle = timeLeft <= 20 ? "#ff5555" : "#ffe082";
    ctx.font = "bold 19px Arial";
    ctx.fillText("Time: " + timeLeft + " sec", 22, 101);

    if (messageTimer > 0) {
        ctx.fillStyle = "rgba(0,0,0,0.8)";
        ctx.fillRect(190, 125, 420, 42);

        ctx.fillStyle = "#ffe082";
        ctx.font = "bold 16px Arial";
        ctx.textAlign = "center";
        ctx.fillText(message, 400, 152);
        ctx.textAlign = "left";

        messageTimer--;
    }

    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;

    if (currentRoom === "attic") {
        if (!gyroActivated &&
            distance(px, py, gyroscope.x, gyroscope.y) < 100) {
            drawHint("Press E to activate gyroscope");
        } else if (doorUnlocked &&
            distance(px, py, door.x, door.y + 50) < 110) {
            drawHint("Press E to " + (doorOpen ? "enter room" : "open door"));
        }
    } else if (!treasureOpened &&
        distance(px, py, chest.x + 45, chest.y + 30) < 110) {
        drawHint("Press E to open treasure");
    } else if (treasureOpened && chestProgress >= 1) {
        const nearbyGem = gems.some(gem =>
            !gem.collected && distance(px, py, gem.x, gem.y) < 45
        );

        if (nearbyGem) drawHint("Press E to collect gem");
    }
}

function drawHint(text) {
    ctx.fillStyle = "rgba(0,0,0,0.8)";
    ctx.fillRect(250, 410, 300, 28);

    ctx.fillStyle = "#ffffff";
    ctx.font = "14px Arial";
    ctx.textAlign = "center";
    ctx.fillText(text, 400, 429);
    ctx.textAlign = "left";
}

function drawEndScreen(title, subtitle) {
    ctx.fillStyle = "rgba(10, 8, 25, 0.95)";
    ctx.fillRect(0, 0, 800, 450);

    ctx.textAlign = "center";

    ctx.fillStyle = victory ? "#ffd166" : "#ff6666";
    ctx.font = "bold 43px Arial";
    ctx.fillText(title, 400, 110);

    ctx.fillStyle = "#ffffff";
    ctx.font = "21px Arial";
    ctx.fillText(subtitle, 400, 165);

    ctx.fillStyle = "#ffe082";
    ctx.font = "bold 27px Arial";
    ctx.fillText("FINAL SCORE: " + score, 400, 220);

    ctx.fillStyle = "#ffffff";
    ctx.font = "20px Arial";
    ctx.fillText("Gems Collected: " + collectedGems + "/5", 400, 260);
    ctx.fillText("Time Remaining: " + timeLeft + " sec", 400, 290);

    ctx.fillStyle = "#35a56f";
    ctx.fillRect(300, 330, 200, 55);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px Arial";
    ctx.fillText("PLAY AGAIN", 400, 365);

    ctx.textAlign = "left";
}

canvas.addEventListener("click", (e) => {
    if (!victory && !gameOver) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * canvas.width / rect.width;
    const y = (e.clientY - rect.top) * canvas.height / rect.height;

    if (x >= 300 && x <= 500 && y >= 330 && y <= 385) {
        resetGame();
    }
});

function gameLoop() {
    if (!gameStarted) return;

    animationFrame++;

    if (!victory && !gameOver) {
        updateTimer();

        if (!gameOver) {
            updatePlayer();

            if (treasureOpened && chestProgress < 1) {
                chestProgress = Math.min(1, chestProgress + 0.025);
            }
        }
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (currentRoom === "attic") {
        drawBackground();
        drawGear(260, 170, 30, 10, Date.now() * 0.001, "#a5a5a5");
        drawGear(570, 160, 25, 9, -Date.now() * 0.001, "#c69c55");
        drawGyroscope();
        drawDoor();
    } else {
        drawTreasureRoom();
    }

    drawPlayer();
    drawHUD();

    if (victory) {
        drawEndScreen("YOU WIN!", "TREASURE COLLECTION COMPLETED");
    } else if (gameOver) {
        drawEndScreen("GAME OVER!", "TIME'S UP! TRY AGAIN.");
    }

    requestAnimationFrame(gameLoop);
}

function startGame() {
    const home = document.getElementById("homeScreen");
    const screen = document.getElementById("gameScreen");

    if (home) home.style.display = "none";
    if (screen) screen.style.display = "block";

    if (!gameStarted) resetGame();
}

function showInstructions() {
    const box = document.getElementById("instructionBox");
    if (box) box.style.display = "block";
}

function closeInstructions() {
    const box = document.getElementById("instructionBox");
    if (box) box.style.display = "none";
}

function backToHome() {
    gameStarted = false;

    const home = document.getElementById("homeScreen");
    const screen = document.getElementById("gameScreen");

    if (home) home.style.display = "block";
    if (screen) screen.style.display = "none";
}
