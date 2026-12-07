
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const startButton = document.getElementById("startButton");
const instructionButton = document.getElementById("instructionButton");
const instructionBox = document.getElementById("instructionBox");
const restartButton = document.getElementById("restartButton");

let running = false;
let gameOver = false;
let victory = false;

let level = 1;
let score = 0;
let lives = 3;
let timeLeft = 60;
let lastTimer = 0;

let room = "attic";
let gyroActivated = false;
let doorUnlocked = false;
let chestOpened = false;

let gems = [];
let obstacles = [];
let keys = {};

let shieldUntil = 0;
let lastHit = 0;

let message = "Activate the gyroscope!";
let messageUntil = 0;

const player = {
    x: 65,
    y: 330,
    w: 32,
    h: 45,
    speed: 3.5
};

const gyro = { x: 400, y: 280 };
const door = { x: 735, y: 270 };
const chest = { x: 400, y: 330 };

function say(text) {
    message = text;
    messageUntil = Date.now() + 2200;
}

function center() {
    return {
        x: player.x + player.w / 2,
        y: player.y + player.h / 2
    };
}

function near(x, y, range = 80) {
    const p = center();
    return Math.hypot(p.x - x, p.y - y) < range;
}

// GEM SYSTEM
function createGems() {
    const positions = level === 1
        ? [[130, 100], [280, 180], [520, 100], [650, 350], [400, 200]]
        : [[100, 90], [260, 130], [480, 90], [680, 180], [400, 370]];

    gems = positions.map(([x, y]) => ({
        x, y, collected: false
    }));
}

// OBSTACLE SYSTEM
function createObstacles() {
    const data = level === 1
        ? [
            [180, 170, 1.5, "x", 90, 320],
            [540, 270, 1.4, "y", 150, 370]
        ]
        : [
            [130, 150, 2.5, "x", 70, 340],
            [320, 260, 2.4, "y", 100, 370],
            [530, 130, 2.8, "x", 420, 720],
            [650, 300, 2.3, "y", 170, 370],
            [400, 90, 2.6, "x", 240, 570]
        ];

    obstacles = data.map(([x, y, speed, axis, min, max]) => ({
        x, y, size: 42, speed, axis, min, max, dir: 1, angle: 0
    }));
}

// START GAME
function startGame() {
    homeScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    resetGame();

    if (!running) {
        running = true;
        requestAnimationFrame(gameLoop);
    }
}

// RESET GAME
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

    shieldUntil = 0;
    lastHit = 0;

    player.x = 65;
    player.y = 330;

    gems = [];
    createObstacles();

    lastTimer = Date.now();
    say("Go to the gyroscope and press E!");
}

// ENTER TREASURE ROOM
function enterTreasureRoom() {
    room = "treasure";
    player.x = 65;
    player.y = 330;

    chestOpened = false;
    gems = [];
    obstacles = [];

    say("Go near the chest and press E!");
}

// LEVEL 2
function startLevelTwo() {
    level = 2;
    timeLeft = 60;
    room = "treasure";
    chestOpened = true;

    player.x = 65;
    player.y = 330;

    createGems();
    createObstacles();

    lastTimer = Date.now();
    say("LEVEL 2! Faster gears! Collect 5 gems!");
}

// INTERACTION
function interact() {
    if (gameOver || victory) return;

    if (room === "attic") {
        if (!gyroActivated && near(gyro.x, gyro.y)) {
            gyroActivated = true;
            doorUnlocked = true;
            say("Gyroscope activated! Door unlocked!");
            return;
        }

        if (doorUnlocked && near(door.x, door.y + 50, 100)) {
            enterTreasureRoom();
            return;
        }
    } else if (!chestOpened && near(chest.x, chest.y, 100)) {
        chestOpened = true;
        createGems();
        createObstacles();
        lastTimer = Date.now();
        say("Chest opened! Collect 5 gems!");
    }
}

// KEYBOARD CONTROLS
document.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    keys[key] = true;

    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
        event.preventDefault();
    }

    if (key === "e" && running) {
        interact();
    }
});

document.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

// PLAYER MOVEMENT
function movePlayer() {
    if (keys["arrowleft"] || keys["a"]) player.x -= player.speed;
    if (keys["arrowright"] || keys["d"]) player.x += player.speed;
    if (keys["arrowup"] || keys["w"]) player.y -= player.speed;
    if (keys["arrowdown"] || keys["s"]) player.y += player.speed;

    player.x = Math.max(5, Math.min(763, player.x));
    player.y = Math.max(55, Math.min(380, player.y));
}

// TIMER
function updateTimer() {
    if (room !== "treasure" || !chestOpened) return;

    const now = Date.now();

    if (now - lastTimer >= 1000) {
        const elapsed = Math.floor((now - lastTimer) / 1000);
        timeLeft -= elapsed;
        lastTimer += elapsed * 1000;

        if (timeLeft <= 0) {
            timeLeft = 0;
            gameOver = true;
            say("Time is up!");
        }
    }
}

// GEM COLLECTION
function updateGems() {
    const p = center();

    gems.forEach(gem => {
        if (!gem.collected &&
            Math.hypot(p.x - gem.x, p.y - gem.y) < 32) {

            gem.collected = true;
            score += 10;
            say("+10 points!");
        }
    });

    const collected = gems.filter(g => g.collected).length;

    if (collected === 5 && !gameOver && !victory) {
        if (level === 1) {
            startLevelTwo();
        } else {
            victory = true;
            say("YOU WIN!");
        }
    }
}

// MOVING GEARS
function updateObstacles() {
    const p = center();

    obstacles.forEach(o => {
        if (o.axis === "x") {
            o.x += o.speed * o.dir;

            if (o.x < o.min || o.x > o.max) {
                o.dir *= -1;
            }
        } else {
            o.y += o.speed * o.dir;

            if (o.y < o.min || o.y > o.max) {
                o.dir *= -1;
            }
        }

        o.angle += 0.05;

        const hit =
            p.x > o.x - 10 &&
            p.x < o.x + o.size + 10 &&
            p.y > o.y - 10 &&
            p.y < o.y + o.size + 10;

        if (
            hit &&
            Date.now() > shieldUntil &&
            Date.now() - lastHit > 1300
        ) {
            lives--;
            lastHit = Date.now();
            shieldUntil = Date.now() + 1000;

            player.x = Math.max(5, player.x - 35);

            say("Careful! Life lost!");

            if (lives <= 0) {
                gameOver = true;
            }
        }
    });
}

// BACKGROUND
function drawBackground() {
    ctx.fillStyle = level === 1 ? "#202d3d" : "#302044";
    ctx.fillRect(0, 0, 800, 450);

    ctx.strokeStyle = level === 1 ? "#35495d" : "#59436f";
    ctx.lineWidth = 1;

    for (let x = 0; x <= 800; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 450);
        ctx.stroke();
    }

    for (let y = 0; y <= 450; y += 50) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(800, y);
        ctx.stroke();
    }

    ctx.fillStyle = "#96703c";
    ctx.fillRect(0, 425, 800, 25);
}

// ATTRACTIVE PLAYER CHARACTER
function drawPlayer() {
    const x = player.x;
    const y = player.y;

    const moving =
        keys["arrowleft"] || keys["arrowright"] ||
        keys["arrowup"] || keys["arrowdown"] ||
        keys["w"] || keys["a"] || keys["s"] || keys["d"];

    const step = moving ? Math.sin(Date.now() / 75) * 3 : 0;

    ctx.save();

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(x + 17, y + 45, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.fillStyle = "#493025";
    ctx.fillRect(x + 7, y + 29, 8, 12 + step);
    ctx.fillRect(x + 19, y + 29, 8, 12 - step);

    // Shoes
    ctx.fillStyle = "#251a18";

    ctx.beginPath();
    ctx.roundRect(x + 3, y + 38 + step, 14, 7, 4);
    ctx.fill();

    ctx.beginPath();
    ctx.roundRect(x + 17, y + 38 - step, 14, 7, 4);
    ctx.fill();

    // Shoe soles
    ctx.fillStyle = "#d8b17b";
    ctx.fillRect(x + 4, y + 44 + step, 12, 2);
    ctx.fillRect(x + 18, y + 44 - step, 12, 2);

    // Jacket body
    ctx.fillStyle = "#087e83";
    ctx.beginPath();
    ctx.roundRect(x + 3, y + 17, 27, 19, 7);
    ctx.fill();

    // Jacket collar
    ctx.fillStyle = "#064e55";
    ctx.beginPath();
    ctx.moveTo(x + 9, y + 17);
    ctx.lineTo(x + 17, y + 23);
    ctx.lineTo(x + 25, y + 17);
    ctx.lineTo(x + 17, y + 28);
    ctx.closePath();
    ctx.fill();

    // Jacket zip
    ctx.strokeStyle = "#f4c542";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 17, y + 25);
    ctx.lineTo(x + 17, y + 35);
    ctx.stroke();

    // Buttons
    ctx.fillStyle = "#ffd45c";
    ctx.beginPath();
    ctx.arc(x + 17, y + 29, 1.5, 0, Math.PI * 2);
    ctx.arc(x + 17, y + 34, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Scarf
    ctx.fillStyle = "#d94b42";
    ctx.fillRect(x + 8, y + 15, 18, 5);
    ctx.fillRect(x + 22, y + 18, 5, 9);

    // Face
    ctx.fillStyle = "#f2bd91";
    ctx.beginPath();
    ctx.arc(x + 17, y + 11, 11, 0, Math.PI * 2);
    ctx.fill();

    // Ears
    ctx.beginPath();
    ctx.arc(x + 6, y + 12, 3, 0, Math.PI * 2);
    ctx.arc(x + 28, y + 12, 3, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = "#42271d";
    ctx.beginPath();
    ctx.arc(x + 17, y + 5, 10, Math.PI, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = "#211b18";
    ctx.beginPath();
    ctx.arc(x + 13, y + 12, 1.5, 0, Math.PI * 2);
    ctx.arc(x + 21, y + 12, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Smile
    ctx.strokeStyle = "#8e4939";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x + 17, y + 14, 4, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // Adventure hat brim
    ctx.fillStyle = "#70451f";
    ctx.beginPath();
    ctx.ellipse(x + 17, y + 2, 19, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hat top
    ctx.fillStyle = "#a66b30";
    ctx.beginPath();
    ctx.roundRect(x + 5, y - 8, 24, 11, 5);
    ctx.fill();

    // Hat band
    ctx.fillStyle = "#e5b64c";
    ctx.fillRect(x + 6, y - 1, 22, 3);

    // Hat decoration
    ctx.fillStyle = "#fff0a5";
    ctx.beginPath();
    ctx.arc(x + 24, y - 3, 2, 0, Math.PI * 2);
    ctx.fill();

    // Shield effect
    if (Date.now() < shieldUntil) {
        ctx.strokeStyle = "#43edff";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x + 17, y + 20, 35, 0, Math.PI * 2);
        ctx.stroke();
    }

    ctx.restore();
}

// GEAR DRAWING
function drawGear(x, y, size, angle) {
    ctx.save();
    ctx.translate(x + size / 2, y + size / 2);
    ctx.rotate(angle);

    ctx.fillStyle = "#9ba9b9";

    for (let i = 0; i < 8; i++) {
        ctx.fillRect(-5, -size / 2 - 5, 10, 12);
        ctx.rotate(Math.PI / 4);
    }

    ctx.beginPath();
    ctx.arc(0, 0, size / 2 - 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#344354";
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

// GYROSCOPE
function drawGyroscope() {
    ctx.save();
    ctx.translate(gyro.x, gyro.y);

    ctx.strokeStyle = gyroActivated ? "#00ffcc" : "#d5e5ef";
    ctx.lineWidth = 5;

    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(Date.now() / 500);

    ctx.beginPath();
    ctx.ellipse(0, 0, 42, 17, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();

    ctx.fillStyle = "white";
    ctx.font = "14px Arial";
    ctx.fillText("GYROSCOPE", 350, 340);
}

// DOOR
function drawDoor() {
    ctx.fillStyle = doorUnlocked ? "#397d5b" : "#79502f";
    ctx.fillRect(door.x, door.y, 45, 110);

    ctx.fillStyle = "#ffdc67";
    ctx.beginPath();
    ctx.arc(door.x + 9, door.y + 55, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "white";
    ctx.font = "12px Arial";
    ctx.fillText(doorUnlocked ? "OPEN" : "LOCKED", 710, 260);
}

// CHEST
function drawChest() {
    ctx.fillStyle = "#a65c27";
    ctx.fillRect(chest.x - 45, chest.y, 90, 55);

    ctx.fillStyle = "#e7b84b";
    ctx.fillRect(chest.x - 45, chest.y + 20, 90, 9);

    ctx.fillStyle = "#ffe18b";
    ctx.fillRect(chest.x - 5, chest.y + 20, 10, 16);
}

// GEMS
function drawGems() {
    gems.forEach(g => {
        if (g.collected) return;

        ctx.save();
        ctx.translate(g.x, g.y);
        ctx.rotate(Date.now() / 400);

        ctx.fillStyle = "#37f3ff";
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(12, 0);
        ctx.lineTo(0, 14);
        ctx.lineTo(-12, 0);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    });
}

// HUD
function drawHUD() {
    ctx.fillStyle = "white";
    ctx.font = "bold 17px Arial";

    ctx.fillText("LEVEL: " + level, 15, 25);
    ctx.fillText("SCORE: " + score, 140, 25);
    ctx.fillText("LIVES: " + lives, 270, 25);
    ctx.fillText("TIME: " + timeLeft, 400, 25);

    if (room === "treasure" && chestOpened) {
        ctx.fillText(
            "GEMS: " + gems.filter(g => g.collected).length + "/5",
            540, 25
        );
    }
}

// MESSAGE
function drawMessage() {
    if (Date.now() < messageUntil) {
        ctx.fillStyle = "rgba(0,0,0,0.75)";
        ctx.fillRect(180, 390, 440, 35);

        ctx.fillStyle = "white";
        ctx.font = "16px Arial";
        ctx.textAlign = "center";
        ctx.fillText(message, 400, 413);
        ctx.textAlign = "left";
    }
}

// WIN / GAME OVER
function drawEndScreen(title, color) {
    ctx.fillStyle = "rgba(0,0,0,0.82)";
    ctx.fillRect(0, 0, 800, 450);

    ctx.textAlign = "center";
    ctx.fillStyle = color;
    ctx.font = "bold 50px Arial";
    ctx.fillText(title, 400, 180);

    ctx.fillStyle = "white";
    ctx.font = "24px Arial";
    ctx.fillText("Final Score: " + score, 400, 230);

    ctx.font = "18px Arial";
    ctx.fillText("Click RESTART to play again", 400, 280);

    ctx.textAlign = "left";
}

// MAIN GAME LOOP
function gameLoop() {
    if (!running) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBackground();

    if (!gameOver && !victory) {
        movePlayer();

        if (room === "treasure" && chestOpened) {
            updateTimer();
            updateObstacles();
            updateGems();
        }
    }

    if (room === "attic") {
        drawGyroscope();
        drawDoor();
    } else {
        drawChest();

        if (chestOpened) {
            drawGems();

            obstacles.forEach(o => {
                drawGear(o.x, o.y, o.size, o.angle);
            });
        } else {
            ctx.fillStyle = "white";
            ctx.font = "14px Arial";
            ctx.fillText("Press E near the chest to open it", 300, 420);
        }
    }

    drawPlayer();
    drawHUD();
    drawMessage();

    if (victory) drawEndScreen("YOU WIN!", "#55ff91");
    if (gameOver) drawEndScreen("GAME OVER", "#ff5555");

    requestAnimationFrame(gameLoop);
}

// INSTRUCTIONS
instructionButton.addEventListener("click", () => {
    instructionBox.classList.toggle("hidden");
});

// START
startButton.addEventListener("click", startGame);

// RESTART
restartButton.addEventListener("click", resetGame);
