
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 450;

const player = {
    x: 100,
    y: 330,
    width: 42,
    height: 65,
    speed: 4,
    facing: 1,
    moving: false,
    walkTime: 0
};

const keys = {};
let animationTime = 0;
let gameRunning = false;

let nearGyroscope = false;
let gyroscopeActivated = false;

let doorUnlocked = false;
let doorOpen = false;
let doorProgress = 0;
let nearDoor = false;

let message = "Explore the clockmaker's attic!";

window.addEventListener("keydown", (e) => {
    keys[e.key.toLowerCase()] = true;

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
    }

    if (e.key.toLowerCase() === "e") {
        if (nearGyroscope && !gyroscopeActivated) {
            activateGyroscope();
        } else if (nearDoor && doorUnlocked && !doorOpen) {
            openDoor();
        }
    }
});

window.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});

function showInstructions() {
    document.getElementById("instructionBox").style.display = "block";
}

function closeInstructions() {
    document.getElementById("instructionBox").style.display = "none";
}

function startGame() {
    document.getElementById("homeScreen").style.display = "none";
    document.getElementById("gameScreen").style.display = "block";
    gameLoop();
}

function backToHome() {
    document.getElementById("gameScreen").style.display = "none";
    document.getElementById("homeScreen").style.display = "block";
}

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, 450);
    gradient.addColorStop(0, "#252b45");
    gradient.addColorStop(1, "#55402e");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 450);

    ctx.fillStyle = "#765238";
    ctx.fillRect(0, 405, 800, 45);

    ctx.strokeStyle = "#b58a58";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 405);
    ctx.lineTo(800, 405);
    ctx.stroke();

    drawWindow(120, 65);
    drawWindow(550, 65);
}

function drawWindow(x, y) {
    ctx.fillStyle = "#182c4a";
    ctx.fillRect(x, y, 100, 105);

    ctx.strokeStyle = "#d9b56d";
    ctx.lineWidth = 7;
    ctx.strokeRect(x, y, 100, 105);

    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 50, y);
    ctx.lineTo(x + 50, y + 105);
    ctx.moveTo(x, y + 52);
    ctx.lineTo(x + 100, y + 52);
    ctx.stroke();
}

function drawGear(x, y, radius, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    ctx.fillStyle = "#bd8b42";

    for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6);
        ctx.fillRect(-5, -radius - 9, 10, 18);
    }

    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#46321f";
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawPendulum() {
    ctx.fillStyle = "#6e4626";
    ctx.fillRect(365, 55, 70, 230);

    ctx.fillStyle = "#f1d49b";
    ctx.beginPath();
    ctx.arc(400, 105, 25, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#51351e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(400, 105);
    ctx.lineTo(400, 90);
    ctx.moveTo(400, 105);
    ctx.lineTo(412, 105);
    ctx.stroke();

    const swing = Math.sin(animationTime * 0.002) * 0.5;

    ctx.save();
    ctx.translate(400, 160);
    ctx.rotate(swing);

    ctx.strokeStyle = "#d8b56b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 95);
    ctx.stroke();

    ctx.fillStyle = "#d8b56b";
    ctx.beginPath();
    ctx.arc(0, 100, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

// GYROSCOPE
function drawGyroscope() {
    const rotation = animationTime * 0.001;

    ctx.save();
    ctx.translate(400, 320);

    if (gyroscopeActivated) {
        ctx.shadowColor = "#42f5e6";
        ctx.shadowBlur = 25;
    }

    ctx.save();
    ctx.rotate(rotation);
    ctx.strokeStyle = gyroscopeActivated ? "#48f5df" : "#d8a94e";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.ellipse(0, 0, 65, 85, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.rotate(-rotation * 1.5);
    ctx.strokeStyle = "#a9c7d7";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(0, 0, 80, 38, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.rotate(rotation * 0.8);
    ctx.strokeStyle = "#bc7045";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 42, 72, Math.PI / 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = gyroscopeActivated ? "#48f5df" : "#e8c36e";
    ctx.fillRect(-5, -48, 10, 96);

    ctx.fillStyle = gyroscopeActivated ? "#48f5df" : "#ffd45c";
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    ctx.fillStyle = "#8b5a32";
    ctx.fillRect(365, 390, 70, 12);
}

// PHASE 10 - MECHANICAL DOOR
function drawDoor() {
    const doorX = 700;
    const doorY = 220;
    const doorWidth = 70;
    const doorHeight = 185;

    // Door frame
    ctx.fillStyle = "#c99b57";
    ctx.fillRect(690, 210, 90, 195);

    // Dark doorway
    ctx.fillStyle = "#111827";
    ctx.fillRect(doorX, doorY, doorWidth, doorHeight);

    // Door animation
    ctx.save();

    const angle = doorProgress * Math.PI / 2;
    ctx.translate(doorX, doorY + doorHeight);
    ctx.rotate(-angle);

    ctx.fillStyle = doorUnlocked ? "#9b6935" : "#5c3b25";
    ctx.fillRect(0, -doorHeight, doorWidth, doorHeight);

    // Door panels
    ctx.strokeStyle = "#e4bd76";
    ctx.lineWidth = 4;
    ctx.strokeRect(8, -doorHeight + 10, 54, 75);
    ctx.strokeRect(8, -doorHeight + 95, 54, 75);

    // Door handle
    ctx.fillStyle = "#f5d36d";
    ctx.beginPath();
    ctx.arc(55, -90, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Lock symbol
    if (!doorUnlocked) {
        ctx.fillStyle = "#f5d36d";
        ctx.font = "bold 25px Arial";
        ctx.fillText("🔒", 716, 325);
    } else {
        ctx.fillStyle = "#48f5df";
        ctx.font = "bold 17px Arial";
        ctx.fillText("UNLOCKED", 694, 195);
    }
}

function activateGyroscope() {
    gyroscopeActivated = true;
    doorUnlocked = true;
    message = "Gyroscope activated! Mechanical door unlocked!";
}

function openDoor() {
    doorOpen = true;
    message = "Door opening! New area discovered!";
}

function updatePlayer() {
    let dx = 0;
    let dy = 0;

    if (keys["arrowleft"] || keys["a"]) dx--;
    if (keys["arrowright"] || keys["d"]) dx++;
    if (keys["arrowup"] || keys["w"]) dy--;
    if (keys["arrowdown"] || keys["s"]) dy++;

    player.moving = dx !== 0 || dy !== 0;

    if (player.moving) {
        const length = Math.sqrt(dx * dx + dy * dy);

        player.x += (dx / length) * player.speed;
        player.y += (dy / length) * player.speed;

        if (dx !== 0) player.facing = dx > 0 ? 1 : -1;

        player.walkTime += 0.15;
    }

    player.x = Math.max(5, Math.min(800 - player.width - 5, player.x));
    player.y = Math.max(170, Math.min(405 - player.height, player.y));

    const centerX = player.x + player.width / 2;
    const centerY = player.y + player.height / 2;

    const gyroDistance = Math.hypot(centerX - 400, centerY - 320);
    nearGyroscope = gyroDistance < 115;

    const doorDistance = Math.hypot(centerX - 735, centerY - 320);
    nearDoor = doorDistance < 100;

    if (nearDoor && !doorUnlocked) {
        message = "Door locked! Activate the Gyroscope first.";
    } else if (nearDoor && doorUnlocked && !doorOpen) {
        message = "Press E to open the Mechanical Door";
    } else if (doorOpen) {
        message = "Mechanical Door Opened! Explore the new area!";
    } else if (nearGyroscope && !gyroscopeActivated) {
        message = "Press E to activate the Gyroscope";
    } else if (!gyroscopeActivated) {
        message = "Explore the attic and find the Gyroscope";
    }
    
    if (doorOpen) {
        doorProgress = Math.min(1, doorProgress + 0.025);
    }
}

function drawClockmaker() {
    const walk = player.moving ? Math.sin(player.walkTime) * 5 : 0;

    ctx.save();
    ctx.translate(player.x + player.width / 2, player.y);
    ctx.scale(player.facing, 1);

    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 64, 25, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#20263b";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-9, 43);
    ctx.lineTo(-10 + walk, 59);
    ctx.moveTo(9, 43);
    ctx.lineTo(10 - walk, 59);
    ctx.stroke();

    ctx.fillStyle = "#171717";
    ctx.fillRect(-18 + walk, 56, 17, 8);
    ctx.fillRect(5 - walk, 56, 17, 8);

    ctx.fillStyle = "#a94732";
    ctx.fillRect(-17, 20, 34, 27);

    ctx.fillStyle = "#e0b66b";
    ctx.fillRect(-4, 21, 8, 24);

    ctx.strokeStyle = "#e6b783";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-15, 25);
    ctx.lineTo(-22, 39 + walk);
    ctx.moveTo(15, 25);
    ctx.lineTo(22, 39 - walk);
    ctx.stroke();

    ctx.fillStyle = "#d99b69";
    ctx.fillRect(-5, 14, 10, 9);

    ctx.fillStyle = "#f0bd8c";
    ctx.beginPath();
    ctx.arc(0, 9, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#35251e";
    ctx.beginPath();
    ctx.arc(0, 3, 13, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#171717";
    ctx.beginPath();
    ctx.arc(6, 9, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#302a25";
    ctx.fillRect(-16, -8, 32, 6);
    ctx.fillRect(-10, -23, 20, 16);

    ctx.fillStyle = "#d5a34e";
    ctx.fillRect(-10, -10, 20, 3);

    ctx.restore();
}

function drawGame() {
    ctx.clearRect(0, 0, 800, 450);

    drawBackground();

    drawGear(80, 270, 35, animationTime * 0.001);
    drawGear(720, 270, 35, -animationTime * 0.001);
    drawGear(670, 210, 22, animationTime * 0.002);
    drawGear(160, 190, 22, -animationTime * 0.002);

    drawPendulum();
    drawGyroscope();
    drawDoor();

    ctx.fillStyle = "#a87945";
    ctx.fillRect(280, 360, 150, 12);

    drawClockmaker();

    ctx.fillStyle = "rgba(0,0,0,0.8)";
    ctx.fillRect(190, 65, 420, 42);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px Arial";
    ctx.textAlign = "center";
    ctx.fillText(message, 400, 92);

    ctx.textAlign = "left";
    ctx.font = "bold 18px Arial";
    ctx.fillText("G1021 - CUCKOO GYROSCOPE", 20, 30);

    ctx.fillStyle = gyroscopeActivated ? "#48f5df" : "#ffffff";
    ctx.fillText(
        gyroscopeActivated ? "GYROSCOPE: ACTIVATED" : "GYROSCOPE: NOT ACTIVATED",
        20,
        55
    );

    if (nearGyroscope && !gyroscopeActivated) {
        ctx.fillStyle = "#ffe28a";
        ctx.font = "bold 17px Arial";
        ctx.textAlign = "center";
        ctx.fillText("PRESS E TO INTERACT", 400, 430);
    }

    if (nearDoor && doorUnlocked && !doorOpen) {
        ctx.fillStyle = "#ffe28a";
        ctx.font = "bold 17px Arial";
        ctx.textAlign = "center";
        ctx.fillText("PRESS E TO OPEN DOOR", 400, 430);
    }

    ctx.textAlign = "left";
}

function gameLoop() {
    if (gameRunning) return;

    gameRunning = true;

    function animate() {
        animationTime += 16;

        updatePlayer();
        drawGame();

        requestAnimationFrame(animate);
    }

    animate();
}

if (document.getElementById("gameScreen")) {
    if (getComputedStyle(document.getElementById("gameScreen")).display !== "none") {
        gameLoop();
    }
}
