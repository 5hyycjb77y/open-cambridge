import * as T from "three";

export function streetRenderer(renderer, city, camera) {
  let slow = 0, cached;
  return (dt) => {
    if (!cached) {
      slow = dt > 0.05 ? slow + 1 : Math.max(0, slow - 1);
      if (slow < 3) return renderer.render(city, camera);
      cached = cacheStreet(renderer, city, camera);
    }
    cached();
  };
}

function cacheStreet(renderer, city, camera) {
  const prior = new T.Matrix4(), projection = new T.Matrix4();
  const size = new T.Vector2(), ratio = renderer.getPixelRatio();
  const canvas = renderer.domElement, gl = renderer.getContext();
  const resolvePixel = new Uint8Array(4);
  const depth = new T.DepthTexture(1, 1, T.UnsignedInt248Type);
  depth.format = T.DepthStencilFormat;
  const target = new T.WebGLRenderTarget(1, 1, {
    stencilBuffer: true,
    depthTexture: depth,
  });
  const background = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: { image: { value: target.texture }, depth: { value: depth } },
    vertexShader: `void main() { gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: `
      uniform sampler2D image;
      uniform highp sampler2D depth;
      void main() {
        ivec2 pixel = ivec2(gl_FragCoord.xy);
        gl_FragColor = texelFetch(image, pixel, 0);
        gl_FragDepth = texelFetch(depth, pixel, 0).x;
      }`,
  }));
  background.frustumCulled = false;
  background.renderOrder = -1;
  background.layers.set(1);
  city.add(background);
  let supported;
  canvas.addEventListener("webglcontextrestored", () => {
    renderer.shadowMap.needsUpdate = true;
  });
  return () => {
    if (supported === false) return renderer.render(city, camera);
    if (gl.isContextLost()) return;
    renderer.getSize(size);
    const limit = Math.min(ratio, Math.sqrt(1200000 / (size.x * size.y)));
    if (limit !== renderer.getPixelRatio()) renderer.setPixelRatio(limit);
    camera.updateMatrixWorld();
    if (renderer.shadowMap.needsUpdate || target.width !== canvas.width || target.height !== canvas.height ||
        !prior.equals(camera.matrixWorld) || !projection.equals(camera.projectionMatrix)) {
      prior.copy(camera.matrixWorld);
      projection.copy(camera.projectionMatrix);
      target.setSize(canvas.width, canvas.height);
      camera.layers.set(0);
      renderer.setRenderTarget(null);
      renderer.render(city, camera);
      renderer.setRenderTarget(target);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, resolvePixel);
      gl.blitFramebuffer(0, 0, target.width, target.height, 0, 0, target.width, target.height,
        gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
      renderer.setRenderTarget(null);
      supported = gl.getError() === gl.NO_ERROR;
      if (!supported) {
        city.remove(background);
        background.geometry.dispose();
        background.material.dispose();
        target.dispose();
        camera.layers.enable(1);
        renderer.setPixelRatio(ratio);
        return renderer.render(city, camera);
      }
    }
    camera.layers.set(1);
    renderer.render(city, camera);
    camera.layers.enable(0);
  };
}
