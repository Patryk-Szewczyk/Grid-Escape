export class WebGPU {
    static device;
    static context;
    initWebGPU() { initializeWebGPU(); };
    
}

async function initializeWebGPU() {
    const adapter = await navigator.gpu.requestAdapter();

    WebGPU.device = await adapter.requestDevice();

    const canvas = document.querySelector("#gpu-canvas");
    WebGPU.context = canvas.getContext("webgpu");

    function draw() {
        const commandEncoder = WebGPU.device.createCommandEncoder();
        const textureView = WebGPU.context.getCurrentTexture().createView();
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

        renderPass.end();

        const commandBuffer = commandEncoder.finish();
        WebGPU.device.queue.submit([commandBuffer]);
    }

    resizeCanvas(canvas);
    draw();

    window.addEventListener("resize", () => {
        resizeCanvas(canvas);
        draw();
    });
}

function resizeCanvas(canvas) {
    const width = Math.floor(canvas.clientWidth);
    const height = Math.floor(canvas.clientHeight);
    canvas.width = width;
    canvas.height = height;

    WebGPU.context.configure({
        device: WebGPU.device,
        format: navigator.gpu.getPreferredCanvasFormat(),
        alphaMode: "opaque",
    });
}