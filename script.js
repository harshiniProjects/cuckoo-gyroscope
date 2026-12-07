
const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const instructionBox = document.getElementById("instructionBox");

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function showInstructions() {
    instructionBox.style.display = "block";
}

function closeInstructions() {
    instructionBox.style.display = "none";
}

function startGame() {
    homeScreen.style.display = "none";
    gameScreen.style.display = "block";

    drawGame();
}

function backToHome() {
    gameScreen.style.display = "none";
    homeScreen.style.display = "block";
    instructionBox.style.display = "none";
}

function drawGame() {

    // BACKGROUND
    const gradient = ctx.createLinearGradient(
        0, 0, 0, 450
    );

    gradient.addColorStop(0, "#242735");
    gradient.addColorStop(1, "#57402e");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 450);

    // ATTIC WALL PANELS
    ctx.strokeStyle = "#8b6740";
    ctx.lineWidth = 3;

    for (let x = 40; x < 800; x += 120) {
        ctx.strokeRect(x, 30, 90, 280);
    }

    // DECORATIVE CLOCK
    ctx.fillStyle = "#c99545";
    ctx.beginPath();
    ctx.arc(100, 110, 35, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#29232b";
    ctx.beginPath();
    ctx.arc(100, 110, 29, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#ffdc91";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(100, 110);
    ctx.lineTo(100, 90);
    ctx.moveTo(100, 110);
    ctx.lineTo(115, 115);
    ctx.stroke();

    // FLOOR
    ctx.fillStyle = "#704525";
    ctx.fillRect(0, 370, 800, 80);

    ctx.strokeStyle = "#b57a40";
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
    ctx.translate(400, 210);

    // Outer ring
    ctx.strokeStyle = "#e6ad48";
    ctx.lineWidth = 9;

    ctx.beginPath();
    ctx.arc(0, 0, 85, 0, Math.PI * 2);
    ctx.stroke();

    // Inner ring
    ctx.strokeStyle = "#d8d8d8";
    ctx.lineWidth = 6;

    ctx.beginPath();
    ctx.ellipse(0, 0, 48, 78, Math.PI / 4, 0, Math.PI * 2);
    ctx.stroke();

    // Center
    ctx.fillStyle = "#ffc45c";
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#704525";
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // GAME TITLE
    ctx.fillStyle = "#ffdc91";
    ctx.font = "bold 23px Arial";
    ctx.textAlign = "center";
    ctx.fillText("CLOCKWORK ATTIC", 400, 55);

    // DESTINATION
    ctx.fillStyle = "#4caf50";
    ctx.fillRect(700, 300, 45, 70);

    ctx.fillStyle = "white";
    ctx.font = "14px Arial";
    ctx.fillText("GOAL", 722, 290);

    // PHASE LABEL
    ctx.fillStyle = "white";
    ctx.font = "16px Arial";
    ctx.fillText("PHASE 2 - GAME CANVAS SETUP", 400, 425);
}
