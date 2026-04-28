import { WebGPU } from "./init.js";
import { ConfigBoard, BoardLegend } from '../page/config-board.js';

export class BoardInit {
    static drawBoardInit(board) {
        _drawBoardInit(board);
    };
}



const CONFIG_DrawBoardInit = Object.freeze({
    SHAPE_rectangle: 6
});

function _drawBoardInit(_board) {
    let pipelineBoard;
    let pipelineTiles;
    
    const shaderModuleBoard = WebGPU.device.createShaderModule({
        code: /* wgsl */ `

            const SHAPE_rectangle = ${CONFIG_DrawBoardInit.SHAPE_rectangle};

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
    pipelineBoard = WebGPU.device.createRenderPipeline({
        layout: "auto",
        vertex: {
            module: shaderModuleBoard,
            entryPoint: "VERTEX_board",
        },
        fragment: {
            module: shaderModuleBoard,
            entryPoint: "FRAGMENT_board",
            targets: [{
                    format: navigator.gpu.getPreferredCanvasFormat(),
                },
            ],
        },
        primitive: {
            topology: "triangle-list",
        },
    });

    const shaderModuleTiles = WebGPU.device.createShaderModule({
        code: /* wgsl */ `
            const BOARD_SIZE_X: u32 = ${ConfigBoard.board.size_X}u;
            const BOARD_SIZE_Y: u32 = ${ConfigBoard.board.size_Y}u;

            const TILE_EMPTY: u32 = ${BoardLegend.Empty}u;
            const TILE_START: u32 = ${BoardLegend.Start}u;
            const TILE_END: u32 = ${BoardLegend.End}u;
            const TILE_JOINT: u32 = ${BoardLegend.Joint}u;
            const TILE_WALL: u32 = ${BoardLegend.Wall}u;
            const TILE_BOUNDARY: u32 = ${BoardLegend.Boundary}u;

            const SHAPE_rectangle: u32 = ${CONFIG_DrawBoardInit.SHAPE_rectangle}u;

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
                    return vec3<f32>(0.9, 0.9, 0.9);
                }

                if (tile == TILE_START) {
                    return vec3<f32>(0.0, 0.4, 1.0);
                }

                if (tile == TILE_END) {
                    return vec3<f32>(1.0, 0.25, 0.25);
                }

                if (tile == TILE_JOINT) {
                    return vec3<f32>(0.75, 0.4, 1);
                }

                if (tile == TILE_WALL) {
                    return vec3<f32>(0.35, 0.35, 0.35);
                }

                if (tile == TILE_BOUNDARY) {
                    return vec3<f32>(0.02, 0.02, 0.02);
                }

                return vec3<f32>(1.0, 0.0, 1.0);
            }

            fn getTilePosition(vertexIndex: u32, instanceIndex: u32) -> vec2<f32> {
                const localPositions = array<vec2<f32>, 6>(
                    vec2<f32>(0.0, 0.0),
                    vec2<f32>(0.0, 1.0),
                    vec2<f32>(1.0, 1.0),

                    vec2<f32>(0.0, 0.0),
                    vec2<f32>(1.0, 1.0),
                    vec2<f32>(1.0, 0.0)
                );

                let column: u32 = instanceIndex % BOARD_SIZE_X;
                let row: u32 = instanceIndex / BOARD_SIZE_X;

                let cellWidth: f32 = 2.0 / f32(BOARD_SIZE_X);
                let cellHeight: f32 = 2.0 / f32(BOARD_SIZE_Y);

                let localPosition: vec2<f32> = localPositions[vertexIndex];

                let x: f32 = -1.0 + (f32(column) + localPosition.x) * cellWidth;
                let y: f32 =  1.0 - (f32(row) + localPosition.y) * cellHeight;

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
        `,
    });
    pipelineTiles = WebGPU.device.createRenderPipeline({
        layout: "auto",
        vertex: {
            module: shaderModuleTiles,
            entryPoint: "VERTEX_tiles",
        },
        fragment: {
            module: shaderModuleTiles,
            entryPoint: "FRAGMENT_tiles",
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
                    a: 1.0,
                },
                loadOp: "clear",
                storeOp: "store",
            },
        ],
    });

    renderPass.setPipeline(pipelineBoard);
    renderPass.draw(CONFIG_DrawBoardInit.SHAPE_rectangle, 1, 0, 0);

    const sizeX = ConfigBoard.board.size_X;
    const sizeY = ConfigBoard.board.size_Y;
    const flatBoard = new Uint32Array(sizeX * sizeY);
    for (let y = 0; y < sizeY; y++) {
        for (let x = 0; x < sizeX; x++) {
            flatBoard[y * sizeX + x] = _board[y][x];
        }
    }
    const boardBuffer = WebGPU.device.createBuffer({
        size: flatBoard.byteLength,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
    });
    WebGPU.device.queue.writeBuffer(boardBuffer, 0, flatBoard);
    const boardBindGroup = WebGPU.device.createBindGroup({
        layout: pipelineTiles.getBindGroupLayout(0),
        entries: [
            {
                binding: 0,
                resource: {
                    buffer: boardBuffer,
                },
            },
        ],
    });
    renderPass.setPipeline(pipelineTiles);
    renderPass.setBindGroup(0, boardBindGroup);
    renderPass.draw(CONFIG_DrawBoardInit.SHAPE_rectangle, ConfigBoard.board.size_X * ConfigBoard.board.size_Y, 0, 0);
    
    renderPass.end();

    const commandBuffer = commandEncoder.finish();
    WebGPU.device.queue.submit([commandBuffer]);
}

function preparePipelineBoard() {

}

function preparePipelineTiles() {

}