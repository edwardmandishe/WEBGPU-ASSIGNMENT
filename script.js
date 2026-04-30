async function initWebGPU() {

  if (!navigator.gpu) {
    alert("WebGPU not supported");
    return;
  }

  const canvas = document.getElementById("gpuCanvas");

  const adapter = await navigator.gpu.requestAdapter();
  const device = await adapter.requestDevice();

  const context = canvas.getContext("webgpu");

  const format = navigator.gpu.getPreferredCanvasFormat();

  context.configure({
    device,
    format,
    alphaMode: "opaque"
  });

  // SIMPLE SAFE SHADER
  const shader = `
  @vertex
  fn vs(@builtin(vertex_index) i : u32)
      -> @builtin(position) vec4f {

      var pos = array<vec2f, 3>(
          vec2f(0.0, 0.5),
          vec2f(-0.5, -0.5),
          vec2f(0.5, -0.5)
      );

      return vec4f(pos[i], 0.0, 1.0);
  }

  @fragment
  fn fs() -> @location(0) vec4f {
      return vec4f(1.0, 0.0, 0.0, 1.0);
  }
  `;

  let shaderModule;
  try {
    shaderModule = device.createShaderModule({ code: shader });
    console.log("Shader compiled OK");
  } catch (e) {
    console.error("Shader failed:", e);
    return;
  }

  const pipeline = device.createRenderPipeline({
    layout: "auto",
    vertex: {
      module: shaderModule,
      entryPoint: "vs"
    },
    fragment: {
      module: shaderModule,
      entryPoint: "fs",
      targets: [{ format }]
    },
    primitive: {
      topology: "triangle-list"
    }
  });

  function frame() {

    const encoder = device.createCommandEncoder();
    const view = context.getCurrentTexture().createView();

    const pass = encoder.beginRenderPass({
      colorAttachments: [{
        view,
        clearValue: { r: 0, g: 0, b: 0, a: 1 },
        loadOp: "clear",
        storeOp: "store"
      }]
    });

    pass.setPipeline(pipeline);

    // 🔥 DRAW TRIANGLE
    pass.draw(3);

    pass.end();

    device.queue.submit([encoder.finish()]);
    requestAnimationFrame(frame);
  }

  frame();
}

initWebGPU();