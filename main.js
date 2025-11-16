const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const gameOverMessage = document.getElementById('game-over-message');
const finalScoreDisplay = document.getElementById('final-score');
const restartButton = document.getElementById('restart-button');
const splashScreen = document.getElementById('splash-screen');
const mainMenu = document.getElementById('main-menu');
const playButton = document.getElementById('play-button');
const scoreContainer = document.querySelector('.score-container');

const gridSize = 20;
const tileCount = canvas.width / gridSize;

const SNAKE_COLOR = '#00ffff';
const FOOD_COLOR = '#DA70D6';
const HEAD_COLOR = '#FFFFFF';

const POWER_UP_COLOR = '#FFFF00';
const POWER_DOWN_COLOR = '#FF0000';
const POWER_SPAWN_CHANCE = 0.5;
const POWER_DURATION = 5000;

let snake = [
    { x: 10, y: 10 }
];
let food = { x: 15, y: 10 };
let velocity = { x: 0, y: 0 };
let score = 0;
let isGameOver = false;
let gameLoop;

let powerUp = null;
let baseSpeed = 10;
let currentSpeed = 10;
let powerUpTimer;

function showSplashScreen() {
    splashScreen.classList.remove('hidden');
    mainMenu.classList.add('hidden');
    gameOverMessage.classList.add('hidden');
    scoreContainer.classList.add('hidden');
    canvas.classList.add('hidden');
}

function showMainMenu() {
    splashScreen.classList.add('hidden');
    mainMenu.classList.remove('hidden');
    gameOverMessage.classList.add('hidden');
    scoreContainer.classList.add('hidden');
    canvas.classList.add('hidden');
}

function showGameElements() {
    splashScreen.classList.add('hidden');
    mainMenu.classList.add('hidden');
    gameOverMessage.classList.add('hidden');
    scoreContainer.classList.remove('hidden');
    canvas.classList.remove('hidden');
}

function showGameOverScreen() {
    splashScreen.classList.add('hidden');
    mainMenu.classList.add('hidden');
    gameOverMessage.classList.remove('hidden');
    scoreContainer.classList.add('hidden');
    canvas.classList.add('hidden');
}

function main() {
    if (isGameOver) {
        clearInterval(gameLoop);
        finalScoreDisplay.textContent = score;
        showGameOverScreen();
        return;
    }

    clearScreen();

    moveSnake();

    let hasEaten = false;

    if (checkFoodCollision()) {
        hasEaten = true;
    }

    if (checkPowerUpCollision()) {
        hasEaten = true;
    }

    const isMoving = (velocity.x !== 0 || velocity.y !== 0);

    if (!hasEaten && isMoving) {
        snake.pop();
    }

    checkWallCollision();
    checkSelfCollision();

    drawFood();
    drawPowerUp();
    drawSnake();
}

function setGameSpeed(speed) {
    currentSpeed = speed;
    if (currentSpeed < 6) currentSpeed = 6;
    
    if (gameLoop) clearInterval(gameLoop);
    
    gameLoop = setInterval(main, 1000 / currentSpeed);
}

function startGame() {
    isGameOver = false;
    snake = [{ x: 10, y: 10 }];
    food = { 
        x: Math.floor(Math.random() * tileCount), 
        y: Math.floor(Math.random() * tileCount) 
    };
    velocity = { x: 0, y: 0 };
    score = 0;
    
    powerUp = null;
    if (powerUpTimer) clearTimeout(powerUpTimer);
    powerUpTimer = null;
    
    scoreDisplay.textContent = score;
    
    showGameElements();
    setGameSpeed(baseSpeed);
}

function moveSnake() {
    if (velocity.x === 0 && velocity.y === 0) return;

    const head = { x: snake[0].x + velocity.x, y: snake[0].y + velocity.y };
    
    snake.unshift(head);
}

function checkFoodCollision() {
    if (snake[0].x === food.x && snake[0].y === food.y) {
        score++;
        scoreDisplay.textContent = score;
        
        spawnFood();
        
        if (powerUp === null && Math.random() < POWER_SPAWN_CHANCE) {
            spawnPowerUp();
        }
        
        return true;
    }
    return false;
}

function checkPowerUpCollision() {
    if (powerUp === null) return false;

    if (snake[0].x === powerUp.x && snake[0].y === powerUp.y) {
        applyEffect(powerUp.type);
        powerUp = null;
        return true;
    }
    return false;
}

function spawnFood() {
    let newFoodPosition;
    
    while (true) {
        newFoodPosition = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };

        let onSnake = snake.some(
            segment => segment.x === newFoodPosition.x && segment.y === newFoodPosition.y
        );

        if (!onSnake) break;
    }
    food = newFoodPosition;
}

function spawnPowerUp() {
    let newPosition;
    while (true) {
        newPosition = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
        let onSnake = snake.some(seg => seg.x === newPosition.x && seg.y === newPosition.y);
        let onFood = (newPosition.x === food.x && newPosition.y === food.y);
        
        if (!onSnake && !onFood) break;
    }
    
    let type = (Math.random() < 0.5) ? 'SLOW' : 'FAST'; 
    powerUp = { x: newPosition.x, y: newPosition.y, type: type };
}

function applyEffect(type) {
    if (powerUpTimer) clearTimeout(powerUpTimer);
    
    if (type === 'FAST') {
        setGameSpeed(baseSpeed + 5);
    } else if (type === 'SLOW') {
        setGameSpeed(baseSpeed - 4);
    }

    powerUpTimer = setTimeout(() => {
        setGameSpeed(baseSpeed);
        clearTimeout(powerUpTimer);
        powerUpTimer = null;
    }, POWER_DURATION);
}


function checkWallCollision() {
    const head = snake[0];
    if (
        head.x < 0 ||
        head.x >= tileCount ||
        head.y < 0 ||
        head.y >= tileCount
    ) {
        isGameOver = true;
    }
}

function checkSelfCollision() {
    if (velocity.x === 0 && velocity.y === 0) return;
    
    const head = snake[0];
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            isGameOver = true;
            break;
        }
    }
}

function clearScreen() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawSnake() {
    snake.forEach((segment, index) => {
        ctx.fillStyle = (index === 0) ? HEAD_COLOR : SNAKE_COLOR;
        
        ctx.fillRect(
            segment.x * gridSize,
            segment.y * gridSize,
            gridSize - 2,
            gridSize - 2
        );
    });
}

function drawFood() {
    ctx.fillStyle = FOOD_COLOR;
    ctx.shadowColor = FOOD_COLOR;
    ctx.shadowBlur = 15;
    
    ctx.fillRect(
        food.x * gridSize,
        food.y * gridSize,
        gridSize,
        gridSize
    );
    
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
}

function drawPowerUp() {
    if (powerUp === null) return;

    ctx.fillStyle = (powerUp.type === 'SLOW') ? POWER_UP_COLOR : POWER_DOWN_COLOR;
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 20;
    
    const radius = (gridSize / 2) - 1;
    ctx.beginPath();
    ctx.arc(
        (powerUp.x * gridSize) + (gridSize / 2),
        (powerUp.y * gridSize) + (gridSize / 2),
        radius,
        0, 2 * Math.PI
    );
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
}


function handleKeyDown(e) {
    if (isGameOver) {
        if (e.key === 'r' || e.key === 'R') {
            startGame();
        }
        return;
    }
    
    const isGoingUp = velocity.y === -1;
    const isGoingDown = velocity.y === 1;
    const isGoingLeft = velocity.x === -1;
    const isGoingRight = velocity.x === 1;

    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (!isGoingDown) {
                velocity = { x: 0, y: -1 };
            }
            break;
        
        case 'ArrowDown':
        case 's':
        case 'S':
            if (!isGoingUp) {
                velocity = { x: 0, y: 1 };
            }
            break;
        
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (!isGoingRight) {
                velocity = { x: -1, y: 0 };
            }
            break;
        
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (!isGoingLeft) {
                velocity = { x: 1, y: 0 };
            }
            break;
    }
}

function handleSplashInput() {
    showMainMenu();
    document.removeEventListener('keydown', handleSplashInput);
    document.removeEventListener('click', handleSplashInput);
}

document.addEventListener('keydown', handleKeyDown);
document.addEventListener('keydown', handleSplashInput);
document.addEventListener('click', handleSplashInput);

restartButton.addEventListener('click', startGame);
playButton.addEventListener('click', startGame);