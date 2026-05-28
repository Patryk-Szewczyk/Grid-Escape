// 'use-strict'

// import { PrepareBoard } from './prepare-board.js';

// import { WebGPU } from '/script/webgpu/init.js';
// const webGPU = new WebGPU();
// webGPU.initWebGPU();

// // import { Triangle } from '/script/webgpu/triangle.js';
// // const BUTTON_drawTriangle = document.querySelector('.btn-triangle');
// // BUTTON_drawTriangle.addEventListener("click", () => {
// //     WebGPU.isWebGPU();
// //     Triangle.drawTriangle();
// // });

// import { GameLoop } from './game-loop.js';

// import { BoardInit } from '/script/webgpu/board-init.js';
// const BUTTON_drawBoard = document.querySelector('.btn-initBoard');
// BUTTON_drawBoard.addEventListener("click", () => {
//     let board = PrepareBoard.setBoard();
//     board = PrepareBoard.setBoundaries(board);
//     board = PrepareBoard.setWalls(board);
//     board = PrepareBoard.setJoints(board);
//     let data = PrepareBoard.setGates(board);
//     board = data[0];
//     console.log('path generation START');
//     board = PrepareBoard.setPath(board, data[1]);
//     board = PrepareBoard.setOffshoots(board);
//     console.log('path generation FINISH');
//     WebGPU.isWebGPU();
//     // BoardInit.drawBoardInit(board);
//     GameLoop.start(board);
// });






'use-strict'

import { PrepareBoard } from './prepare-board.js';
import { ConfigBoard } from './config-board.js';

// TODO: GameLoop renderuje labirynt, gracza, FPS i obsługuje koniec poziomu.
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
    // TODO: następny labirynt jest większy o 2 logiczne pola na osi X i Y.
    ConfigBoard.board.size_X += 2;
    ConfigBoard.board.size_Y += 2;

    console.log(`NEW MAZE SIZE: ${ConfigBoard.board.size_X} x ${ConfigBoard.board.size_Y}`);
}