import { PrepareBoard } from './prepare-board.js';
import { ConfigBoard } from './config-board.js';
import { GameLoop } from './game-loop.js';
import { WebGPU } from '/script/webgpu/init.js';

const webGPU = new WebGPU();
webGPU.initWebGPU();

const START_SIZE_X = ConfigBoard.board.size_X;
const START_SIZE_Y = ConfigBoard.board.size_Y;

const BUTTON_drawBoard = document.querySelector('.btn-initBoard');

BUTTON_drawBoard.addEventListener("click", startGameAfterButtonClick);

function startGameAfterButtonClick(event) {
    ConfigBoard.board.size_X = START_SIZE_X;
    ConfigBoard.board.size_Y = START_SIZE_Y;
    event.target.style.display = 'none';
    startCurrentMaze(true);
}

function startCurrentMaze(shouldResetStats) {
    let board = generateMazeBoard();
    WebGPU.isWebGPU();
    GameLoop.start(board, startNextMazeAfterFinish, shouldResetStats);
}

function startNextMazeAfterFinish() {
    increaseMazeSize();
    startCurrentMaze(false);
}

function generateMazeBoard() {
    let board = PrepareBoard.setBoard();
    board = PrepareBoard.setBoundaries(board);
    board = PrepareBoard.setWalls(board);
    board = PrepareBoard.setJoints(board);
    let data = PrepareBoard.setGates(board);
    board = data[0];
    // console.log('path generation START');
    board = PrepareBoard.setPath(board, data[1]);
    board = PrepareBoard.setOffshoots(board);
    // console.log('path generation FINISH');

    return board;
}

function increaseMazeSize() {
    ConfigBoard.board.size_X += 2;
    ConfigBoard.board.size_Y += 2;
    // console.log(`New maze size: ${ConfigBoard.board.size_X} x ${ConfigBoard.board.size_Y}`);
}