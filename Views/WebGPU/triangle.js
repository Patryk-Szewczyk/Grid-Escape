// import { WebGPU } from "./init.js";

// export class Triangle {
//     static drawTriangle() {
//         _draTriangle();
//     };
// }

// function _draTriangle() {
//     let trianglePipeline;

//     const shaderModule = WebGPU.device.createShaderModule({
//         code: /* wgsl */ `
//              struct VertexOutput {
//                  @builtin(position) position : vec4<f32>,
//                  @location(0) color : vec3<f32>,
//              };

//              @vertex
//              fn vs_main(@builtin(vertex_index) vertexIndex : u32) -> VertexOutput {
//                  const positions = array<vec2<f32>, 3>(
//                      vec2<f32>( 0.0,  0.6),
//                      vec2<f32>(-0.6, -0.6),
//                      vec2<f32>( 0.6, -0.6)
//                  );

//                  const colors = array<vec3<f32>, 3>(
//                      vec3<f32>(1.0, 0.0, 0.0),
//                      vec3<f32>(0.0, 1.0, 0.0),
//                      vec3<f32>(0.0, 0.0, 1.0)
//                  );

//                  var output : VertexOutput;
//                  output.position = vec4<f32>(positions[vertexIndex], 0.0, 1.0);
//                  output.color = colors[vertexIndex];
//                  return output;
//              }

//              @fragment
//              fn fs_main(input : VertexOutput) -> @location(0) vec4<f32> {
//                  return vec4<f32>(input.color, 1.0);
//              }
//          `,
//     });

//     trianglePipeline = WebGPU.device.createRenderPipeline({
//         layout: "auto",
//         vertex: {
//             module: shaderModule,
//             entryPoint: "vs_main",
//         },
//         fragment: {
//             module: shaderModule,
//             entryPoint: "fs_main",
//             targets: [{
//                     format: navigator.gpu.getPreferredCanvasFormat(),
//                 },
//             ],
//         },
//         primitive: {
//             topology: "triangle-list",
//         },
//     });

//     const commandEncoder = WebGPU.device.createCommandEncoder();

//     const textureView = WebGPU.context.getCurrentTexture().createView();

//     const renderPass = commandEncoder.beginRenderPass({
//         colorAttachments: [{
//                 view: textureView,
//                 clearValue: {
//                     r: 0.08,
//                     g: 0.12,
//                     b: 0.18,
//                     a: 1.0,
//                 },
//                 loadOp: "clear",
//                 storeOp: "store",
//             },
//         ],
//     });

//     renderPass.setPipeline(trianglePipeline);
//     renderPass.draw(3, 1, 0, 0);
//     renderPass.end();

//     const commandBuffer = commandEncoder.finish();
//     WebGPU.device.queue.submit([commandBuffer]);
// }