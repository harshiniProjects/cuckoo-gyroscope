
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 450;

let gameStarted = false;
let currentRoom = "attic";
let victory = false;
let gameOver = false;

let keys = {};

let player = {
    x: 100,
    y: 330,
    width: 35,
    height: 50,
    speed: 3.5
};

let gyroActivated = false;
let doorUnlocked = false;
let doorOpen = false;
let treasureOpened = false;

let score = 0;
let collectedGems = 0;
let lives = 3;
let timeLeft = 120;
let lastTimerUpdate = 0;
let lastHitTime = 0;

let message = "Find the gyroscope!";
let messageTimer = 180;

let gyroscope = { x: 400, y: 315, radius: 42 };
let door = { x: 735, y: 285, width: 45, height: 110 };
let chest = { x: 400, y: 330, width: 90, height: 65 };

let gems = [];
let particles = [];

let obstacles = [
    { x: 180, y: 180, width: 45, height: 45, speed: 2.2, min: 100, max: 330, axis: "x" },
    { x: 550, y: 260, width: 45, height: 45, speed: 2.5, min: 150, max: 650, axis: "x" },
    { x: 300, y: 100, width: 40, height: 40, speed: 1.8, min: 70, max: 370, axis: "y" }
];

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
    lives = 3;
    timeLeft = 120;

    lastTimerUpdate = performance.now();
    lastHitTime = 0;

    gems = [];
    particles = [];

    obstacles = [
        { x: 180, y: 180, width: 45, height: 45, speed: 2.2, min: 100, max: 330, axis: "x" },
        { x: 550, y: 260, width: 45, height: 45, speed: 2.5, min: 150, max: 650, axis: "x" },
        { x: 300, y: 100, width: 40, height: 40, speed: 1.8, min: 70, max: 370, axis: "y" }
    ];

    message = "Explore the attic!";
    messageTimer = 180;

    requestAnimationFrame(gameLoop);
}

function startGame() {
    const home = document.getElementById("homeScreen");
    const game = document.getElementById("gameScreen");

    if (home) home.style.display = "none";
    if (game) game.style.display = "block";

    resetGame();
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
    const game = document.getElementById("gameScreen");

    if (home) home.style.display = "block";
    if (game) game.style.display = "none";
}

document.addEventListener("keydown", (e) => {
    keys[e.key.toLowerCase()] = true;

    if (e.key.toLowerCase() === "e" && gameStarted && !gameOver && !victory) {
        interact();
    }
});

document.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});

function interact() {
    if (currentRoom === "attic") {
        if (!gyroActivated && distance(player, gyroscope) < 85) {
            gyroActivated = true;
            doorUnlocked = true;
            message = "Gyroscope activated! Door unlocked.";
            messageTimer = 180;
            return;
        }

        if (distance(player, door) < 90 && doorUnlocked) {
            if (!doorOpen) {
                doorOpen = true;
                message = "Door opened! Press E again to enter.";
                messageTimer = 180;
            } else {
                currentRoom = "treasure";
                player.x = 80;
                player.y = 330;
                message = "Welcome to the treasure room!";
                messageTimer = 180;
            }
        }
    } else if (currentRoom === "treasure") {
        if (!treasureOpened && distance(player, chest) < 100) {
            treasureOpened = true;

            gems = [
                { x: 180, y: 130, collected: false },
                { x: 320, y: 200, collected: false },
                { x: 500, y: 120, collected: false },
                { x: 650, y: 300, collected: false },
                { x: 390, y: 370, collected: false }
            ];

            message = "Chest opened! Collect 5 gems.";
            messageTimer = 180;
            return;
        }

        if (treasureOpened) {
            for (let gem of gems) {
                if (!gem.collected && distance(player, gem) < 45) {
                    gem.collected = true;
                    collectedGems++;
                    score += 10;

                    createParticles(gem.x, gem.y);

                    message = "+10 points! Gem collected.";
                    messageTimer = 100;

                    if (collectedGems === 5) {
                        victory = true;
                        message = "YOU WIN!";
                    }

                    return;
                }
            }
        }
    }
}

function distance(a, b) {
    const ax = a.x + (a.width || 0) / 2;
    const ay = a.y + (a.height || 0) / 2;

    return Math.hypot(ax - b.x, ay - b.y);
}

function updateTimer() {
    const now = performance.now();

    if (now - lastTimerUpdate >= 1000) {
        timeLeft--;
        lastTimerUpdate = now;
    }

    if (timeLeft <= 0 && !victory) {
        timeLeft = 0;
        gameOver = true;
    }
}

function updatePlayer() {
    if (keys["arrowleft"] || keys["a"]) player.x -= player.speed;
    if (keys["arrowright"] || keys["d"]) player.x += player.speed;
    if (keys["arrowup"] || keys["w"]) player.y -= player.speed;
    if (keys["arrowdown"] || keys["s"]) player.y += player.speed;

    player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
    player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));
}

function updateObstacles() {
    if (currentRoom !== "treasure" || !treasureOpened) return;

    obstacles.forEach(ob => {
        if (ob.axis === "x") {
            ob.x += ob.speed;

            if (ob.x > ob.max || ob.x < ob.min) {
                ob.speed *= -1;
            }
        } else {
            ob.y += ob.speed;

            if (ob.y > ob.max || ob.y < ob.min) {
                ob.speed *= -1;
            }
        }

        const collision =
            player.x < ob.x + ob.width &&
            player.x + player.width > ob.x &&
            player.y < ob.y + ob.height &&
            player.y + player.height > ob.y;

        const now = performance.now();

        if (collision && now - lastHitTime > 1500) {
            lives--;
            lastHitTime = now;

            player.x = Math.max(0, player.x - 35);
            player.y = Math.max(0, player.y - 20);

            message = "Mechanical obstacle hit! Life lost.";
            messageTimer = 120;

            if (lives <= 0) {
                lives = 0;
                gameOver = true;
            }
        }
    });
}

function drawBackground() {
    if (currentRoom === "attic") {
        ctx.fillStyle = "#211b36";
    } else {
        ctx.fillStyle = "#171d38";
    }

    ctx.fillRect(0, 0, 800, 450);

    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 1;

    for (let x = 0; x < 800; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 450);
        ctx.stroke();
    }

    for (let y = 0; y < 450; y += 50) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(800, y);
        ctx.stroke();
    }

    ctx.fillStyle = "#493b35";
    ctx.fillRect(0, 410, 800, 40);
}

function drawGear(x, y, radius, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    ctx.fillStyle = "#b78b45";

    for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6);
        ctx.fillRect(-5, -radius - 7, 10, 15);
    }

    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#342b29";
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawGyroscope() {
    const t = performance.now() / 1000;

    ctx.save();
    ctx.translate(gyroscope.x, gyroscope.y);

    ctx.strokeStyle = gyroActivated ? "#00ffcc" : "#d5a64c";
    ctx.lineWidth = 5;

    ctx.rotate(t);
    ctx.beginPath();
    ctx.ellipse(0, 0, 40, 18, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(t * 1.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, 25, 40, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#ffe58a";
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawDoor() {
    ctx.fillStyle = doorOpen ? "#4caa75" : "#754a2d";
    ctx.fillRect(door.x, door.y, door.width, door.height);

    ctx.strokeStyle = doorUnlocked ? "#00ffbb" : "#d6a24b";
    ctx.lineWidth = 4;
    ctx.strokeRect(door.x, door.y, door.width, door.height);

    ctx.fillStyle = "#f5d27a";
    ctx.beginPath();
    ctx.arc(door.x + 34, door.y + 55, 4, 0, Math.PI * 2);
    ctx.fill();
}

function drawTreasureChest() {
    ctx.fillStyle = "#9b5c25";
    ctx.fillRect(chest.x - 45, chest.y - 20, 90, 65);

    ctx.fillStyle = "#e2ae42";
    ctx.fillRect(chest.x - 45, chest.y + 5, 90, 9);

    ctx.fillStyle = "#f8d46a";
    ctx.fillRect(chest.x - 6, chest.y + 4, 12, 17);

    if (treasureOpened) {
        ctx.fillStyle = "#dcae52";
        ctx.fillRect(chest.x - 45, chest.y - 38, 90, 18);
    } else {
        ctx.fillStyle = "#dcae52";
        ctx.fillRect(chest.x - 45, chest.y - 25, 90, 15);
    }
}

function drawObstacles() {
    if (!treasureOpened) return;

    obstacles.forEach(ob => {
        ctx.save();

        ctx.shadowColor = "#ff4444";
        ctx.shadowBlur = 12;

        drawGear(
            ob.x + ob.width / 2,
            ob.y + ob.height / 2,
            ob.width / 2,
            performance.now() / 300
        );

        ctx.restore();
    });
}

function drawGem(gem) {
    if (gem.collected) return;

    ctx.save();
    ctx.translate(gem.x, gem.y);
    ctx.rotate(performance.now() / 500);

    ctx.shadowColor = "#ffe600";
    ctx.shadowBlur = 15;

    ctx.fillStyle = "#ffe600";
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(12, 0);
    ctx.lineTo(0, 13);
    ctx.lineTo(-12, 0);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

function createParticles(x, y) {
    for (let i = 0; i < 12; i++) {
        particles.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 5,
            vy: (Math.random() - 0.5) * 5,
            life: 30
        });
    }
}

function drawParticles() {
    particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life--;

        ctx.fillStyle = "#ffe66d";
        ctx.fillRect(p.x, p.y, 4, 4);
    });

    particles = particles.filter(p => p.life > 0);
}

function drawPlayer() {
    ctx.fillStyle = "#f2c18d";
    ctx.beginPath();
    ctx.arc(player.x + 17, player.y + 9, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#42b8b0";
    ctx.fillRect(player.x + 5, player.y + 20, 25, 25);

    ctx.fillStyle = "#2d293d";
    ctx.fillRect(player.x + 5, player.y + 44, 9, 7);
    ctx.fillRect(player.x + 21, player.y + 44, 9, 7);
}

function drawHUD() {
    ctx.fillStyle = "white";
    ctx.font = "18px Arial";

    ctx.fillText("Score: " + score, 20, 30);
    ctx.fillText("Gems: " + collectedGems + "/5", 160, 30);
    ctx.fillText("Lives: " + "❤️".repeat(lives), 310, 30);
    ctx.fillText("Time: " + timeLeft + "s", 550, 30);

    if (messageTimer > 0 && message) {
        ctx.fillStyle = "rgba(0,0,0,0.75)";
        ctx.fillRect(130, 55, 540, 38);

        ctx.fillStyle = "#ffe58a";
        ctx.textAlign = "center";
        ctx.font = "16px Arial";
        ctx.fillText(message, 400, 80);
        ctx.textAlign = "left";

        messageTimer--;
    }
}

function drawHint() {
    ctx.fillStyle = "#ffffff";
    ctx.font = "15px Arial";

    if (currentRoom === "attic") {
        if (!gyroActivated) {
            ctx.fillText("Move near the gyroscope and press E", 250, 435);
        } else if (!doorOpen) {
            ctx.fillText("Go to the door and press E", 290, 435);
        } else {
            ctx.fillText("Press E near the door to enter", 290, 435);
        }
    } else {
        if (!treasureOpened) {
            ctx.fillText("Move near the chest and press E", 280, 435);
        } else {
            ctx.fillText("Avoid moving gears! Collect gems with E", 230, 435);
        }
    }
}

function drawEndScreen() {
    ctx.fillStyle = "rgba(0,0,0,0.85)";
    ctx.fillRect(0, 0, 800, 450);

    ctx.textAlign = "center";
    ctx.fillStyle = victory ? "#ffe66d" : "#ff6565";
    ctx.font = "bold 48px Arial";
    ctx.fillText(victory ? "YOU WIN!" : "GAME OVER", 400, 170);

    ctx.fillStyle = "white";
    ctx.font = "24px Arial";
    ctx.fillText("Final Score: " + score, 400, 225);
    ctx.fillText("Gems Collected: " + collectedGems + "/5", 400, 265);

    ctx.fillStyle = "#2ecc71";
    ctx.fillRect(300, 320, 200, 55);

    ctx.fillStyle = "white";
    ctx.font = "22px Arial";
    ctx.fillText("PLAY AGAIN", 400, 355);

    ctx.textAlign = "left";
}

function gameLoop() {
    if (!gameStarted) return;

    drawBackground();

    if (!victory && !gameOver) {
        updateTimer();
        updatePlayer();
        updateObstacles();
    }

    if (currentRoom === "attic") {
        drawGear(170, 160, 32, performance.now() / 1000);
        drawGyroscope();
        drawDoor();
    } else {
        drawTreasureChest();
        drawObstacles();

        gems.forEach(drawGem);
    }

    drawPlayer();
    drawParticles();
    drawHUD();
    drawHint();

    if (victory || gameOver) {
        drawEndScreen();
    }

    requestAnimationFrame(gameLoop);
}

canvas.addEventListener("click", (e) => {
    if (!victory && !gameOver) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    if (x >= 300 && x <= 500 && y >= 320 && y <= 375) {
        resetGame();
    }
});
