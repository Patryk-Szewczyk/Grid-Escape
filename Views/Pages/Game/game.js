'use-strict'

import { PrepareBoard } from './prepare-board.js';



// let board = PrepareBoard.setBoard();
// board = PrepareBoard.setBoundaries(board);
// board = PrepareBoard.setWalls(board);
// board = PrepareBoard.setJoints(board);
// board = PrepareBoard.setGates(board);
// console.log(board);
// //board = setExitPath(board, gates);



import { WebGPU } from '/script/webgpu/init.js';
const webGPU = new WebGPU();
webGPU.initWebGPU();

import { Triangle } from '/script/webgpu/triangle.js';
const BUTTON_drawTriangle = document.querySelector('.btn-triangle');
BUTTON_drawTriangle.addEventListener("click", () => {
    WebGPU.isWebGPU();
    Triangle.drawTriangle();
});

import { BoardInit } from '/script/webgpu/board-init.js';
const BUTTON_drawBoard = document.querySelector('.btn-initBoard');
BUTTON_drawBoard.addEventListener("click", () => {
    let board = PrepareBoard.setBoard();
    board = PrepareBoard.setBoundaries(board);
    board = PrepareBoard.setWalls(board);
    board = PrepareBoard.setJoints(board);
    board = PrepareBoard.setGates(board);
    console.log(board);
    WebGPU.isWebGPU();
    BoardInit.drawBoardInit(board);
});








