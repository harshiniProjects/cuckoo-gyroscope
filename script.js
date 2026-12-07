
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 450;

let gameStarted = false;
let currentRoom = "attic";

const keys = {};

const player = {
    x: 100,
    y: 330,
    width: 35,
    height: 50,
    speed: 3.5
};

let gyroActivated = false;
let doorUnlocked = false;
let doorOpen = false;
let doorProgress = 0;
let treasureOpened = false;
let message = "Find and activate the gyroscope!";
let messageTimer = 0;

const gyroscope = {
    x: 400,
    y: 315,
    radius: 55,
    angle: 0
};

const door = {
    x: 735,
    y: 290,
    width: 45,
    height: 110
};

const chest = {
    x: 400,
    y: 330,
    width: 90,
    height: 65
};

function showMessage(text) {
    message = text;
    messageTimer = 180;
}

function distance(x1, y1, x2, y2) {
    return Math.hypot(x1 - x2, y1 - y2);
}

document.addEventListener("keydown", (e) => {
    keys[e.key.toLowerCase()] = true;

    if (e.key.toLowerCase() === "e" && gameStarted) {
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
        // Activate gyroscope
        if (!gyroActivated &&
            distance(px, py, gyroscope.x, gyroscope.y) < 100) {
            gyroActivated = true;
            doorUnlocked = true;
            showMessage("GYROSCOPE ACTIVATED! DOOR UNLOCKED!");
            return;
        }

        // Open door
        if (doorUnlocked &&
            distance(px, py, door.x, door.y + 50) < 110) {
            if (!doorOpen) {
                doorOpen = true;
                showMessage("DOOR OPENED! ENTER THE TREASURE ROOM!");
            } else {
                currentRoom = "treasure";
                player.x = 100;
                player.y = 330;
                showMessage("WELCOME TO THE TREASURE ROOM!");
            }
            return;
        }

        if (!gyroActivated) {
            showMessage("Go near the gyroscope and press E!");
        } else if (!doorUnlocked) {
            showMessage("Activate the gyroscope first!");
        } else {
            showMessage("Go near the door and press E!");
        }
    } else {
        if (!treasureOpened &&
            distance(px, py, chest.x + 45, chest.y + 30) < 110) {
            treasureOpened = true;
            showMessage("TREASURE FOUND! CONGRATULATIONS!");
        } else if (treasureOpened) {
            showMessage("TREASURE COLLECTED!");
        } else {
            showMessage("Go near the treasure chest and press E!");
        }
    }
}

function updatePlayer() {
    if (keys["arrowup"] || keys["w"]) player.y -= player.speed;
    if (keys["arrowdown"] || keys["s"]) player.y += player.speed;
    if (keys["arrowleft"] || keys["a"]) player.x -= player.speed;
    if (keys["arrowright"] || keys["d"]) player.x += player.speed;

    player.x = Math.max(10, Math.min(canvas.width - player.width - 10, player.x));
    player.y = Math.max(100, Math.min(canvas.height - player.height - 10, player.y));
}

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, 450);
    gradient.addColorStop(0, "#20243b");
    gradient.addColorStop(1, "#654b38");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 450);

    // Floor
    ctx.fillStyle = "#503b2e";
    ctx.fillRect(0, 390, 800, 60);

    ctx.strokeStyle = "#8a6849";
    ctx.lineWidth = 2;

    for (let x = 0; x < 800; x += 80) {
        ctx.beginPath();
        ctx.moveTo(x, 390);
        ctx.lineTo(x, 450);
        ctx.stroke();
    }

    // Window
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

    // Wall decorations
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
        ctx.rotate((Math.PI * 2 / teeth) * i);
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

    drawGear(gyroscope.x, gyroscope.y, 48, 12, gyroscope.angle, "#b5b5b5");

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
    // Door frame
    ctx.fillStyle = "#d5a45d";
    ctx.fillRect(door.x - 8, door.y - 8, door.width + 16, door.height + 8);

    if (!doorOpen) {
        ctx.fillStyle = doorUnlocked ? "#8b552d" : "#40302a";
        ctx.fillRect(door.x, door.y, door.width, door.height);

        ctx.strokeStyle = doorUnlocked ? "#ffd166" : "#777";
        ctx.lineWidth = 3;
        ctx.strokeRect(door.x, door.y, door.width, door.height);

        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.arc(door.x + 34, door.y + 55, 4, 0, Math.PI * 2);
        ctx.fill();
    } else {
        // Open door drawn to the side
        ctx.fillStyle = "#8b552d";
        ctx.fillRect(door.x + 40, door.y, 12, door.height);

        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = 3;
        ctx.strokeRect(door.x + 40, door.y, 12, door.height);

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

    // Glowing lights
    for (let i = 0; i < 5; i++) {
        ctx.fillStyle = "rgba(255,209,102,0.15)";
        ctx.beginPath();
        ctx.arc(100 + i * 150, 150, 35, 0, Math.PI * 2);
        ctx.fill();
    }

    drawTreasureChest();
}

function drawTreasureChest() {
    ctx.fillStyle = "#8b4513";
    ctx.fillRect(chest.x, chest.y + 20, chest.width, 45);

    ctx.fillStyle = "#d69b32";
    ctx.fillRect(chest.x, chest.y + 15, chest.width, 15);

    ctx.fillStyle = "#ffd166";
    ctx.fillRect(chest.x + 38, chest.y + 25, 14, 20);

    ctx.strokeStyle = "#ffcf5c";
    ctx.lineWidth = 3;
    ctx.strokeRect(chest.x, chest.y + 20, chest.width, 45);

    if (treasureOpened) {
        ctx.fillStyle = "#fff176";
        ctx.beginPath();
        ctx.arc(chest.x + 45, chest.y - 15, 20, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 18px Arial";
        ctx.fillText("TREASURE FOUND!", 340, 270);
    }
}

function drawPlayer() {
    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath();
    ctx.ellipse(player.x + 17, player.y + 49, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = "#2878c8";
    ctx.fillRect(player.x + 5, player.y + 19, 25, 28);

    // Head
    ctx.fillStyle = "#f2c49b";
    ctx.beginPath();
    ctx.arc(player.x + 17, player.y + 12, 12, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = "#34251f";
    ctx.beginPath();
    ctx.arc(player.x + 17, player.y + 7, 12, Math.PI, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.fillStyle = "#252525";
    ctx.fillRect(player.x + 7, player.y + 45, 8, 5);
    ctx.fillRect(player.x + 21, player.y + 45, 8, 5);
}

function drawHUD() {
    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.fillRect(10, 10, 240, 55);

    ctx.fillStyle = "#ffffff";
    ctx.font = "15px Arial";
    ctx.fillText("Room: " + (currentRoom === "attic" ? "Attic" : "Treasure Room"), 22, 32);
    ctx.fillText("Gyroscope: " + (gyroActivated ? "Activated" : "Inactive"), 22, 53);

    if (messageTimer > 0) {
        ctx.fillStyle = "rgba(0,0,0,0.8)";
        ctx.fillRect(190, 75, 420, 42);

        ctx.fillStyle = "#ffe082";
        ctx.font = "bold 16px Arial";
        ctx.textAlign = "center";
        ctx.fillText(message, 400, 102);
        ctx.textAlign = "left";

        messageTimer--;
    }

    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;

    if (currentRoom === "attic") {
        if (!gyroActivated && distance(px, py, gyroscope.x, gyroscope.y) < 100) {
            drawHint("Press E to activate gyroscope");
        } else if (doorUnlocked && distance(px, py, door.x, door.y + 50) < 110) {
            drawHint("Press E to " + (doorOpen ? "enter room" : "open door"));
        }
    } else if (!treasureOpened &&
        distance(px, py, chest.x + 45, chest.y + 30) < 110) {
        drawHint("Press E to open treasure");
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

function gameLoop() {
    if (!gameStarted) return;

    updatePlayer();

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

    requestAnimationFrame(gameLoop);
}

// Optional start functions for existing HTML buttons
function startGame() {
    const home = document.getElementById("homeScreen");
    const screen = document.getElementById("gameScreen");

    if (home) home.style.display = "none";
    if (screen) screen.style.display = "block";

    gameStarted = true;
    requestAnimationFrame(gameLoop);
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
