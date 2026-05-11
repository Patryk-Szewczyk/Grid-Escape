import { ConfigBoard } from '../page/config-board.js';

export class WebGPU {
    static device;
    static context;
    static isWebGPU() {
        if (!WebGPU.device || !WebGPU.context) {
            return;
        }
    }
    initWebGPU() {
        _initWebGPU();
    };
}

async function _initWebGPU() {
    const adapter = await navigator.gpu.requestAdapter();
    WebGPU.device = await adapter.requestDevice();
    const canvas = document.querySelector(".canvas");
    WebGPU.context = canvas.getContext("webgpu");

    function draw() {
        const commandEncoder = WebGPU.device.createCommandEncoder();
        const textureView = WebGPU.context.getCurrentTexture().createView();
        const renderPass = commandEncoder.beginRenderPass({
            colorAttachments: [ {
                    view: textureView,
                    clearValue: {
                        r: 0.20,
                        g: 0.20,
                        b: 0.20,
                        a: 1.0,
                    },
                    loadOp: "clear",
                    storeOp: "store",
                },
            ],
        });
        renderPass.end();
        const commandBuffer = commandEncoder.finish();
        WebGPU.device.queue.submit([commandBuffer]);
    }

    resizeCanvas(canvas);
    
    WebGPU.context.configure({
        device: WebGPU.device,
        format: navigator.gpu.getPreferredCanvasFormat(),
        alphaMode: "opaque",
    });

    draw();

    window.addEventListener("resize", () => {
        resizeCanvas(canvas);
        draw();
    });
}

function resizeCanvas(canvas) {
    const boardWidth = ConfigBoard.board.size_X;
    const boardHeight = ConfigBoard.board.size_Y;

    const boardAspectRatio = boardWidth / boardHeight;

    const margin = 120;

    const maxWidth = window.innerWidth - margin;
    const maxHeight = window.innerHeight - canvas.getBoundingClientRect().top - margin;

    let cssWidth = maxWidth;
    let cssHeight = cssWidth / boardAspectRatio;

    if (cssHeight > maxHeight) {
        cssHeight = maxHeight;
        cssWidth = cssHeight * boardAspectRatio;
    }

    cssWidth = Math.floor(cssWidth);
    cssHeight = Math.floor(cssHeight);

    canvas.style.width = `${cssWidth}px`;
    canvas.style.height = `${cssHeight}px`;

    const dpr = window.devicePixelRatio || 1;

    canvas.width = Math.floor(cssWidth * dpr);
    canvas.height = Math.floor(cssHeight * dpr);
}