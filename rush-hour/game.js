/* ============================================================================
   RUSH HOUR - PUZZLE GAME
   Powered by Pixcodream
   ============================================================================ */

// Game Constants
const GRID_SIZE = 7;
const CELL_SIZE = 45; // Will be adjusted for mobile
const EXIT_ROW = 3; // Row where exit is (0-indexed, middle of 7x7 grid)

// Available car images per orientation/length
const CAR_IMAGES = {
    'h2': ['blue', 'green', 'yellow', 'purple', 'orange', 'cyan', 'pink', 'brown'],
    'h3': ['green', 'blue', 'purple', 'pink', 'yellow', 'brown'],
    'v2': ['pink', 'green', 'yellow', 'blue', 'purple', 'cyan'],
    'v3': ['blue', 'brown', 'green', 'pink', 'purple', 'yellow']
};

// Default colors fallback
const CAR_COLORS = ['blue', 'green', 'yellow', 'purple', 'pink', 'brown'];

// Get available color for a car type
function getAvailableColor(orientation, length, usedColors) {
    const key = (orientation === 'horizontal' ? 'h' : 'v') + length;
    const available = CAR_IMAGES[key] || CAR_COLORS;

    // Try to find an unused color
    for (const color of available) {
        if (!usedColors.has(color)) {
            return color;
        }
    }
    // If all used, cycle through
    return available[usedColors.size % available.length];
}

// Game State
let cars = [];
let initialState = [];
let moveCount = 0;
let currentDifficulty = 'easy';
let gameWon = false;

// Drag state
let draggedCar = null;
let dragStartX = 0;
let dragStartY = 0;
let dragStartCarX = 0;
let dragStartCarY = 0;

// Grid occupancy (6x6 array, null = empty, car id = occupied)
let grid = [];

// DOM Elements
let gameBoard;
let moveCountEl;
let difficultyLabelEl;

// ============================================================================
// INITIALIZATION
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
    gameBoard = document.getElementById('gameBoard');
    moveCountEl = document.getElementById('moveCount');
    difficultyLabelEl = document.getElementById('difficultyLabel');

    // Create grid cells
    createGridCells();

    // Adjust cell size for mobile
    adjustForMobile();
    window.addEventListener('resize', adjustForMobile);
});

function createGridCells() {
    gameBoard.innerHTML = '';
    for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
        const cell = document.createElement('div');
        cell.className = 'grid-cell';
        gameBoard.appendChild(cell);
    }
}

function adjustForMobile() {
    // Cell size is handled by CSS media queries
}

// ============================================================================
// DIFFICULTY & GAME START
// ============================================================================

function showDifficultyScreen() {
    document.getElementById('difficultyScreen').classList.remove('hidden');
    document.getElementById('gameOverScreen').classList.remove('active');
}

function startGame(difficulty) {
    currentDifficulty = difficulty;
    difficultyLabelEl.textContent = difficulty.toUpperCase();
    document.getElementById('difficultyScreen').classList.add('hidden');

    generateLevel(difficulty);
}

function resetLevel() {
    // Restore initial state
    cars = JSON.parse(JSON.stringify(initialState));
    moveCount = 0;
    gameWon = false;
    updateMoveCount();
    renderCars();
}

function nextPuzzle() {
    document.getElementById('gameOverScreen').classList.remove('active');
    generateLevel(currentDifficulty);
}

function newGame() {
    document.getElementById('gameOverScreen').classList.remove('active');
    showDifficultyScreen();
}

// ============================================================================
// LEVEL GENERATION (Reverse-Solve Algorithm)
// ============================================================================

function generateLevel(difficulty) {
    // Reset state
    moveCount = 0;
    gameWon = false;
    updateMoveCount();

    // Difficulty settings (adjusted for 7x7 grid)
    const difficultySettings = {
        'easy': { blockers: 3, extraCars: { min: 5, max: 7 }, shuffles: { min: 50, max: 80 }, maxPlayerX: 2 },
        'medium': { blockers: 5, extraCars: { min: 8, max: 10 }, shuffles: { min: 100, max: 150 }, maxPlayerX: 1 },
        'hard': { blockers: 5, extraCars: { min: 12, max: 15 }, shuffles: { min: 150, max: 250 }, maxPlayerX: 0 }
    };

    const settings = difficultySettings[difficulty];

    // Keep generating until we get a valid AND solvable puzzle
    let validPuzzle = false;
    let attempts = 0;
    const maxAttempts = 50; // Increased because solvability check may reject many

    while (!validPuzzle && attempts < maxAttempts) {
        attempts++;

        cars = [{
            id: 0,
            x: 5, // Start at exit (solved state)
            y: EXIT_ROW,
            length: 2,
            orientation: 'horizontal',
            isPlayer: true
        }];

        updateGrid();

        // Step 1: Add blocking vertical cars
        addBlockingCars(settings.blockers);

        // Step 2: Add extra random cars
        addRandomCars(settings.extraCars.min, settings.extraCars.max);
        updateGrid();

        // Step 3: Shuffle
        const numShuffles = settings.shuffles.min + Math.floor(Math.random() * (settings.shuffles.max - settings.shuffles.min + 1));
        shuffleFromSolved(numShuffles);

        // Step 4: FORCE player car to valid position
        forcePlayerCarPosition(settings.maxPlayerX);

        // Check if puzzle is valid (player not at exit AND has blockers AND is solvable)
        const playerCar = cars[0];
        if (playerCar.x <= settings.maxPlayerX && hasBlockerBetweenPlayerAndExit()) {
            // Verify puzzle is actually solvable using BFS
            if (isSolvable()) {
                validPuzzle = true;
            }
        }
    }

    // Fallback: if couldn't generate valid puzzle, try with fewer cars
    if (!validPuzzle) {
        cars = [{
            id: 0,
            x: 0,
            y: EXIT_ROW,
            length: 2,
            orientation: 'horizontal',
            isPlayer: true
        }];
        // Add just 2-3 simple blockers
        updateGrid();
        addBlockingCars(2);
        updateGrid();
    }

    // Save initial state for reset
    initialState = JSON.parse(JSON.stringify(cars));

    renderCars();
}

function forcePlayerCarPosition(maxX) {
    const playerCar = cars[0];

    // If player is already in valid position, done
    if (playerCar.x <= maxX) return;

    // Try to move player car to valid position
    for (let targetX = 0; targetX <= maxX; targetX++) {
        if (isValidMove(playerCar, targetX, playerCar.y)) {
            playerCar.x = targetX;
            updateGrid();
            return;
        }
    }

    // If can't move directly, we need to clear the path
    // Find blockers in the exit row between targetX and current position
    for (let x = 0; x <= maxX + 1; x++) {
        const blockerId = grid[EXIT_ROW][x];
        if (blockerId !== null && blockerId !== playerCar.id) {
            const blocker = cars.find(c => c.id === blockerId);
            if (blocker && blocker.orientation === 'vertical') {
                // Try to move this blocker up or down
                const moves = getPossibleMoves(blocker);
                for (const move of moves) {
                    // Check if this move clears the exit row at this x
                    const newYEnd = move.y + blocker.length - 1;
                    if (move.y > EXIT_ROW || newYEnd < EXIT_ROW) {
                        blocker.y = move.y;
                        updateGrid();
                        break;
                    }
                }
            }
        }
    }

    // Try again to move player
    for (let targetX = 0; targetX <= maxX; targetX++) {
        if (isValidMove(playerCar, targetX, playerCar.y)) {
            playerCar.x = targetX;
            updateGrid();
            return;
        }
    }

    // Last resort: just set position if there's no car there
    for (let targetX = maxX; targetX >= 0; targetX--) {
        let canPlace = true;
        for (let i = 0; i < playerCar.length; i++) {
            if (grid[EXIT_ROW][targetX + i] !== null && grid[EXIT_ROW][targetX + i] !== playerCar.id) {
                canPlace = false;
                break;
            }
        }
        if (canPlace) {
            playerCar.x = targetX;
            updateGrid();
            return;
        }
    }
}

function hasBlockerBetweenPlayerAndExit() {
    const playerCar = cars[0];
    for (let x = playerCar.x + playerCar.length; x < GRID_SIZE; x++) {
        if (grid[EXIT_ROW][x] !== null) {
            return true;
        }
    }
    return false;
}

function addBlockingCars(count) {
    // Add vertical cars that cross the exit row
    // These MUST be moved to let the player car through

    let added = 0;
    let attempts = 0;
    const maxAttempts = 50;

    // Positions where we want blockers (between player car and exit)
    // Player car is at x=5-6, so we want blockers at x=0,1,2,3,4
    const blockerPositions = [0, 1, 2, 3, 4];

    // Shuffle positions for randomness
    for (let i = blockerPositions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [blockerPositions[i], blockerPositions[j]] = [blockerPositions[j], blockerPositions[i]];
    }

    for (const xPos of blockerPositions) {
        if (added >= count) break;
        if (attempts >= maxAttempts) break;
        attempts++;

        // Try to place a vertical car that crosses the exit row
        const length = Math.random() < 0.6 ? 2 : 3;

        // Calculate y position so car crosses EXIT_ROW
        let yStart;
        if (length === 2) {
            // Car can start at EXIT_ROW-1 or EXIT_ROW
            yStart = EXIT_ROW - Math.floor(Math.random() * 2);
        } else {
            // Car can start at EXIT_ROW-2, EXIT_ROW-1, or EXIT_ROW
            yStart = EXIT_ROW - Math.floor(Math.random() * 3);
        }

        // Ensure within bounds
        yStart = Math.max(0, Math.min(yStart, GRID_SIZE - length));

        // Check if this position crosses EXIT_ROW
        const yEnd = yStart + length - 1;
        if (yStart > EXIT_ROW || yEnd < EXIT_ROW) continue;

        if (canPlaceCar(xPos, yStart, length, 'vertical')) {
            // Get used colors to avoid duplicates
            const usedColors = new Set(cars.filter(c => !c.isPlayer).map(c => c.color));
            const color = getAvailableColor('vertical', length, usedColors);
            cars.push({
                id: cars.length,
                x: xPos,
                y: yStart,
                length: length,
                orientation: 'vertical',
                isPlayer: false,
                color: color
            });
            updateGrid();
            added++;
        }
    }
}

function addRandomCars(minCars, maxCars) {
    const numCars = minCars + Math.floor(Math.random() * (maxCars - minCars + 1));
    const startingCarCount = cars.length; // Count existing cars (player + blockers)
    const targetTotal = startingCarCount + numCars;

    let attempts = 0;
    const maxAttempts = 200;

    while (cars.length < targetTotal && attempts < maxAttempts) {
        attempts++;

        // Random car properties - prefer vertical cars to create interesting puzzles
        const orientation = Math.random() < 0.5 ? 'vertical' : 'horizontal';
        const length = Math.random() < 0.7 ? 2 : 3; // 70% chance of length 2

        // Random position
        let x, y;
        if (orientation === 'horizontal') {
            x = Math.floor(Math.random() * (GRID_SIZE - length + 1));
            // Avoid placing horizontal cars in the exit row
            do {
                y = Math.floor(Math.random() * GRID_SIZE);
            } while (y === EXIT_ROW && attempts < maxAttempts);
        } else {
            x = Math.floor(Math.random() * GRID_SIZE);
            y = Math.floor(Math.random() * (GRID_SIZE - length + 1));
        }

        // Check if position is valid
        if (canPlaceCar(x, y, length, orientation)) {
            const newId = cars.length;
            // Get used colors to avoid duplicates
            const usedColors = new Set(cars.filter(c => !c.isPlayer).map(c => c.color));
            const color = getAvailableColor(orientation, length, usedColors);
            cars.push({
                id: newId,
                x: x,
                y: y,
                length: length,
                orientation: orientation,
                isPlayer: false,
                color: color
            });
            updateGrid();
        }
    }
}

function canPlaceCar(x, y, length, orientation) {
    updateGrid();

    for (let i = 0; i < length; i++) {
        let checkX = x;
        let checkY = y;

        if (orientation === 'horizontal') {
            checkX = x + i;
        } else {
            checkY = y + i;
        }

        // Check bounds
        if (checkX < 0 || checkX >= GRID_SIZE || checkY < 0 || checkY >= GRID_SIZE) {
            return false;
        }

        // Check if cell is occupied
        if (grid[checkY][checkX] !== null) {
            return false;
        }
    }

    return true;
}

function updateGrid() {
    // Reset grid
    grid = [];
    for (let y = 0; y < GRID_SIZE; y++) {
        grid[y] = [];
        for (let x = 0; x < GRID_SIZE; x++) {
            grid[y][x] = null;
        }
    }

    // Place cars on grid
    cars.forEach(car => {
        for (let i = 0; i < car.length; i++) {
            let cellX = car.x;
            let cellY = car.y;

            if (car.orientation === 'horizontal') {
                cellX = car.x + i;
            } else {
                cellY = car.y + i;
            }

            if (cellX >= 0 && cellX < GRID_SIZE && cellY >= 0 && cellY < GRID_SIZE) {
                grid[cellY][cellX] = car.id;
            }
        }
    });
}

function shuffleFromSolved(numMoves) {
    // Shuffle from solved state by making valid moves
    // This guarantees the puzzle is always solvable

    let moves = 0;
    let attempts = 0;
    const maxAttempts = numMoves * 50;
    let recentMoves = []; // Track last few moved car IDs to avoid repetition

    // First priority: Move player car far from exit
    const playerCar = cars[0];
    movePlayerCarLeft(playerCar);

    while (moves < numMoves && attempts < maxAttempts) {
        attempts++;

        // Pick a random car, avoiding recently moved ones
        let carIndex;
        let tries = 0;
        do {
            carIndex = Math.floor(Math.random() * cars.length);
            tries++;
        } while (recentMoves.includes(cars[carIndex].id) && tries < 10 && cars.length > 3);

        const car = cars[carIndex];

        // Get possible moves for this car
        const possibleMoves = getPossibleMoves(car);

        if (possibleMoves.length > 0) {
            // Prefer larger moves (more distance = more interesting)
            let move;
            if (possibleMoves.length > 1) {
                // Sort by distance from current position and pick one of the farther ones
                possibleMoves.sort((a, b) => {
                    const distA = Math.abs(a.x - car.x) + Math.abs(a.y - car.y);
                    const distB = Math.abs(b.x - car.x) + Math.abs(b.y - car.y);
                    return distB - distA;
                });
                // Pick from top half (larger moves)
                const topHalf = Math.ceil(possibleMoves.length / 2);
                move = possibleMoves[Math.floor(Math.random() * topHalf)];
            } else {
                move = possibleMoves[0];
            }

            // Apply the move
            const oldX = car.x;
            const oldY = car.y;
            car.x = move.x;
            car.y = move.y;

            // Only count as a move if position actually changed
            if (car.x !== oldX || car.y !== oldY) {
                updateGrid();
                moves++;

                // Track recent moves (keep last 3)
                recentMoves.push(car.id);
                if (recentMoves.length > 3) {
                    recentMoves.shift();
                }
            }
        }
    }

    // Final check: ensure player car is not at win position
    movePlayerCarLeft(cars[0]);
}

function movePlayerCarLeft(playerCar) {
    // Move player car as far left as possible
    if (playerCar.x >= 4) {
        for (let newX = 0; newX <= 3; newX++) {
            if (isValidMove(playerCar, newX, playerCar.y)) {
                playerCar.x = newX;
                updateGrid();
                return;
            }
        }
        // If can't move to leftmost positions, try any position < 5
        for (let newX = 4; newX >= 0; newX--) {
            if (isValidMove(playerCar, newX, playerCar.y)) {
                playerCar.x = newX;
                updateGrid();
                return;
            }
        }
    }
}

function getPossibleMoves(car) {
    const moves = [];
    updateGrid();

    if (car.orientation === 'horizontal') {
        // Check left moves
        for (let newX = car.x - 1; newX >= 0; newX--) {
            if (grid[car.y][newX] === null || grid[car.y][newX] === car.id) {
                moves.push({ x: newX, y: car.y });
            } else {
                break;
            }
        }

        // Check right moves
        for (let newX = car.x + 1; newX <= GRID_SIZE - car.length; newX++) {
            const checkX = newX + car.length - 1;
            if (checkX < GRID_SIZE && (grid[car.y][checkX] === null || grid[car.y][checkX] === car.id)) {
                moves.push({ x: newX, y: car.y });
            } else {
                break;
            }
        }
    } else {
        // Check up moves
        for (let newY = car.y - 1; newY >= 0; newY--) {
            if (grid[newY][car.x] === null || grid[newY][car.x] === car.id) {
                moves.push({ x: car.x, y: newY });
            } else {
                break;
            }
        }

        // Check down moves
        for (let newY = car.y + 1; newY <= GRID_SIZE - car.length; newY++) {
            const checkY = newY + car.length - 1;
            if (checkY < GRID_SIZE && (grid[checkY][car.x] === null || grid[checkY][car.x] === car.id)) {
                moves.push({ x: car.x, y: newY });
            } else {
                break;
            }
        }
    }

    return moves;
}

// ============================================================================
// RENDERING
// ============================================================================

function renderCars() {
    // Remove existing car elements
    document.querySelectorAll('.car').forEach(el => el.remove());

    // Get actual cell size from CSS
    const cellEl = document.querySelector('.grid-cell');
    const cellSize = cellEl ? cellEl.offsetWidth : 50;
    const gap = 2;
    const padding = 5;

    cars.forEach(car => {
        const carEl = document.createElement('div');
        carEl.className = 'car';
        carEl.dataset.carId = car.id;

        // Add orientation and size class
        carEl.classList.add(`${car.orientation}-${car.length}`);

        // Add player or color class
        if (car.isPlayer) {
            carEl.classList.add('player-car');
        } else {
            carEl.classList.add(`color-${car.color}`);
        }

        // Set background image
        const orientationCode = car.orientation === 'horizontal' ? 'h' : 'v';
        const colorName = car.isPlayer ? 'white' : car.color;
        const imagePath = `images/car-${colorName}-${orientationCode}${car.length}.png`;
        carEl.style.backgroundImage = `url('${imagePath}')`;

        // Position
        const left = padding + car.x * (cellSize + gap);
        const top = padding + car.y * (cellSize + gap);
        carEl.style.left = `${left}px`;
        carEl.style.top = `${top}px`;

        // Calculate size based on actual cell size
        if (car.orientation === 'horizontal') {
            carEl.style.width = `${car.length * cellSize + (car.length - 1) * gap}px`;
            carEl.style.height = `${cellSize - 2}px`;
        } else {
            carEl.style.width = `${cellSize - 2}px`;
            carEl.style.height = `${car.length * cellSize + (car.length - 1) * gap}px`;
        }

        // Add drag event listeners
        carEl.addEventListener('mousedown', onDragStart);
        carEl.addEventListener('touchstart', onDragStart, { passive: false });

        gameBoard.appendChild(carEl);
    });

    // Add global move listeners
    document.addEventListener('mousemove', onDragMove);
    document.addEventListener('mouseup', onDragEnd);
    document.addEventListener('touchmove', onDragMove, { passive: false });
    document.addEventListener('touchend', onDragEnd);
}

// ============================================================================
// DRAG & DROP MOVEMENT
// ============================================================================

function onDragStart(e) {
    if (gameWon) return;

    e.preventDefault();

    const carEl = e.target.closest('.car');
    if (!carEl) return;

    const carId = parseInt(carEl.dataset.carId);
    draggedCar = cars.find(c => c.id === carId);

    if (!draggedCar) return;

    carEl.classList.add('dragging');

    // Get start position
    const touch = e.touches ? e.touches[0] : e;
    dragStartX = touch.clientX;
    dragStartY = touch.clientY;
    dragStartCarX = draggedCar.x;
    dragStartCarY = draggedCar.y;
}

function onDragMove(e) {
    if (!draggedCar) return;

    e.preventDefault();

    const touch = e.touches ? e.touches[0] : e;
    const deltaX = touch.clientX - dragStartX;
    const deltaY = touch.clientY - dragStartY;

    // Get actual cell size
    const cellEl = document.querySelector('.grid-cell');
    const cellSize = cellEl ? cellEl.offsetWidth + 2 : 52; // Include gap

    // Calculate new position based on orientation
    let newX = dragStartCarX;
    let newY = dragStartCarY;

    if (draggedCar.orientation === 'horizontal') {
        newX = dragStartCarX + Math.round(deltaX / cellSize);
    } else {
        newY = dragStartCarY + Math.round(deltaY / cellSize);
    }

    // Validate move
    if (isValidMove(draggedCar, newX, newY)) {
        draggedCar.x = newX;
        draggedCar.y = newY;
        updateCarPosition(draggedCar);
    }
}

function onDragEnd(e) {
    if (!draggedCar) return;

    // Check if position changed
    if (draggedCar.x !== dragStartCarX || draggedCar.y !== dragStartCarY) {
        moveCount++;
        updateMoveCount();
        updateGrid();

        // Check for win
        checkWin();
    }

    // Remove dragging class
    const carEl = document.querySelector(`.car[data-car-id="${draggedCar.id}"]`);
    if (carEl) {
        carEl.classList.remove('dragging');
    }

    draggedCar = null;
}

function isValidMove(car, newX, newY) {
    // Check bounds
    if (car.orientation === 'horizontal') {
        if (newX < 0 || newX + car.length > GRID_SIZE) return false;
        if (newY !== car.y) return false; // Can't change row
    } else {
        if (newY < 0 || newY + car.length > GRID_SIZE) return false;
        if (newX !== car.x) return false; // Can't change column
    }

    // Check path is clear (can't jump over other cars)
    updateGrid();

    if (car.orientation === 'horizontal') {
        const minX = Math.min(car.x, newX);
        const maxX = Math.max(car.x, newX) + car.length - 1;

        for (let x = minX; x <= maxX; x++) {
            if (grid[car.y][x] !== null && grid[car.y][x] !== car.id) {
                return false;
            }
        }
    } else {
        const minY = Math.min(car.y, newY);
        const maxY = Math.max(car.y, newY) + car.length - 1;

        for (let y = minY; y <= maxY; y++) {
            if (grid[y][car.x] !== null && grid[y][car.x] !== car.id) {
                return false;
            }
        }
    }

    return true;
}

function updateCarPosition(car) {
    const carEl = document.querySelector(`.car[data-car-id="${car.id}"]`);
    if (!carEl) return;

    const cellEl = document.querySelector('.grid-cell');
    const cellSize = cellEl ? cellEl.offsetWidth : 50;
    const gap = 2;
    const padding = 5;

    const left = padding + car.x * (cellSize + gap);
    const top = padding + car.y * (cellSize + gap);

    carEl.style.left = `${left}px`;
    carEl.style.top = `${top}px`;
}

// ============================================================================
// WIN DETECTION
// ============================================================================

function checkWin() {
    const playerCar = cars[0];

    // Player car needs to reach x = 5 (so it touches the exit at column 6, rightmost of 7x7)
    if (playerCar.x === 5 && playerCar.y === EXIT_ROW) {
        gameWon = true;

        // Animate car exiting
        setTimeout(() => {
            showWinScreen();
        }, 300);
    }
}

function showWinScreen() {
    document.getElementById('finalMoves').textContent = moveCount;
    document.getElementById('finalScore').textContent = moveCount;
    document.getElementById('gameOverScreen').classList.add('active');

    // Save best score (lower is better for Rush Hour)
    const currentBest = parseInt(localStorage.getItem('rushHourBest')) || 0;
    if (currentBest === 0 || moveCount < currentBest) {
        localStorage.setItem('rushHourBest', moveCount);
    }

    // Record play
    recordPlay();
}

// ============================================================================
// SOLVABILITY CHECK (BFS)
// ============================================================================

function isSolvable() {
    // Serialize state to string for visited set
    function serializeState(carsList) {
        return carsList.map(c => `${c.id}:${c.x},${c.y}`).sort().join('|');
    }

    // Check if player car can exit (x + length >= GRID_SIZE)
    function isWinState(carsList) {
        const player = carsList[0];
        return player.x + player.length > GRID_SIZE - 1;
    }

    // Get all valid moves for a state
    function getAllMoves(carsList) {
        const moves = [];
        const tempGrid = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null));

        // Build grid
        carsList.forEach(car => {
            for (let i = 0; i < car.length; i++) {
                if (car.orientation === 'horizontal') {
                    if (car.x + i < GRID_SIZE) tempGrid[car.y][car.x + i] = car.id;
                } else {
                    if (car.y + i < GRID_SIZE) tempGrid[car.y + i][car.x] = car.id;
                }
            }
        });

        carsList.forEach((car, idx) => {
            if (car.orientation === 'horizontal') {
                // Move left
                for (let newX = car.x - 1; newX >= 0; newX--) {
                    if (tempGrid[car.y][newX] === null) {
                        moves.push({ carIdx: idx, newX, newY: car.y });
                    } else break;
                }
                // Move right
                for (let newX = car.x + 1; newX + car.length <= GRID_SIZE; newX++) {
                    if (tempGrid[car.y][newX + car.length - 1] === null) {
                        moves.push({ carIdx: idx, newX, newY: car.y });
                    } else break;
                }
            } else {
                // Move up
                for (let newY = car.y - 1; newY >= 0; newY--) {
                    if (tempGrid[newY][car.x] === null) {
                        moves.push({ carIdx: idx, newX: car.x, newY });
                    } else break;
                }
                // Move down
                for (let newY = car.y + 1; newY + car.length <= GRID_SIZE; newY++) {
                    if (tempGrid[newY + car.length - 1][car.x] === null) {
                        moves.push({ carIdx: idx, newX: car.x, newY });
                    } else break;
                }
            }
        });

        return moves;
    }

    // BFS
    const initialState = cars.map(c => ({ ...c }));
    const visited = new Set();
    const queue = [initialState];
    visited.add(serializeState(initialState));

    let iterations = 0;
    const maxIterations = 50000; // Limit to prevent infinite loops

    while (queue.length > 0 && iterations < maxIterations) {
        iterations++;
        const current = queue.shift();

        if (isWinState(current)) {
            return true;
        }

        const moves = getAllMoves(current);
        for (const move of moves) {
            const newState = current.map(c => ({ ...c }));
            newState[move.carIdx].x = move.newX;
            newState[move.carIdx].y = move.newY;

            const stateKey = serializeState(newState);
            if (!visited.has(stateKey)) {
                visited.add(stateKey);
                queue.push(newState);
            }
        }
    }

    return false;
}

// ============================================================================
// UTILITIES
// ============================================================================

function updateMoveCount() {
    moveCountEl.textContent = moveCount;
}

function recordPlay() {
    // Play recording disabled for standalone version
}

// Make functions globally available
window.startGame = startGame;
window.showDifficultyScreen = showDifficultyScreen;
window.resetLevel = resetLevel;
window.nextPuzzle = nextPuzzle;
window.newGame = newGame;
