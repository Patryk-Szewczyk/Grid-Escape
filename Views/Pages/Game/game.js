import { PrepareBoard } from './prepare-board.js';
import { ConfigBoard } from './config-board.js';

import { GameLoop } from './game-loop.js';

import { WebGPU } from '/script/webgpu/init.js';

const webGPU = new WebGPU();
webGPU.initWebGPU();

const BUTTON_drawBoard = document.querySelector('.btn-initBoard');
BUTTON_drawBoard.addEventListener("click", () => {
    startCurrentMaze();
});

function startCurrentMaze() {
    let board = generateMazeBoard();
    WebGPU.isWebGPU();
    GameLoop.start(board, () => {
        increaseMazeSize();
        startCurrentMaze();
    });
}

function generateMazeBoard() {
    let board = PrepareBoard.setBoard();
    board = PrepareBoard.setBoundaries(board);
    board = PrepareBoard.setWalls(board);
    board = PrepareBoard.setJoints(board);
    let data = PrepareBoard.setGates(board);
    board = data[0];
    console.log('path generation START');
    board = PrepareBoard.setPath(board, data[1]);
    board = PrepareBoard.setOffshoots(board);
    console.log('path generation FINISH');
    return board;
}

function increaseMazeSize() {
    ConfigBoard.board.size_X += 2;
    ConfigBoard.board.size_Y += 2;
    console.log(`New maze size: ${ConfigBoard.board.size_X} x ${ConfigBoard.board.size_Y}`);
}