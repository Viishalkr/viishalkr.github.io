// The small part of a 3D engine the film needs: bendable cards, two pictures on
// each, drawn back to front. Written by hand because three.js is ten times the
// size of everything else on the page. Only three's maths is still used.
import { Vector3 } from "three/src/math/Vector3.js";
import { Quaternion } from "three/src/math/Quaternion.js";
import { Matrix4 } from "three/src/math/Matrix4.js";

const UP = new Vector3(0, 1, 0), ONE = new Vector3(1, 1, 1);

// Named like three's camera so Vector3.project() accepts it.
export class Camera {
  position = new Vector3();
  matrixWorldInverse = new Matrix4();
  projectionMatrix = new Matrix4();
  #turn = new Matrix4();
  #q = new Quaternion();
  lens(tan, aspect, near, far) {
    const top = near * tan;
    this.projectionMatrix.makePerspective(-top * aspect, top * aspect, top, -top, near, far);
  }
  lookAt(target) {
    this.#q.setFromRotationMatrix(this.#turn.lookAt(this.position, target, UP));
    this.matrixWorldInverse.compose(this.position, this.#q, ONE).invert();
  }
}

export class Cards {
  #list = [];
  #at = {};
  constructor(canvas, { vertex, fragment, uniforms }) {
    const gl = (this.gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" }));
    if (!gl) throw new Error("no WebGL 2");
    this.canvas = canvas;
    const program = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, `#version 300 es\n${code}`);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, "position");
    gl.bindAttribLocation(program, 1, "local");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || "shader");
    gl.useProgram(program);
    for (const name of ["projectionMatrix", "viewMatrix", "map", "tiny", "fogColor", ...uniforms]) this.#at[name] = gl.getUniformLocation(program, name);
    this.numbers = uniforms;
    gl.uniform1i(this.#at.map, 0);
    gl.uniform1i(this.#at.tiny, 1);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    this.sharp = gl.getExtension("EXT_texture_filter_anisotropic");
    this.blank = this.picture(new ImageData(1, 1), false);
  }
  fog(color) { this.gl.uniform3f(this.#at.fogColor, ...color); }

  // `local` is fixed; `points` is rewritten every frame.
  card(local, index, u) {
    const { gl } = this;
    const card = { points: new Float32Array((local.length / 2) * 3), u, map: null, tiny: null, visible: true, order: 0, count: index.length };
    card.vao = gl.createVertexArray();
    gl.bindVertexArray(card.vao);
    card.buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, card.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, card.points.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, local, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    this.#list.push(card);
    return card;
  }

  picture(image, full = true) {
    const { gl, sharp } = this;
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, full ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (full) {
      gl.generateMipmap(gl.TEXTURE_2D);
      if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    }
    return t;
  }

  size(width, height, ratio) {
    this.canvas.width = Math.floor(width * ratio);
    this.canvas.height = Math.floor(height * ratio);
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  draw(camera) {
    const { gl } = this, at = this.#at;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix4fv(at.projectionMatrix, false, camera.projectionMatrix.elements);
    gl.uniformMatrix4fv(at.viewMatrix, false, camera.matrixWorldInverse.elements);
    for (const card of this.#list.filter((c) => c.visible).sort((a, b) => a.order - b.order)) {
      for (const name of this.numbers) gl.uniform1f(at[name], card.u[name].value);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, card.map ?? this.blank);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, card.tiny ?? this.blank);
      gl.bindBuffer(gl.ARRAY_BUFFER, card.buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, card.points);
      gl.bindVertexArray(card.vao);
      gl.drawElements(gl.TRIANGLES, card.count, gl.UNSIGNED_SHORT, 0);
    }
    gl.bindVertexArray(null);
  }
}
