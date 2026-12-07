
const instructionBox = document.getElementById("instructionBox");
const gameScreen = document.getElementById("gameScreen");
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function showInstructions() {
    instructionBox.style.display = "block";
}

function closeInstructions() {
    instructionBox.style.display = "none";
}

function startGame() {
    instructionBox.style.display = "none";
    gameScreen.style.display = "block";

    drawGame();
}

function backToHome() {
    gameScreen.style.display = "none";
}

function drawGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background
    ctx.fillStyle = "#29232b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Floor
    ctx.fillStyle = "#80552f";
    ctx.fillRect(0, 390, 800, 60);

    // Gyroscope
    ctx.save();
    ctx.translate(400, 210);

    ctx.strokeStyle = "#e6ad48";
    ctx.lineWidth = 8;

    ctx.beginPath();
    ctx.arc(0, 0, 80, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#d8d8d8";
    ctx.lineWidth = 5;

    ctx.beginPath();
    ctx.ellipse(0, 0, 45, 80, Math.PI / 4, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#ffc45c";
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Title
    ctx.fillStyle = "white";
    ctx.font = "24px Arial";
    ctx.textAlign = "center";
    ctx.fillText("CLOCKWORK GYROSCOPE", 400, 70);

    ctx.font = "16px Arial";
    ctx.fillText("Phase 1 - Project Setup", 400, 110);
}
