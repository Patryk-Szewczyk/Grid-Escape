import { WebGPU } from '/script/webgpu/init.js';
import { ConfigBoard, BoardLegend } from './config-board.js';

export class GameLoop {
    // static start(board) {
    //     _startGameLoop(board);
    // }
    static start(board, onMazeCompleted = null) {
        _startGameLoop(board, onMazeCompleted);
    }
}

const CONFIG_GameLoop = Object.freeze({
    SHAPE_rectangle: 6,

    FIELD_SIZE: 1.0,

    // Ustawione tak samo jak w Twoim aktualnym board-init.js.
    // Jeżeli wrócisz do 1/10, zmień tutaj na 0.1.
    WALL_JOINT_SIZE: 0.2,

    PLAYER_SIZE: 0.5,
    PLAYER_SPEED: 5.0
});

let gameState = null;

const pressedKeys = new Set();

const AllowedPlayerTiles = Object.freeze({
    [BoardLegend.Start]: true,
    [BoardLegend.End]: true,
    [BoardLegend.PathDone]: true,
    [BoardLegend.PathFinish]: true
});

function _startGameLoop(board, onMazeCompleted = null) {
    if (gameState !== null && gameState.animationFrameId !== 0) {
        cancelAnimationFrame(gameState.animationFrameId);
    }

    pressedKeys.clear();

    gameState = createGameState(board, onMazeCompleted);

    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    gameState.previousTime = performance.now();
    gameState.lastFpsUpdateTime = performance.now();
    gameState.frameCounter = 0;

    gameState.animationFrameId = requestAnimationFrame(gameLoop);
}

function createGameState(board, onMazeCompleted = null) {
    const startBoardPosition = findTilePosition(board, BoardLegend.Start);

    if (startBoardPosition === null) {
        throw new Error('Nie znaleziono pola BoardLegend.Start na planszy.');
    }

    const startWorldPosition = getCellCenterPosition(
        startBoardPosition.x,
        startBoardPosition.y
    );

    const renderer = createRenderer(board);

    return {
        board: board,

        player: {
            x: startWorldPosition.x,
            y: startWorldPosition.y,
            size: CONFIG_GameLoop.PLAYER_SIZE,
            speed: CONFIG_GameLoop.PLAYER_SPEED
        },

        renderer: renderer,

        previousTime: 0,
        lastFpsUpdateTime: 0,
        frameCounter: 0,
        animationFrameId: 0,

        fpsElement: createFpsElement(),

        // TODO: callback odpalany po wejściu w czerwony kafelek End.
        onMazeCompleted: onMazeCompleted,

        // TODO: stan 3-sekundowego licznika końca poziomu.
        finishCountdown: {
            isActive: false,
            startedAt: 0,
            durationMs: 3000
        },

        countdownElement: createCountdownElement(),

        isChangingMaze: false
    };
}

function gameLoop(currentTime) {
    const deltaTimeSeconds = (currentTime - gameState.previousTime) / 1000.0;
    gameState.previousTime = currentTime;

    if (!gameState.finishCountdown.isActive) {
        updatePlayer(deltaTimeSeconds);
        tryStartFinishCountdown(currentTime);
    }

    updateFinishCountdown(currentTime);

    if (gameState.isChangingMaze) {
        return;
    }

    renderGame();
    updateFpsCounter(currentTime);

    gameState.animationFrameId = requestAnimationFrame(gameLoop);
}

function updatePlayer(deltaTimeSeconds) {
    const movement = getMovementDirection();

    if (movement.x === 0 && movement.y === 0) {
        return;
    }

    let directionX = movement.x;
    let directionY = movement.y;

    if (directionX !== 0 && directionY !== 0) {
        const diagonalLength = Math.sqrt(directionX * directionX + directionY * directionY);

        directionX = directionX / diagonalLength;
        directionY = directionY / diagonalLength;
    }

    const player = gameState.player;

    const moveDistance = player.speed * deltaTimeSeconds;

    const nextX = player.x + directionX * moveDistance;
    const nextY = player.y + directionY * moveDistance;

    // Najpierw próbujemy pełny ruch, również diagonalny.
    if (isPlayerPositionAllowed(nextX, nextY)) {
        player.x = nextX;
        player.y = nextY;
        return;
    }

    // Jeżeli pełny ruch jest zablokowany, próbujemy osobno osie.
    // To daje naturalny efekt ślizgania się po ścianie.
    if (isPlayerPositionAllowed(nextX, player.y)) {
        player.x = nextX;
    }

    if (isPlayerPositionAllowed(player.x, nextY)) {
        player.y = nextY;
    }
}

function getMovementDirection() {
    let x = 0;
    let y = 0;

    if (pressedKeys.has('KeyA') || pressedKeys.has('ArrowLeft')) {
        x--;
    }

    if (pressedKeys.has('KeyD') || pressedKeys.has('ArrowRight')) {
        x++;
    }

    if (pressedKeys.has('KeyW') || pressedKeys.has('ArrowUp')) {
        y--;
    }

    if (pressedKeys.has('KeyS') || pressedKeys.has('ArrowDown')) {
        y++;
    }

    return { x, y };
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

            if (!AllowedPlayerTiles[tile]) {
                return false;
            }
        }
    }

    return true;
}

function renderGame() {
    const renderer = gameState.renderer;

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
    renderPass.draw(CONFIG_GameLoop.SHAPE_rectangle, 1, 0, 0);

    renderPass.setPipeline(renderer.pipelineTiles);
    renderPass.setBindGroup(0, renderer.boardBindGroup);
    renderPass.draw(
        CONFIG_GameLoop.SHAPE_rectangle,
        ConfigBoard.board.size_X * ConfigBoard.board.size_Y,
        0,
        0
    );

    updatePlayerBuffer(renderer.playerBuffer);

    renderPass.setPipeline(renderer.pipelinePlayer);
    renderPass.setBindGroup(0, renderer.playerBindGroup);
    renderPass.draw(CONFIG_GameLoop.SHAPE_rectangle, 1, 0, 0);

    renderPass.end();

    const commandBuffer = commandEncoder.finish();
    WebGPU.device.queue.submit([commandBuffer]);
}

function createRenderer(board) {
    const pipelineBoard = createPipelineBoard();
    const pipelineTiles = createPipelineTiles();
    const pipelinePlayer = createPipelinePlayer();

    const boardBuffer = createBoardBuffer(board);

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
        pipelineBoard,
        pipelineTiles,
        pipelinePlayer,
        boardBuffer,
        boardBindGroup,
        playerBuffer,
        playerBindGroup
    };
}

function createPipelineBoard() {
    const shaderModuleBoard = WebGPU.device.createShaderModule({
        code: /* wgsl */ `

            const SHAPE_rectangle = ${CONFIG_GameLoop.SHAPE_rectangle};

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

            const SHAPE_rectangle = ${CONFIG_GameLoop.SHAPE_rectangle};

            const FIELD_SIZE: f32 = ${CONFIG_GameLoop.FIELD_SIZE};
            const WALL_JOINT_SIZE: f32 = ${CONFIG_GameLoop.WALL_JOINT_SIZE};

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

            const SHAPE_rectangle = ${CONFIG_GameLoop.SHAPE_rectangle};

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

function createBoardBuffer(board) {
    const sizeX = ConfigBoard.board.size_X;
    const sizeY = ConfigBoard.board.size_Y;

    const flatBoard = new Uint32Array(sizeX * sizeY);

    for (let y = 0; y < sizeY; y++) {
        for (let x = 0; x < sizeX; x++) {
            flatBoard[y * sizeX + x] = board[y][x];
        }
    }

    const boardBuffer = WebGPU.device.createBuffer({
        size: flatBoard.byteLength,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST
    });

    WebGPU.device.queue.writeBuffer(boardBuffer, 0, flatBoard);

    return boardBuffer;
}

function updatePlayerBuffer(playerBuffer) {
    const player = gameState.player;

    const boardWorldWidth = getAxisTotalSize(ConfigBoard.board.size_X);
    const boardWorldHeight = getAxisTotalSize(ConfigBoard.board.size_Y);

    const renderUnitWidth = 2.0 / boardWorldWidth;
    const renderUnitHeight = 2.0 / boardWorldHeight;

    const playerClipX = -1.0 + player.x * renderUnitWidth;
    const playerClipY = 1.0 - player.y * renderUnitHeight;

    const playerClipWidth = player.size * renderUnitWidth;
    const playerClipHeight = player.size * renderUnitHeight;

    const playerData = new Float32Array([
        playerClipX,
        playerClipY,
        playerClipWidth,
        playerClipHeight
    ]);

    WebGPU.device.queue.writeBuffer(playerBuffer, 0, playerData);
}

function findTilePosition(board, tileType) {
    const sizeX = ConfigBoard.board.size_X;
    const sizeY = ConfigBoard.board.size_Y;

    for (let y = 0; y < sizeY; y++) {
        for (let x = 0; x < sizeX; x++) {
            if (board[y][x] === tileType) {
                return { x, y };
            }
        }
    }

    return null;
}

function getCellCenterPosition(column, row) {
    const cellStartX = getAxisPositionBefore(column, ConfigBoard.board.size_X);
    const cellStartY = getAxisPositionBefore(row, ConfigBoard.board.size_Y);

    const cellSizeX = getAxisCellSize(column, ConfigBoard.board.size_X);
    const cellSizeY = getAxisCellSize(row, ConfigBoard.board.size_Y);

    return {
        x: cellStartX + cellSizeX / 2.0,
        y: cellStartY + cellSizeY / 2.0
    };
}

function getAxisCellSize(index, axisSize) {
    if (index === 0 || index === axisSize - 1) {
        return CONFIG_GameLoop.FIELD_SIZE;
    }
    if (index % 2 === 0) {
        return CONFIG_GameLoop.WALL_JOINT_SIZE;
    }
    return CONFIG_GameLoop.FIELD_SIZE;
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

function createFpsElement() {
    let fpsElement = document.querySelector('[data-game-fps]');
    if (fpsElement !== null) {
        return fpsElement;
    }
    const gameSection = document.querySelector('.section--game') ?? document.body;
    fpsElement = document.createElement('div');
    fpsElement.dataset.gameFps = 'true';
    fpsElement.textContent = 'FPS: 0';
    fpsElement.style.position = 'fixed';
    fpsElement.style.left = '16px';
    fpsElement.style.top = '16px';
    fpsElement.style.zIndex = '9999';
    fpsElement.style.padding = '6px 10px';
    fpsElement.style.border = '1px solid #58a6ff';
    fpsElement.style.borderRadius = '6px';
    fpsElement.style.background = 'rgba(13, 17, 23, 0.85)';
    fpsElement.style.color = '#f0f6fc';
    fpsElement.style.fontFamily = 'monospace';
    fpsElement.style.fontSize = '14px';
    fpsElement.style.pointerEvents = 'none';
    gameSection.appendChild(fpsElement);
    return fpsElement;
}

function updateFpsCounter(currentTime) {
    gameState.frameCounter++;
    const elapsedMilliseconds = currentTime - gameState.lastFpsUpdateTime;
    if (elapsedMilliseconds < 500) {
        return;
    }
    const fps = gameState.frameCounter * 1000.0 / elapsedMilliseconds;
    gameState.fpsElement.textContent = `FPS: ${fps.toFixed(1)}`;
    gameState.frameCounter = 0;
    gameState.lastFpsUpdateTime = currentTime;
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

function isMovementKey(code) {
    return (
        code === 'KeyW'
        || code === 'KeyA'
        || code === 'KeyS'
        || code === 'KeyD'
        || code === 'ArrowUp'
        || code === 'ArrowLeft'
        || code === 'ArrowDown'
        || code === 'ArrowRight'
    );
}





function createCountdownElement() {
    let countdownElement = document.querySelector('[data-game-countdown]');

    if (countdownElement !== null) {
        countdownElement.style.display = 'none';
        return countdownElement;
    }

    const gameSection = document.querySelector('.section--game') ?? document.body;

    countdownElement = document.createElement('div');
    countdownElement.dataset.gameCountdown = 'true';
    countdownElement.textContent = 'Nowy labirynt za: 3';

    countdownElement.style.position = 'fixed';
    countdownElement.style.left = '50%';
    countdownElement.style.top = '16px';
    countdownElement.style.transform = 'translateX(-50%)';
    countdownElement.style.zIndex = '9999';
    countdownElement.style.padding = '10px 16px';
    countdownElement.style.border = '1px solid #f23333';
    countdownElement.style.borderRadius = '8px';
    countdownElement.style.background = 'rgba(13, 17, 23, 0.9)';
    countdownElement.style.color = '#f0f6fc';
    countdownElement.style.fontFamily = 'monospace';
    countdownElement.style.fontSize = '18px';
    countdownElement.style.pointerEvents = 'none';
    countdownElement.style.display = 'none';

    gameSection.appendChild(countdownElement);

    return countdownElement;
}




function tryStartFinishCountdown(currentTime) {
    if (gameState.finishCountdown.isActive) {
        return;
    }

    if (!isPlayerOnTile(BoardLegend.End)) {
        return;
    }

    gameState.finishCountdown.isActive = true;
    gameState.finishCountdown.startedAt = currentTime;

    pressedKeys.clear();

    gameState.countdownElement.style.display = 'block';
    gameState.countdownElement.textContent = 'Nowy labirynt za: 3';

    console.log('MAZE FINISHED');
}

function updateFinishCountdown(currentTime) {
    if (!gameState.finishCountdown.isActive) {
        return;
    }

    const elapsedTime = currentTime - gameState.finishCountdown.startedAt;
    const remainingTime = gameState.finishCountdown.durationMs - elapsedTime;

    if (remainingTime > 0) {
        const seconds = Math.ceil(remainingTime / 1000.0);
        gameState.countdownElement.textContent = `Nowy labirynt za: ${seconds}`;
        return;
    }

    finishMaze();
}

function finishMaze() {
    if (gameState.isChangingMaze) {
        return;
    }

    gameState.isChangingMaze = true;
    gameState.countdownElement.textContent = 'Generuję większy labirynt...';

    pressedKeys.clear();

    const onMazeCompleted = gameState.onMazeCompleted;

    if (typeof onMazeCompleted === 'function') {
        setTimeout(() => {
            onMazeCompleted();
        }, 0);
    }
}

function isPlayerOnTile(tileType) {
    const player = gameState.player;

    const column = getAxisIndexByWorldPosition(
        player.x,
        ConfigBoard.board.size_X
    );

    const row = getAxisIndexByWorldPosition(
        player.y,
        ConfigBoard.board.size_Y
    );

    if (
        column === -1
        || row === -1
    ) {
        return false;
    }

    return gameState.board[row][column] === tileType;
}