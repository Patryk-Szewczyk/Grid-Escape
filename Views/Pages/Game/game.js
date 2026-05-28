'use-strict'

import { PrepareBoard } from './prepare-board.js';

import { WebGPU } from '/script/webgpu/init.js';
const webGPU = new WebGPU();
webGPU.initWebGPU();

// import { Triangle } from '/script/webgpu/triangle.js';
// const BUTTON_drawTriangle = document.querySelector('.btn-triangle');
// BUTTON_drawTriangle.addEventListener("click", () => {
//     WebGPU.isWebGPU();
//     Triangle.drawTriangle();
// });

import { BoardInit } from '/script/webgpu/board-init.js';
const BUTTON_drawBoard = document.querySelector('.btn-initBoard');
BUTTON_drawBoard.addEventListener("click", () => {
    let board = PrepareBoard.setBoard();
    board = PrepareBoard.setBoundaries(board);
    board = PrepareBoard.setWalls(board);
    board = PrepareBoard.setJoints(board);
    let data = PrepareBoard.setGates(board);
    board = data[0];
    console.log('path generation START');
    board = PrepareBoard.setPath(board, data[1]);
    console.log('path generation FINISH');
    // console.log(board);
    board = PrepareBoard.setOffshoots(board);
    WebGPU.isWebGPU();
    BoardInit.drawBoardInit(board);
});

