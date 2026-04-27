 // Please see documentation at https://learn.microsoft.com/aspnet/core/client-side/bundling-and-minification
 // for details on configuring this project to bundle and minify static web assets.

 // Write your JavaScript code.

 'use-strict'




 class Config {
     static board = {
         size_X: 7, // MIN: 7 // 70
         size_Y: 7, // MIN: 7 // 50
         sideInviolacy: 50 // % // MIN: 50
     };
 }





 function setBoard() {
     // Waidacja na poprawne wymiary planszy:
     if (Config.board.size_X < 7) Config.board.size_X = 7;
     if (Config.board.size_Y < 7) Config.board.size_Y = 7;
     if (((Config.board.size_X - 7) / 4) % 2 != 0) {
         while (((Config.board.size_X - 7) / 4) % 2 != 0) {
             Config.board.size_X++;
         }
     }
     if (((Config.board.size_Y - 7) / 4) % 2 != 0) {
         while (((Config.board.size_Y - 7) / 4) % 2 != 0) {
             Config.board.size_Y++;
         }
     }

     const board = Array.from({ length: Config.board.size_Y }, () => new Uint8Array(Config.board.size_X));
    
     return board;
 }

 function setBoundaries(board) {
     const size_X = Config.board.size_X;
     const size_Y = Config.board.size_Y;
     for (let i = 0; i < size_Y; i++) {
         if (i == 0) {
             for (let j = 0; j < size_X; j++) {
                 board[i][j] = BoardLegend.Boundary;
             }
         }
         if (i == size_Y - 1) {
             for (let j = 0; j < size_X; j++) {
                 board[i][j] = BoardLegend.Boundary;
             }
         }
         for (let j = 0; j < size_X; j++) {
             if (j == 0) {
                 board[i][j] = BoardLegend.Boundary;
             }
             if (j == size_X - 1) {
                 board[i][j] = BoardLegend.Boundary;
             }
         }
     }
     return board;
 }

 function setWalls(board) {
     const size_X = Config.board.size_X;
     const size_Y = Config.board.size_Y;

     for (let i = 2; i < size_Y - 2; i=i+2) {
         for (let j = 2; j < size_X - 2; j=j+2) {
             board[i][j] = BoardLegend.Wall;
         }
     }

     return board;
 }

 function setJoints(board) {
     const size_X = Config.board.size_X;
     const size_Y = Config.board.size_Y;

     for (let i = 1; i < size_Y - 1; i++) {
         if (i % 2 != 0) {
             for (let j = 2; j < size_X - 2; j=j+2) {
                 board[i][j] = BoardLegend.Joint;
             }
         } else {
             for (let j = 1; j < size_X - 1; j=j+2) {
                 board[i][j] = BoardLegend.Joint;
             }
         }
     }

     return board;
 }

 const BoardLegend = {
     Empty: 0,
     Start: 1,
     End: 2,
     Joint: 7,
     Wall: 8,
     Boundary: 9
 }

 const GateSides = {
     Left: 0,
     Top: 1,
     Right: 2,
     Bottom: 3
 }
 function setGates(board) {
     if (Config.board.sideInviolacy < 50) Config.board.sideInviolacy = 50;

     let sides = [0, 1, 2, 3];
      const startGateDir = sides[Math.floor(Math.random() * sides.length)];
      sides.splice(startGateDir, 1);
      const endGateDir = sides[Math.floor(Math.random() * sides.length)];
    
     //const endGateDir = 1;
     //const startGateDir = 2;

     let topIndexes = [];
     let bottomIndexes = [];
     let leftIndexes = [];
     let rightIndexes = [];
     const size_X = Config.board.size_X;
     const size_Y = Config.board.size_Y;
     for (let i = 0; i < size_Y; i++) {
         if (i == 0) {
             for (let j = 0; j < size_X; j++) {
                 topIndexes.push([i, j]);
             }
         }
         if (i == size_Y - 1) {
             for (let j = 0; j < size_X; j++) {
                 bottomIndexes.push([i, j]);
             }
         }
         for (let j = 0; j < size_X; j++) {
             if (j == 0) {
                 leftIndexes.push([i, j]);
             }
             if (j == size_X - 1) {
                 rightIndexes.push([i, j]);
             }
         }
     }

     topIndexes = reduceArray_Odd(topIndexes);
     bottomIndexes = reduceArray_Odd(bottomIndexes);
     leftIndexes = reduceArray_Odd(leftIndexes);
     rightIndexes = reduceArray_Odd(rightIndexes);
     function reduceArray_Odd(array) {
         const newArray = [];
         for (let i = 1; i < array.length; i+=2) {
             newArray.push(array[i]);
         }
         return newArray;
     }

     const sideRemainder_X = Math.floor(topIndexes.length * (Config.board.sideInviolacy / 100));
     const sideRemainder_Y = Math.floor(leftIndexes.length * (Config.board.sideInviolacy / 100));
     const gatesDir = [startGateDir, endGateDir].join(',');
     switch (gatesDir) {
         case '0,1':
         case '1,0':
             for (let i = 0; i < gatesDir.length; i+=2) {
                 switch (gatesDir[i]) {
                     case '0':
                         leftIndexes = reduceArray_Remainder(sideRemainder_Y, leftIndexes, true);
                         break;
                     case '1':
                         topIndexes = reduceArray_Remainder(sideRemainder_X, topIndexes, true);
                         break;
                 }
             }
             break;
         case '0,3':
         case '3,0':
             for (let i = 0; i < gatesDir.length; i+=2) {
                 switch (gatesDir[i]) {
                     case '0':
                         leftIndexes = reduceArray_Remainder(sideRemainder_Y, leftIndexes, false);
                         break;
                     case '3':
                         bottomIndexes = reduceArray_Remainder(sideRemainder_X, bottomIndexes, true);
                         break;
                 }
             }
             break;
         case '2,1':
         case '1,2':
             for (let i = 0; i < gatesDir.length; i+=2) {
                 switch (gatesDir[i]) {
                     case '2':
                         rightIndexes = reduceArray_Remainder(sideRemainder_Y, rightIndexes, true);
                         break;
                     case '1':
                         topIndexes = reduceArray_Remainder(sideRemainder_X, topIndexes, false);
                         break;
                 }
             }
             break;
         case '2,3':
         case '3,2':
             for (let i = 0; i < gatesDir.length; i+=2) {
                 switch (gatesDir[i]) {
                     case '2':
                         leftIndexes = reduceArray_Remainder(sideRemainder_Y, leftIndexes, false);
                         break;
                     case '3':
                         topIndexes = reduceArray_Remainder(sideRemainder_X, topIndexes, false);
                         break;
                 }
             }
             break;
     }
     function reduceArray_Remainder(reduceValue, array, isStart) {
         let newArray = [];
         if (isStart) {
             for (let i = reduceValue; i < array.length; i++) {
                 newArray.push(array[i]);
             }
         } else {
             for (let i = 0; i < array.length - reduceValue; i++) {
                 newArray.push(array[i]);
             }
         }
         return newArray;
     }

     let startGate = [];
     let endGate = [];
     let randomGate = 0;
     switch (startGateDir) {
         case GateSides.Top:
             startGate = getCorrectRandomGate(topIndexes);
             break;
         case GateSides.Bottom:
             startGate = getCorrectRandomGate(bottomIndexes);
             break;
         case GateSides.Left:
             startGate = getCorrectRandomGate(leftIndexes);
             break;
         case GateSides.Right:
             startGate = getCorrectRandomGate(rightIndexes);
             break;
     }
     switch (endGateDir) {
         case GateSides.Top:
             endGate = getCorrectRandomGate(topIndexes);
             break;
         case GateSides.Bottom:
             endGate = getCorrectRandomGate(bottomIndexes);
             break;
         case GateSides.Left:
             endGate = getCorrectRandomGate(leftIndexes);
             break;
         case GateSides.Right:
             endGate = getCorrectRandomGate(rightIndexes);
             break;
     }
     function getCorrectRandomGate(indexes) {
         let randomGate = 0;
         randomGate = Math.floor(Math.random() * indexes.length);
         correctRandomGate = indexes[randomGate];
         return correctRandomGate;
     }

     let isStartGate = false;
     [startGate, endGate].forEach(gate => {
         for (let i = 0; i < size_Y; i++) {
             if (i == gate[0]) {
                 for (let j = 0; j < size_X; j++) {
                     if (isStartGate && j == gate[1]) {
                         board[i][j] = BoardLegend.End;
                         break;
                     }
                     if (!isStartGate && j == gate[1]) {
                         board[i][j] = BoardLegend.Start;
                         isStartGate = true;
                         return
                     }
                 }
             }
         }
     });

     return board;
 }

 // TODO: Napisz tą funkcję od nowa
 function setExitPath(board = [], gates = []) {
     if (Config.path.amplitudeMin < 2) Config.path.amplitudeMin = 2;
     // TODO:
     // Zmień to całkowicie:
     // Zrób pivot dla start i end i w pętli operuj na nich w wyznaczaniu ścieżki.
     // Po zakończenu tworzenia kolejnego punktu ścieżki rób "A* search" w celu
     // znalezienia wspólnego łącza ze start do end.
     const size_X = Config.board.size_X;
     const size_Y = Config.board.size_Y;
     const start = gates.startGate;
     // Wywal to i zrób walidację kolizji na współrzędne graniczne:
     let isTop = false;
     let isBottom = false;
     let isLeft = false;
     let isRight = false;
     // - - - - - - - - - - -
     for (let i = 0; i < size_Y; i++) {
         for (let j = 0; j < size_X; j++) {
             if (i == start[0] && j == start[1]) {
                 // console.log(`znaleziono: [${i}, ${j}]`);
                 if (start[0] == 0) isTop = true;
                 if (start[0] == size_Y - 1) isBottom = true;
                 if (start[1] == 0) isLeft = true;
                 if (start[1] == size_X - 1) isRight = true;
                 // if (start)
             }
         }
     }

     console.log(`isTop: ${isTop}`);
     console.log(`isBottom: ${isBottom}`);
     console.log(`isLeft: ${isLeft}`);
     console.log(`isRight: ${isRight}`);

     function setPathPortion() {
         let availableNextDir = [];
         if (isTop) {
             // availableNextDir = ['bottom', 'left', 'right'];
         }
     }
    
     return board;
 }



 let board = setBoard();
 board = setBoundaries(board);
 board = setWalls(board);
 board = setJoints(board);
 board = setGates(board);
 console.log(board);
 //board = setExitPath(board, gates);




 const drawBtn = document.querySelector('.draw-btn');

 drawBtn.addEventListener("click", () => {
     if (!device || !context) {
         return;
     }
     drawTriangle();
 });






 const canvas = document.querySelector("#gpu-canvas");
 let device, context;


 //import { testWebGpuModule } from "/webgpu/init.js";

 //console.log("site.js jako moduł");
 //testWebGpuModule();


 async function initWebGPU() {
     // Pobranie adaptera GPU
     adapter = await navigator.gpu.requestAdapter();

     // Pobranie logicznego urządzenia GPU
     device = await adapter.requestDevice();

     // Pobranie kontekstu WebGPU z canvasa
     context = canvas.getContext("webgpu");

     function draw() {
         const commandEncoder = device.createCommandEncoder();
         const textureView = context.getCurrentTexture().createView();
         const renderPass = commandEncoder.beginRenderPass({
             colorAttachments: [
                 {
                     view: textureView,
                     clearValue: {
                         r: 0.08,
                         g: 0.12,
                         b: 0.18,
                         a: 1.0,
                     },
                     loadOp: "clear",
                     storeOp: "store",
                 },
             ],
         });

         // Nic nie rysujemy geometrią.
         // Sam render pass czyści canvas kolorem.
         renderPass.end();

         const commandBuffer = commandEncoder.finish();
         device.queue.submit([commandBuffer]);
     }

     // Obsługa utraty urządzenia
     device.lost.then((info) => {
         console.warn("GPUDevice lost:", info);
         setStatus("Utracono GPUDevice. Odśwież stronę.", true);
     });

     resizeCanvas();
     draw();

     window.addEventListener("resize", () => {
         resizeCanvas();
         draw();
     });
 }
 function resizeCanvas() {
     const width = Math.floor(canvas.clientWidth);
     const height = Math.floor(canvas.clientHeight);
     canvas.width = width;
     canvas.height = height;

     context.configure({
         device,
         format: navigator.gpu.getPreferredCanvasFormat(), // Format render targetu zalecany przez przeglądarkę/system
         alphaMode: "opaque",
     });
 }
 initWebGPU();




 async function drawTriangle() {
     let trianglePipeline;

     const shaderModule = device.createShaderModule({
         code: /* wgsl */ `
             struct VertexOutput {
                 @builtin(position) position : vec4<f32>,
                 @location(0) color : vec3<f32>,
             };

             @vertex
             fn vs_main(@builtin(vertex_index) vertexIndex : u32) -> VertexOutput {
                 const positions = array<vec2<f32>, 3>(
                     vec2<f32>( 0.0,  0.6),
                     vec2<f32>(-0.6, -0.6),
                     vec2<f32>( 0.6, -0.6)
                 );

                 const colors = array<vec3<f32>, 3>(
                     vec3<f32>(1.0, 0.0, 0.0),
                     vec3<f32>(0.0, 1.0, 0.0),
                     vec3<f32>(0.0, 0.0, 1.0)
                 );

                 var output : VertexOutput;
                 output.position = vec4<f32>(positions[vertexIndex], 0.0, 1.0);
                 output.color = colors[vertexIndex];
                 return output;
             }

             @fragment
             fn fs_main(input : VertexOutput) -> @location(0) vec4<f32> {
                 return vec4<f32>(input.color, 1.0);
             }
         `,
     });

     trianglePipeline = device.createRenderPipeline({
         layout: "auto",
         vertex: {
             module: shaderModule,
             entryPoint: "vs_main",
         },
         fragment: {
             module: shaderModule,
             entryPoint: "fs_main",
             targets: [
                 {
                     format: navigator.gpu.getPreferredCanvasFormat(),
                 },
             ],
         },
         primitive: {
             topology: "triangle-list",
         },
     });

     const commandEncoder = device.createCommandEncoder();

     const textureView = context.getCurrentTexture().createView();

     const renderPass = commandEncoder.beginRenderPass({
         colorAttachments: [
             {
                 view: textureView,
                 clearValue: {
                     r: 0.08,
                     g: 0.12,
                     b: 0.18,
                     a: 1.0,
                 },
                 loadOp: "clear",
                 storeOp: "store",
             },
         ],
     });

     renderPass.setPipeline(trianglePipeline);
     renderPass.draw(3, 1, 0, 0);
     renderPass.end();

     const commandBuffer = commandEncoder.finish();
     device.queue.submit([commandBuffer]);
 }