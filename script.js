
const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const instructionBox = document.getElementById("instructionBox");

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let animationId = null;
let animationTime = 0;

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
    animateGame();
}

function backToHome() {
    gameScreen.style.display = "none";
    homeScreen.style.display = "block";
    instructionBox.style.display = "none";

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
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

// ANIMATED PENDULUM CLOCK
function drawPendulumClock(x, y, time) {
    ctx.fillStyle = "#704525";
    ctx.fillRect(x, y, 55, 180);

    ctx.strokeStyle = "#d9a04e";
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, 55, 180);

    // Clock face
    ctx.fillStyle = "#28232a";
    ctx.beginPath();
    ctx.arc(x + 27, y + 32, 20, 0, Math.PI * 2);
    ctx.fill();

    // Animated clock hands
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

    // Pendulum rod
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

    // Pendulum weight
    ctx.fillStyle = "#e5ad4c";
    ctx.beginPath();
    ctx.arc(0, 105, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#fff0b0";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
}

// MAIN GAME
function drawGame(time) {

    // BACKGROUND
    const gradient = ctx.createLinearGradient(0, 0, 0, 450);
    gradient.addColorStop(0, "#182331");
    gradient.addColorStop(1, "#76502d");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 450);

    // ROOF
    ctx.fillStyle = "#39251a";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(400, 90);
    ctx.lineTo(800, 0);
    ctx.closePath();
    ctx.fill();

    // WALL PANELS
    ctx.strokeStyle = "#9a7041";
    ctx.lineWidth = 4;

    for (let x = 20; x < 800; x += 100) {
        ctx.strokeRect(x, 90, 80, 250);
    }

    // WINDOWS
    drawWindow(150, 115);
    drawWindow(500, 115);

    // ANIMATED GEARS
    drawGear(
        80, 270, 42, 12,
        "#bd873d", time * 0.8
    );

    drawGear(
        720, 270, 35, 10,
        "#d3a24f", -time * 1.1
    );

    drawGear(
        660, 115, 23, 10,
        "#a86d32", time * 1.5
    );

    drawGear(
        110, 110, 20, 10,
        "#d3a24f", -time * 1.4
    );

    // ANIMATED CLOCK
    drawPendulumClock(370, 120, time);

    // DECORATIVE PIPES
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

    // FLOOR
    ctx.fillStyle = "#54331e";
    ctx.fillRect(0, 370, 800, 80);

    ctx.strokeStyle = "#a6753c";
    ctx.lineWidth = 2;

    for (let x = 0; x < 800; x += 80) {
        ctx.strokeRect(x, 370, 80, 80);
    }

    // PLATFORM
    ctx.fillStyle = "#c99545";
    ctx.fillRect(280, 320, 240, 15);

    ctx.fillStyle = "#704525";
    ctx.fillRect(300, 335, 15, 35);
    ctx.fillRect(485, 335, 15, 35);

    // GYROSCOPE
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

    // DESTINATION
    ctx.fillStyle = "#37b95b";
    ctx.fillRect(710, 300, 45, 70);

    ctx.fillStyle = "white";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    ctx.fillText("GOAL", 732, 290);

    // TITLE
    ctx.fillStyle = "#ffdc91";
    ctx.font = "bold 22px Arial";
    ctx.fillText("CLOCKMAKER ATTIC", 400, 35);

    ctx.fillStyle = "white";
    ctx.font = "14px Arial";
    ctx.fillText("PHASE 4 - MECHANICAL ANIMATION", 400, 430);
}

// ANIMATION LOOP
function animateGame() {
    animationTime += 0.016;

    drawGame(animationTime);

    animationId = requestAnimationFrame(animateGame);
}
