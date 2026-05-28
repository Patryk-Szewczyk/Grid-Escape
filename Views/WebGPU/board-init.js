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

            const BOARD_SIZE: vec2<f32> = vec2<f32>(
                ${ConfigBoard.board.size_X}.0,
                ${ConfigBoard.board.size_Y}.0
            );

            const BOARD_SIZE_X = ${ConfigBoard.board.size_X};
            const BOARD_SIZE_Y = ${ConfigBoard.board.size_Y};
            
            const TILE_EMPTY = ${BoardLegend.Empty};
            const TILE_START = ${BoardLegend.Start};
            const TILE_END = ${BoardLegend.End};
            const TILE_PATHSKETCH = ${BoardLegend.PathSketch};
            const TILE_PATHDONE = ${BoardLegend.PathDone};
            const TILE_PATHFINISH  = ${BoardLegend.PathFinish};
            const TILE_JOINT = ${BoardLegend.Joint};
            const TILE_WALL = ${BoardLegend.Wall};
            const TILE_BOUNDARY = ${BoardLegend.Boundary};
            const SHAPE_rectangle = ${CONFIG_DrawBoardInit.SHAPE_rectangle};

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
                    return vec3<f32>(1, 1, 0.6);
                }
                if (tile == TILE_JOINT) {
                    return vec3<f32>(0.75, 0.4, 1);
                    // return vec3<f32>(0.35, 0.35, 0.35);
                }
                if (tile == TILE_WALL) {
                    return vec3<f32>(0.35, 0.35, 0.35);
                }
                if (tile == TILE_BOUNDARY) {
                    return vec3<f32>(0.02, 0.02, 0.02);
                }
                return vec3<f32>(1.0, 0.0, 1.0);
            }

            const FIELD_SIZE: f32 = 1.0;
            const WALL_JOINT_SIZE: f32 = 0.2;

            fn getAxisCellSize(index: u32, axisSize: u32) -> f32 {
                // Boundary:
                if (index == 0u || index == axisSize - 1u) {
                    return FIELD_SIZE;
                }
                // Wall i Joint:
                if (index % 2u == 0u) {
                    return WALL_JOINT_SIZE;
                }
                // Path:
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