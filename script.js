
const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const instructionBox = document.getElementById("instructionBox");

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// PLAYER
const player = {
    x: 220,
    y: 350,
    width: 42,
    height: 65,
    speed: 4
};

// KEYBOARD
const keys = {};

let animationId = null;
let animationTime = 0;
let lastTime = 0;

window.addEventListener("keydown", function(event) {
    if (gameScreen.style.display !== "block") return;

    const key = event.key.toLowerCase();

    if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        event.preventDefault();
    }

    keys[key] = true;
});

window.addEventListener("keyup", function(event) {
    keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", function() {
    Object.keys(keys).forEach(key => keys[key] = false);
});

// HOME FUNCTIONS
function showInstructions() {
    instructionBox.style.display = "block";
}

function closeInstructions() {
    instructionBox.style.display = "none";
}

function startGame() {
    homeScreen.style.display = "none";
    gameScreen.style.display = "block";

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
    }

    animationTime = 0;
    lastTime = 0;

    player.x = 220;
    player.y = 350;

    animateGame();
}

function backToHome() {
    gameScreen.style.display = "none";
    homeScreen.style.display = "block";
    instructionBox.style.display = "none";

    Object.keys(keys).forEach(key => keys[key] = false);

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
}

// PHASE 6: PLAYER MOVEMENT
function updatePlayer(deltaTime) {

    let dx = 0;
    let dy = 0;

    if (keys["arrowleft"] || keys["a"]) {
        dx -= 1;
    }

    if (keys["arrowright"] || keys["d"]) {
        dx += 1;
    }

    if (keys["arrowup"] || keys["w"]) {
        dy -= 1;
    }

    if (keys["arrowdown"] || keys["s"]) {
        dy += 1;
    }

    // Prevent faster diagonal movement
    if (dx !== 0 && dy !== 0) {
        dx *= 0.7071;
        dy *= 0.7071;
    }

    const movement = player.speed * deltaTime / 16.67;

    player.x += dx * movement;
    player.y += dy * movement;

    // Keep player inside canvas
    player.x = Math.max(25, Math.min(775, player.x));

    player.y = Math.max(110, Math.min(447, player.y));
}

// ROTATING GEAR
function drawGear(x, y, radius, teeth, color, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    ctx.fillStyle = color;
    ctx.strokeStyle = "#3b2615";
    ctx.lineWidth = 3;

    ctx.beginPath();

    for (let i = 0; i < teeth * 2; i++) {
        const angle = Math.PI * 2 * i / (teeth * 2);
        const r = i % 2 === 0 ? radius : radius * 0.83;

        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;

        if (i === 0) {
            ctx.moveTo(px, py);
        } else {
            ctx.lineTo(px, py);
        }
    }

    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#49301b";
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#f0bd58";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.3, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#f0bd58";
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.12, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

// WINDOW
function drawWindow(x, y) {
    ctx.fillStyle = "#3a2418";
    ctx.fillRect(x, y, 150, 120);

    ctx.fillStyle = "#243b50";
    ctx.fillRect(x + 10, y + 10, 130, 100);

    ctx.fillStyle = "#d69a4a";
    ctx.fillRect(x + 70, y + 10, 6, 100);
    ctx.fillRect(x + 10, y + 57, 130, 6);

    ctx.strokeStyle = "#e4ad59";
    ctx.lineWidth = 7;
    ctx.strokeRect(x, y, 150, 120);

    ctx.fillStyle = "#f4d58a";
    ctx.beginPath();
    ctx.arc(x + 110, y + 30, 12, 0, Math.PI * 2);
    ctx.fill();
}

// PENDULUM CLOCK
function drawPendulumClock(x, y, time) {
    ctx.fillStyle = "#704525";
    ctx.fillRect(x, y, 55, 180);

    ctx.strokeStyle = "#d9a04e";
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, 55, 180);

    ctx.fillStyle = "#28232a";
    ctx.beginPath();
    ctx.arc(x + 27, y + 32, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(x + 27, y + 32);
    ctx.rotate(time * 0.5);

    ctx.strokeStyle = "#ffdc91";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -14);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(x + 27, y + 32);
    ctx.rotate(time * 0.05);

    ctx.strokeStyle = "#f0bd58";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(12, 0);
    ctx.stroke();
    ctx.restore();

    const swing = Math.sin(time * 2) * 0.45;

    ctx.save();
    ctx.translate(x + 27, y + 55);
    ctx.rotate(swing);

    ctx.strokeStyle = "#d9a04e";
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 90);
    ctx.stroke();

    ctx.fillStyle = "#e5ad4c";
    ctx.beginPath();
    ctx.arc(0, 105, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

// PLAYER CHARACTER
function drawClockmaker(x, y, time) {
    ctx.save();
    ctx.translate(x, y);

    const bob = Math.sin(time * 3) * 2;
    ctx.translate(0, bob);

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 3, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.fillStyle = "#352b28";
    ctx.fillRect(-13, -18, 10, 20);
    ctx.fillRect(4, -18, 10, 20);

    // Shoes
    ctx.fillStyle = "#211a16";
    ctx.fillRect(-17, -2, 16, 6);
    ctx.fillRect(3, -2, 17, 6);

    // Body
    ctx.fillStyle = "#8b542c";
    ctx.beginPath();
    ctx.roundRect(-17, -49, 34, 34, 6);
    ctx.fill();

    // Coat details
    ctx.strokeStyle = "#e5b65e";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(0, -46);
    ctx.lineTo(0, -17);
    ctx.stroke();

    // Buttons
    ctx.fillStyle = "#ffda80";
    ctx.beginPath();
    ctx.arc(-5, -39, 2, 0, Math.PI * 2);
    ctx.arc(-5, -29, 2, 0, Math.PI * 2);
    ctx.fill();

    // Arms
    ctx.strokeStyle = "#8b542c";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(-15, -43);
    ctx.lineTo(-23, -27);
    ctx.moveTo(15, -43);
    ctx.lineTo(23, -29);
    ctx.stroke();

    // Hands
    ctx.fillStyle = "#e6b68b";
    ctx.beginPath();
    ctx.arc(-23, -26, 4, 0, Math.PI * 2);
    ctx.arc(23, -28, 4, 0, Math.PI * 2);
    ctx.fill();

    // Neck
    ctx.fillStyle = "#e6b68b";
    ctx.fillRect(-5, -57, 10, 10);

    // Face
    ctx.fillStyle = "#e6b68b";
    ctx.beginPath();
    ctx.arc(0, -67, 15, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = "#38251b";
    ctx.beginPath();
    ctx.arc(0, -76, 14, Math.PI, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = "#201713";
    ctx.beginPath();
    ctx.arc(-5, -68, 2, 0, Math.PI * 2);
    ctx.arc(5, -68, 2, 0, Math.PI * 2);
    ctx.fill();

    // Smile
    ctx.strokeStyle = "#75402d";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -64, 5, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // Hat
    ctx.fillStyle = "#49301d";
    ctx.fillRect(-18, -88, 36, 7);
    ctx.fillRect(-12, -105, 24, 18);

    ctx.fillStyle = "#d9a04e";
    ctx.fillRect(-12, -91, 24, 4);

    ctx.fillStyle = "#f4c568";
    ctx.beginPath();
    ctx.arc(0, -101, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

// MAIN GAME ENVIRONMENT
function drawGame(time) {

    // Background
    const gradient = ctx.createLinearGradient(0, 0, 0, 450);
    gradient.addColorStop(0, "#182331");
    gradient.addColorStop(1, "#76502d");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 450);

    // Roof
    ctx.fillStyle = "#39251a";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(400, 90);
    ctx.lineTo(800, 0);
    ctx.closePath();
    ctx.fill();

    // Wall panels
    ctx.strokeStyle = "#9a7041";
    ctx.lineWidth = 4;

    for (let x = 20; x < 800; x += 100) {
        ctx.strokeRect(x, 90, 80, 250);
    }

    // Windows
    drawWindow(150, 115);
    drawWindow(500, 115);

    // Animated gears
    drawGear(80, 270, 42, 12, "#bd873d", time * 0.8);
    drawGear(720, 270, 35, 10, "#d3a24f", -time * 1.1);
    drawGear(660, 115, 23, 10, "#a86d32", time * 1.5);
    drawGear(110, 110, 20, 10, "#d3a24f", -time * 1.4);

    // Pendulum clock
    drawPendulumClock(370, 120, time);

    // Pipes
    ctx.strokeStyle = "#d09b4c";
    ctx.lineWidth = 9;

    ctx.beginPath();
    ctx.moveTo(20, 90);
    ctx.lineTo(20, 65);
    ctx.lineTo(110, 65);

    ctx.moveTo(780, 90);
    ctx.lineTo(780, 65);
    ctx.lineTo(700, 65);
    ctx.stroke();

    // Floor
    ctx.fillStyle = "#54331e";
    ctx.fillRect(0, 370, 800, 80);

    ctx.strokeStyle = "#a6753c";
    ctx.lineWidth = 2;

    for (let x = 0; x < 800; x += 80) {
        ctx.strokeRect(x, 370, 80, 80);
    }

    // Platform
    ctx.fillStyle = "#c99545";
    ctx.fillRect(280, 320, 240, 15);

    ctx.fillStyle = "#704525";
    ctx.fillRect(300, 335, 15, 35);
    ctx.fillRect(485, 335, 15, 35);

    // Gyroscope
    ctx.save();
    ctx.translate(400, 260);

    ctx.strokeStyle = "#e6ad48";
    ctx.lineWidth = 9;

    ctx.beginPath();
    ctx.arc(0, 0, 75, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(time * 0.7);

    ctx.strokeStyle = "#eeeeee";
    ctx.lineWidth = 6;

    ctx.beginPath();
    ctx.ellipse(0, 0, 42, 68, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#ffc45c";
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Goal
    ctx.fillStyle = "#37b95b";
    ctx.fillRect(710, 300, 45, 70);

    ctx.fillStyle = "white";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    ctx.fillText("GOAL", 732, 290);

    // Player
    drawClockmaker(player.x, player.y, time);

    // Title
    ctx.fillStyle = "#ffdc91";
    ctx.font = "bold 22px Arial";
    ctx.fillText("CLOCKMAKER ATTIC", 400, 35);

    ctx.fillStyle = "white";
    ctx.font = "14px Arial";
    ctx.fillText("PHASE 6 - PLAYER MOVEMENT", 400, 430);
}

// ANIMATION LOOP
function animateGame(timestamp) {

    if (lastTime === 0) {
        lastTime = timestamp;
    }

    const deltaTime = Math.min(timestamp - lastTime, 50);
    lastTime = timestamp;

    animationTime += deltaTime / 1000;

    updatePlayer(deltaTime);
    drawGame(animationTime);

    animationId = requestAnimationFrame(animateGame);
}
