import { WebGPU } from '/script/webgpu/init.js';
import { ConfigBoard, BoardLegend, Shapes } from './config-board.js';

export class GameLoop {
    static start(board, onMazeCompleted = null, shouldResetStats = false) {
        _startGameLoop(board, onMazeCompleted, shouldResetStats);
    }
}

const START_GAME_TIME_SECONDS = 5; // 30
const FIRST_MAZE_TIME_BONUS_SECONDS = 6;
const NEXT_MAZE_TIME_BONUS_STEP_SECONDS = 1;
const NEXT_MAZE_DELAY_MS = 0;

const SCORE_CALCULATE_POW_BASE = 1.0
const SCORE_CALCULATE_POW_INCREMENT = 0.005;
let currentPow = SCORE_CALCULATE_POW_BASE;

let currentMazeSize = '0 × 0';

let gameTime = 0;
let remainingGameTimeSeconds = 0;
let currentMazeElapsedSeconds = 0;

let finishedMazes = 0;
let biggestSize = [0, 0];

let totalScore = 0;
let bestScore = 0;

let nextMazeTimeBonusSeconds = FIRST_MAZE_TIME_BONUS_SECONDS;

let isGameRunning = false;
let isGameOver = false;

let gameState = null;

const pressedKeys = new Set();

function _startGameLoop(board, onMazeCompleted = null, shouldResetStats = false) {
    if (gameState !== null && gameState.animationFrameId !== 0) {
        cancelAnimationFrame(gameState.animationFrameId);
    }

    pressedKeys.clear();

    const size_X = ConfigBoard.board.size_X;
    const size_Y = ConfigBoard.board.size_Y;

    if (shouldResetStats) {
        resetGameStats();
        isGameOver = false;
    }

    isGameRunning = true;

    currentMazeElapsedSeconds = 0;
    currentMazeSize = `${size_X} × ${size_Y}`;

    if (size_X * size_Y > biggestSize[0] * biggestSize[1]) {
        biggestSize = [size_X, size_Y];
    }

    updateGameHud();

    let startColumn = -1;
    let startRow = -1;

    for (let y = 0; y < size_Y; y++) {
        for (let x = 0; x < size_X; x++) {
            if (board[y][x] === BoardLegend.Start) {
                startColumn = x;
                startRow = y;
                break;
            }
        }

        if (startColumn !== -1) {
            break;
        }
    }

    if (startColumn === -1 || startRow === -1) {
        throw new Error('Nie znaleziono pola BoardLegend.Start na planszy.');
    }

    const cellStartX = getAxisPositionBefore(startColumn, size_X);
    const cellStartY = getAxisPositionBefore(startRow, size_Y);
    const cellSizeX = getAxisCellSize(startColumn, size_X);
    const cellSizeY = getAxisCellSize(startRow, size_Y);

    const fpsElement = document.querySelector('.data-game-fps');

    if (fpsElement !== null) {
        fpsElement.dataset.gameFps = 'true';
        fpsElement.textContent = 'FPS: 0';
    }

    const countdownElement = document.querySelector('.data-game-countdown');

    if (countdownElement !== null) {
        countdownElement.dataset.gameCountdown = 'true';
        countdownElement.style.display = 'none';
        countdownElement.textContent = '';
    }

    gameState = {
        board: board,

        player: {
            x: cellStartX + cellSizeX / 2.0,
            y: cellStartY + cellSizeY / 2.0,
            size: ConfigBoard.gameLoop.SIZE_player,
            speed: ConfigBoard.gameLoop.SPEED_player
        },

        renderer: createRenderer(board),

        previousTime: performance.now(),
        lastFpsUpdateTime: performance.now(),
        frameCounter: 0,
        animationFrameId: 0,

        fpsElement: fpsElement,
        countdownElement: countdownElement,

        onMazeCompleted: onMazeCompleted,

        finishCountdown: {
            isActive: false,
            startedAt: 0,
            durationMs: NEXT_MAZE_DELAY_MS
        },

        isChangingMaze: false
    };

    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    gameState.animationFrameId = requestAnimationFrame(gameLoop);
}

function gameLoop(currentTime) {
    const deltaTimeSeconds = (currentTime - gameState.previousTime) / 1000.0;
    gameState.previousTime = currentTime;

    if (!gameState.finishCountdown.isActive) {
        remainingGameTimeSeconds -= deltaTimeSeconds;
        currentMazeElapsedSeconds += deltaTimeSeconds;
        gameTime += deltaTimeSeconds * 1000.0;

        if (remainingGameTimeSeconds <= 0) {
            remainingGameTimeSeconds = 0;

            updateGameHud();
            finishGame();

            return;
        }

        updateGameHud();
    }

    if (!gameState.finishCountdown.isActive) {
        const player = gameState.player;
        let directionX = 0;
        let directionY = 0;

        if (pressedKeys.has('KeyA') || pressedKeys.has('ArrowLeft')) {
            directionX--;
        }

        if (pressedKeys.has('KeyD') || pressedKeys.has('ArrowRight')) {
            directionX++;
        }

        if (pressedKeys.has('KeyW') || pressedKeys.has('ArrowUp')) {
            directionY--;
        }

        if (pressedKeys.has('KeyS') || pressedKeys.has('ArrowDown')) {
            directionY++;
        }

        if (directionX !== 0 || directionY !== 0) {
            if (directionX !== 0 && directionY !== 0) {
                const diagonalLength = Math.sqrt(directionX * directionX + directionY * directionY);

                directionX = directionX / diagonalLength;
                directionY = directionY / diagonalLength;
            }

            const moveDistance = player.speed * deltaTimeSeconds;
            const nextX = player.x + directionX * moveDistance;
            const nextY = player.y + directionY * moveDistance;

            if (isPlayerPositionAllowed(nextX, nextY)) {
                player.x = nextX;
                player.y = nextY;
            } else {
                if (isPlayerPositionAllowed(nextX, player.y)) {
                    player.x = nextX;
                }

                if (isPlayerPositionAllowed(player.x, nextY)) {
                    player.y = nextY;
                }
            }
        }

        const playerColumn = getAxisIndexByWorldPosition(player.x, ConfigBoard.board.size_X);
        const playerRow = getAxisIndexByWorldPosition(player.y, ConfigBoard.board.size_Y);

        if (playerColumn !== -1 && playerRow !== -1) {
            if (gameState.board[playerRow][playerColumn] === BoardLegend.End) {
                gameState.finishCountdown.isActive = true;
                gameState.finishCountdown.startedAt = currentTime;

                pressedKeys.clear();

                if (gameState.countdownElement !== null) {
                    gameState.countdownElement.style.display = 'block';
                    gameState.countdownElement.textContent = 'Nowy labirynt za: 3';
                }

                console.log('MAZE FINISHED');
            }
        }
    }

    if (gameState.finishCountdown.isActive) {
        const elapsedTime = currentTime - gameState.finishCountdown.startedAt;
        const remainingTime = gameState.finishCountdown.durationMs - elapsedTime;

        if (remainingTime > 0) {
            const seconds = Math.ceil(remainingTime / 1000.0);

            if (gameState.countdownElement !== null) {
                gameState.countdownElement.textContent = `Nowy labirynt za: ${seconds}`;
            }
        } else {
            const mazeWasFinished = finishMaze();

            if (mazeWasFinished) {
                return;
            }
        }
    }

    if (gameState.isChangingMaze) {
        return;
    }

    renderFrame();

    gameState.frameCounter++;

    const elapsedFpsTime = currentTime - gameState.lastFpsUpdateTime;

    if (elapsedFpsTime >= 500) {
        const fps = gameState.frameCounter * 1000.0 / elapsedFpsTime;

        if (gameState.fpsElement !== null) {
            gameState.fpsElement.textContent = `FPS: ${fps.toFixed(1)}`;
        }

        gameState.frameCounter = 0;
        gameState.lastFpsUpdateTime = currentTime;
    }

    gameState.animationFrameId = requestAnimationFrame(gameLoop);
}

function finishMaze() {
    if (gameState.isChangingMaze) {
        return false;
    }

    gameState.isChangingMaze = true;
    pressedKeys.clear();

    const mazeScore = calculateMazeScore(
        [ConfigBoard.board.size_X, ConfigBoard.board.size_Y],
        currentMazeElapsedSeconds
    );

    finishedMazes++;
    totalScore += mazeScore;

    if (mazeScore > bestScore) {
        bestScore = mazeScore;
    }

    remainingGameTimeSeconds += nextMazeTimeBonusSeconds;
    nextMazeTimeBonusSeconds += NEXT_MAZE_TIME_BONUS_STEP_SECONDS;

    currentMazeElapsedSeconds = 0;

    updateGameHud();

    console.log(`MAZE SCORE: ${mazeScore}`);
    console.log(`TOTAL SCORE: ${totalScore}`);
    console.log(`NEXT TIME BONUS: ${nextMazeTimeBonusSeconds}`);

    if (typeof gameState.onMazeCompleted === 'function') {
        gameState.onMazeCompleted();
    }

    return true;
}

function isPlayerPositionAllowed(playerX, playerY) {
    const playerHalfSize = gameState.player.size / 2.0;

    const left = playerX - playerHalfSize;
    const right = playerX + playerHalfSize;
    const top = playerY - playerHalfSize;
    const bottom = playerY + playerHalfSize;

    const boardWorldWidth = getAxisTotalSize(ConfigBoard.board.size_X);
    const boardWorldHeight = getAxisTotalSize(ConfigBoard.board.size_Y);

    if (
        left < 0
        || top < 0
        || right > boardWorldWidth
        || bottom > boardWorldHeight
    ) {
        return false;
    }

    const epsilon = 0.0001;

    const leftColumn = getAxisIndexByWorldPosition(left + epsilon, ConfigBoard.board.size_X);
    const rightColumn = getAxisIndexByWorldPosition(right - epsilon, ConfigBoard.board.size_X);
    const topRow = getAxisIndexByWorldPosition(top + epsilon, ConfigBoard.board.size_Y);
    const bottomRow = getAxisIndexByWorldPosition(bottom - epsilon, ConfigBoard.board.size_Y);

    if (
        leftColumn === -1
        || rightColumn === -1
        || topRow === -1
        || bottomRow === -1
    ) {
        return false;
    }

    for (let row = topRow; row <= bottomRow; row++) {
        for (let column = leftColumn; column <= rightColumn; column++) {
            const tile = gameState.board[row][column];

            if (
                tile !== BoardLegend.Start
                && tile !== BoardLegend.End
                && tile !== BoardLegend.PathDone
                && tile !== BoardLegend.PathFinish
            ) {
                return false;
            }
        }
    }

    return true;
}

function renderFrame() {
    const renderer = gameState.renderer;
    const player = gameState.player;

    const boardWorldWidth = getAxisTotalSize(ConfigBoard.board.size_X);
    const boardWorldHeight = getAxisTotalSize(ConfigBoard.board.size_Y);

    const renderUnitWidth = 2.0 / boardWorldWidth;
    const renderUnitHeight = 2.0 / boardWorldHeight;

    const playerData = new Float32Array([
        -1.0 + player.x * renderUnitWidth,
        1.0 - player.y * renderUnitHeight,
        player.size * renderUnitWidth,
        player.size * renderUnitHeight
    ]);

    WebGPU.device.queue.writeBuffer(renderer.playerBuffer, 0, playerData);

    const commandEncoder = WebGPU.device.createCommandEncoder();
    const textureView = WebGPU.context.getCurrentTexture().createView();

    const renderPass = commandEncoder.beginRenderPass({
        colorAttachments: [
            {
                view: textureView,
                clearValue: {
                    r: 0.0,
                    g: 0.2,
                    b: 0.2,
                    a: 1.0
                },
                loadOp: 'clear',
                storeOp: 'store'
            }
        ]
    });

    renderPass.setPipeline(renderer.pipelineBoard);
    renderPass.draw(Shapes.SHAPE_rectangle, 1, 0, 0);

    renderPass.setPipeline(renderer.pipelineTiles);
    renderPass.setBindGroup(0, renderer.boardBindGroup);
    renderPass.draw(
        Shapes.SHAPE_rectangle,
        ConfigBoard.board.size_X * ConfigBoard.board.size_Y,
        0,
        0
    );

    renderPass.setPipeline(renderer.pipelinePlayer);
    renderPass.setBindGroup(0, renderer.playerBindGroup);
    renderPass.draw(Shapes.SHAPE_rectangle, 1, 0, 0);

    renderPass.end();

    const commandBuffer = commandEncoder.finish();
    WebGPU.device.queue.submit([commandBuffer]);
}

function createRenderer(board) {
    const pipelineBoard = createPipelineBoard();
    const pipelineTiles = createPipelineTiles();
    const pipelinePlayer = createPipelinePlayer();

    const size_X = ConfigBoard.board.size_X;
    const size_Y = ConfigBoard.board.size_Y;
    const flatBoard = new Uint32Array(size_X * size_Y);

    for (let y = 0; y < size_Y; y++) {
        for (let x = 0; x < size_X; x++) {
            flatBoard[y * size_X + x] = board[y][x];
        }
    }

    const boardBuffer = WebGPU.device.createBuffer({
        size: flatBoard.byteLength,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST
    });

    WebGPU.device.queue.writeBuffer(boardBuffer, 0, flatBoard);

    const boardBindGroup = WebGPU.device.createBindGroup({
        layout: pipelineTiles.getBindGroupLayout(0),
        entries: [
            {
                binding: 0,
                resource: {
                    buffer: boardBuffer
                }
            }
        ]
    });

    const playerBuffer = WebGPU.device.createBuffer({
        size: 4 * Float32Array.BYTES_PER_ELEMENT,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
    });

    const playerBindGroup = WebGPU.device.createBindGroup({
        layout: pipelinePlayer.getBindGroupLayout(0),
        entries: [
            {
                binding: 0,
                resource: {
                    buffer: playerBuffer
                }
            }
        ]
    });

    return {
        pipelineBoard: pipelineBoard,
        pipelineTiles: pipelineTiles,
        pipelinePlayer: pipelinePlayer,
        boardBuffer: boardBuffer,
        boardBindGroup: boardBindGroup,
        playerBuffer: playerBuffer,
        playerBindGroup: playerBindGroup
    };
}

function createPipelineBoard() {
    const shaderModuleBoard = WebGPU.device.createShaderModule({
        code: /* wgsl */ `

            const SHAPE_rectangle = ${Shapes.SHAPE_rectangle};

            struct VertexOutput {
                @builtin(position) position: vec4<f32>,
                @location(0) color: vec3<f32>,
            };

            @vertex
            fn VERTEX_board(@builtin(vertex_index) vertexIndex: u32) -> VertexOutput {
                const positions = array<vec2<f32>, SHAPE_rectangle>(
                    vec2<f32>(-1.0,  1.0),
                    vec2<f32>(-1.0, -1.0),
                    vec2<f32>( 1.0, -1.0),

                    vec2<f32>(-1.0,  1.0),
                    vec2<f32>( 1.0, -1.0),
                    vec2<f32>( 1.0,  1.0)
                );

                var output: VertexOutput;
                output.position = vec4<f32>(positions[vertexIndex], 0.0, 1.0);
                output.color = vec3<f32>(0.0, 0.8, 0.2);

                return output;
            }

            @fragment
            fn FRAGMENT_board(input: VertexOutput) -> @location(0) vec4<f32> {
                return vec4<f32>(input.color, 1.0);
            }
        `
    });

    return WebGPU.device.createRenderPipeline({
        layout: 'auto',
        vertex: {
            module: shaderModuleBoard,
            entryPoint: 'VERTEX_board'
        },
        fragment: {
            module: shaderModuleBoard,
            entryPoint: 'FRAGMENT_board',
            targets: [
                {
                    format: navigator.gpu.getPreferredCanvasFormat()
                }
            ]
        },
        primitive: {
            topology: 'triangle-list'
        }
    });
}

function createPipelineTiles() {
    const shaderModuleTiles = WebGPU.device.createShaderModule({
        code: /* wgsl */ `

            const BOARD_SIZE_X = ${ConfigBoard.board.size_X};
            const BOARD_SIZE_Y = ${ConfigBoard.board.size_Y};

            const TILE_EMPTY = ${BoardLegend.Empty};
            const TILE_START = ${BoardLegend.Start};
            const TILE_END = ${BoardLegend.End};
            const TILE_PATHSKETCH = ${BoardLegend.PathSketch};
            const TILE_PATHDONE = ${BoardLegend.PathDone};
            const TILE_PATHFINISH = ${BoardLegend.PathFinish};
            const TILE_JOINT = ${BoardLegend.Joint};
            const TILE_WALL = ${BoardLegend.Wall};
            const TILE_BOUNDARY = ${BoardLegend.Boundary};

            const SHAPE_rectangle = ${Shapes.SHAPE_rectangle};

            const FIELD_SIZE: f32 = ${ConfigBoard.gameLoop.SIZE_field};
            const WALL_JOINT_SIZE: f32 = ${ConfigBoard.gameLoop.SIZE_wall_joint};

            struct Board {
                cells: array<array<u32, BOARD_SIZE_X>, BOARD_SIZE_Y>,
            };

            @group(0) @binding(0)
            var<storage, read> boardData: Board;

            struct VertexOutput {
                @builtin(position) position: vec4<f32>,
                @location(0) color: vec3<f32>,
            };

            fn getColorByTile(tile: u32) -> vec3<f32> {
                if (tile == TILE_EMPTY) {
                    return vec3<f32>(0.785, 0.785, 0.785);
                }

                if (tile == TILE_START) {
                    return vec3<f32>(0.0, 0.4, 1.0);
                }

                if (tile == TILE_END) {
                    return vec3<f32>(1.0, 0.4, 0.4);
                }

                if (tile == TILE_PATHSKETCH) {
                    return vec3<f32>(0.5, 1.0, 0.5);
                }

                if (tile == TILE_PATHDONE) {
                    return vec3<f32>(1.0, 1.0, 1.0);
                }

                if (tile == TILE_PATHFINISH) {
                    return vec3<f32>(1.0, 1.0, 0.6);
                }

                if (tile == TILE_JOINT) {
                    return vec3<f32>(0.75, 0.4, 1.0);
                }

                if (tile == TILE_WALL) {
                    return vec3<f32>(0.35, 0.35, 0.35);
                }

                if (tile == TILE_BOUNDARY) {
                    return vec3<f32>(0.02, 0.02, 0.02);
                }

                return vec3<f32>(1.0, 0.0, 1.0);
            }

            fn getAxisCellSize(index: u32, axisSize: u32) -> f32 {
                if (index == 0u || index == axisSize - 1u) {
                    return FIELD_SIZE;
                }

                if (index % 2u == 0u) {
                    return WALL_JOINT_SIZE;
                }

                return FIELD_SIZE;
            }

            fn getAxisPositionBefore(index: u32, axisSize: u32) -> f32 {
                var position: f32 = 0.0;

                for (var i: u32 = 0u; i < index; i = i + 1u) {
                    position = position + getAxisCellSize(i, axisSize);
                }

                return position;
            }

            fn getAxisTotalSize(axisSize: u32) -> f32 {
                var totalSize: f32 = 0.0;

                for (var i: u32 = 0u; i < axisSize; i = i + 1u) {
                    totalSize = totalSize + getAxisCellSize(i, axisSize);
                }

                return totalSize;
            }

            fn getTilePosition(vertexIndex: u32, instanceIndex: u32) -> vec2<f32> {
                const localPositions = array<vec2<f32>, SHAPE_rectangle>(
                    vec2<f32>(0.0, 0.0),
                    vec2<f32>(0.0, 1.0),
                    vec2<f32>(1.0, 1.0),

                    vec2<f32>(0.0, 0.0),
                    vec2<f32>(1.0, 1.0),
                    vec2<f32>(1.0, 0.0)
                );

                let column: u32 = instanceIndex % BOARD_SIZE_X;
                let row: u32 = instanceIndex / BOARD_SIZE_X;

                let localPosition: vec2<f32> = localPositions[vertexIndex];

                let totalBoardWidth: f32 = getAxisTotalSize(BOARD_SIZE_X);
                let totalBoardHeight: f32 = getAxisTotalSize(BOARD_SIZE_Y);

                let renderUnitWidth: f32 = 2.0 / totalBoardWidth;
                let renderUnitHeight: f32 = 2.0 / totalBoardHeight;

                let cellStartX: f32 = getAxisPositionBefore(column, BOARD_SIZE_X);
                let cellStartY: f32 = getAxisPositionBefore(row, BOARD_SIZE_Y);

                let cellSizeX: f32 = getAxisCellSize(column, BOARD_SIZE_X);
                let cellSizeY: f32 = getAxisCellSize(row, BOARD_SIZE_Y);

                let x: f32 = -1.0 + (cellStartX + localPosition.x * cellSizeX) * renderUnitWidth;
                let y: f32 = 1.0 - (cellStartY + localPosition.y * cellSizeY) * renderUnitHeight;

                return vec2<f32>(x, y);
            }

            @vertex
            fn VERTEX_tiles(
                @builtin(vertex_index) vertexIndex: u32,
                @builtin(instance_index) instanceIndex: u32
            ) -> VertexOutput {
                let column: u32 = instanceIndex % BOARD_SIZE_X;
                let row: u32 = instanceIndex / BOARD_SIZE_X;

                let tile: u32 = boardData.cells[row][column];
                let position: vec2<f32> = getTilePosition(vertexIndex, instanceIndex);

                var output: VertexOutput;
                output.position = vec4<f32>(position, 0.0, 1.0);
                output.color = getColorByTile(tile);

                return output;
            }

            @fragment
            fn FRAGMENT_tiles(input: VertexOutput) -> @location(0) vec4<f32> {
                return vec4<f32>(input.color, 1.0);
            }
        `
    });

    return WebGPU.device.createRenderPipeline({
        layout: 'auto',
        vertex: {
            module: shaderModuleTiles,
            entryPoint: 'VERTEX_tiles'
        },
        fragment: {
            module: shaderModuleTiles,
            entryPoint: 'FRAGMENT_tiles',
            targets: [
                {
                    format: navigator.gpu.getPreferredCanvasFormat()
                }
            ]
        },
        primitive: {
            topology: 'triangle-list'
        }
    });
}

function createPipelinePlayer() {
    const shaderModulePlayer = WebGPU.device.createShaderModule({
        code: /* wgsl */ `

            const SHAPE_rectangle = ${Shapes.SHAPE_rectangle};

            struct PlayerData {
                center: vec2<f32>,
                size: vec2<f32>,
            };

            @group(0) @binding(0)
            var<uniform> playerData: PlayerData;

            struct VertexOutput {
                @builtin(position) position: vec4<f32>,
                @location(0) color: vec3<f32>,
            };

            @vertex
            fn VERTEX_player(@builtin(vertex_index) vertexIndex: u32) -> VertexOutput {
                const localPositions = array<vec2<f32>, SHAPE_rectangle>(
                    vec2<f32>(-0.5, -0.5),
                    vec2<f32>(-0.5,  0.5),
                    vec2<f32>( 0.5,  0.5),

                    vec2<f32>(-0.5, -0.5),
                    vec2<f32>( 0.5,  0.5),
                    vec2<f32>( 0.5, -0.5)
                );

                let localPosition = localPositions[vertexIndex];

                let position = vec2<f32>(
                    playerData.center.x + localPosition.x * playerData.size.x,
                    playerData.center.y + localPosition.y * playerData.size.y
                );

                var output: VertexOutput;
                output.position = vec4<f32>(position, 0.0, 1.0);
                output.color = vec3<f32>(0.75, 0.3, 0.75);

                return output;
            }

            @fragment
            fn FRAGMENT_player(input: VertexOutput) -> @location(0) vec4<f32> {
                return vec4<f32>(input.color, 1.0);
            }
        `
    });

    return WebGPU.device.createRenderPipeline({
        layout: 'auto',
        vertex: {
            module: shaderModulePlayer,
            entryPoint: 'VERTEX_player'
        },
        fragment: {
            module: shaderModulePlayer,
            entryPoint: 'FRAGMENT_player',
            targets: [
                {
                    format: navigator.gpu.getPreferredCanvasFormat()
                }
            ]
        },
        primitive: {
            topology: 'triangle-list'
        }
    });
}

function getAxisCellSize(index, axisSize) {
    if (index === 0 || index === axisSize - 1) {
        return ConfigBoard.gameLoop.SIZE_field;
    }

    if (index % 2 === 0) {
        return ConfigBoard.gameLoop.SIZE_wall_joint;
    }

    return ConfigBoard.gameLoop.SIZE_field;
}

function getAxisPositionBefore(index, axisSize) {
    let position = 0.0;

    for (let i = 0; i < index; i++) {
        position += getAxisCellSize(i, axisSize);
    }

    return position;
}

function getAxisTotalSize(axisSize) {
    let totalSize = 0.0;

    for (let i = 0; i < axisSize; i++) {
        totalSize += getAxisCellSize(i, axisSize);
    }

    return totalSize;
}

function getAxisIndexByWorldPosition(position, axisSize) {
    let currentStart = 0.0;

    for (let i = 0; i < axisSize; i++) {
        const currentSize = getAxisCellSize(i, axisSize);
        const currentEnd = currentStart + currentSize;

        if (position >= currentStart && position < currentEnd) {
            return i;
        }

        currentStart = currentEnd;
    }

    return -1;
}

function onKeyDown(event) {
    if (!isMovementKey(event.code)) {
        return;
    }

    event.preventDefault();
    pressedKeys.add(event.code);
}

function onKeyUp(event) {
    if (!isMovementKey(event.code)) {
        return;
    }

    event.preventDefault();
    pressedKeys.delete(event.code);
}

function isMovementKey(key) {
    switch (key) {
        case 'KeyW':
        case 'KeyA':
        case 'KeyS':
        case 'KeyD':
        case 'ArrowUp':
        case 'ArrowLeft':
        case 'ArrowDown':
        case 'ArrowRight':
            return true;
    }

    return false;
}

function resetGameStats() {
    currentMazeSize = '0 × 0';

    gameTime = 0;
    remainingGameTimeSeconds = START_GAME_TIME_SECONDS;
    currentMazeElapsedSeconds = 0;

    finishedMazes = 0;
    biggestSize = [0, 0];

    totalScore = 0;
    bestScore = 0;

    nextMazeTimeBonusSeconds = FIRST_MAZE_TIME_BONUS_SECONDS;

    updateGameHud();
}

function calculateMazeScore(size, timeInSeconds) {
    const countedTimeInSeconds = Math.ceil(timeInSeconds);

    let score 
        = Math.pow(size[0], currentPow)
        + Math.pow(size[1], currentPow)
        - countedTimeInSeconds;

    currentPow += SCORE_CALCULATE_POW_INCREMENT;

    if (score < 0) {
        score = 0;
    }

    return Math.floor(score);
}

function updateGameHud() {
    const gameTimerElement = document.querySelector('#gameTimer');
    const mazeTotalScoreElement = document.querySelector('#mazeTotalScore');
    const mazeBestScoreElement = document.querySelector('#mazeBestScore');
    const mazeFinishedCounterElement = document.querySelector('#mazeFinishedCounter');
    const mazeSizeCounterElement = document.querySelector('#mazeSizeCounter');

    if (gameTimerElement !== null) {
        gameTimerElement.textContent = formatGameTime(remainingGameTimeSeconds);
    }

    if (mazeTotalScoreElement !== null) {
        mazeTotalScoreElement.textContent = totalScore;
    }

    if (mazeBestScoreElement !== null) {
        mazeBestScoreElement.textContent = bestScore;
    }

    if (mazeFinishedCounterElement !== null) {
        mazeFinishedCounterElement.textContent = finishedMazes;
    }

    if (mazeSizeCounterElement !== null) {
        mazeSizeCounterElement.textContent = currentMazeSize;
    }
}

function formatGameTime(timeInSeconds) {
    if (timeInSeconds < 0) {
        timeInSeconds = 0;
    }

    let totalCentiseconds = Math.ceil(timeInSeconds * 100.0);

    const minutes = Math.floor(totalCentiseconds / 6000);
    totalCentiseconds = totalCentiseconds - minutes * 6000;

    const seconds = Math.floor(totalCentiseconds / 100);
    const centiseconds = totalCentiseconds - seconds * 100;

    let minutesText = `${minutes}`;
    let secondsText = `${seconds}`;
    let centisecondsText = `${centiseconds}`;

    if (minutes < 10) {
        minutesText = `0${minutesText}`;
    }

    if (seconds < 10) {
        secondsText = `0${secondsText}`;
    }

    if (centiseconds < 10) {
        centisecondsText = `0${centisecondsText}`;
    }

    return `${minutesText}:${secondsText}:${centisecondsText}`;
}

function finishGame() {
    isGameRunning = false;
    isGameOver = true;

    pressedKeys.clear();

    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);

    if (gameState !== null && gameState.animationFrameId !== 0) {
        cancelAnimationFrame(gameState.animationFrameId);
        gameState.animationFrameId = 0;
    }

    updateGameHud();
    addMazeRun();
}

async function addMazeRun() {
    const mazeRunData = {
        timeMilliseconds: Math.round(gameTime),
        completedMazes: finishedMazes,
        biggestSize: biggestSize,
        bestScore: bestScore,
        totalScore: totalScore
    };

    const response_Save_MazeRun = await fetch('/game/save-maze-run', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(mazeRunData)
    });

    const response_Update_UserRankingStats = await fetch('/game/update-user-ranking-stats', {
        method: 'POST'
    });

    const responseResult_Save_MazeRun = await response_Save_MazeRun.text();
    const responseResult_Update_UserRankingStats = await response_Update_UserRankingStats.text();

    
    const startButton = document.querySelector('#btn-initBoard');

    if (startButton !== null) {
        startButton.style.display = 'block';
    }
}