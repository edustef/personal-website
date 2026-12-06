"use client";

import { cn } from "@/lib/utils";
import Image, { type ImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";

const VERTEX = `attribute vec2 p; varying vec2 v;
void main() { v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

// Maps the canvas to the image the way `object-fit: cover; object-position:
// top` does, then bends the image slightly around the pointer with a faint
// chromatic split. At strength 0 the output equals the plain image.
const FRAGMENT = `precision mediump float;
varying vec2 v;
uniform sampler2D image;
uniform vec2 pointer;
uniform float strength;
uniform float frameAspect;
uniform float imageAspect;
void main() {
  vec2 uv = vec2(v.x, 1.0 - v.y);
  vec2 d = uv - pointer;
  d.x *= frameAspect;
  float falloff = smoothstep(0.45, 0.0, length(d)) * strength;
  vec2 offset = (uv - pointer) * falloff * 0.075;
  vec2 cover = vec2(1.0);
  if (imageAspect > frameAspect) cover.x = frameAspect / imageAspect;
  else cover.y = imageAspect / frameAspect;
  vec2 base = vec2((uv.x - 0.5) * cover.x + 0.5, uv.y * cover.y);
  vec2 o = offset * cover;
  float r = texture2D(image, base - o * 1.08).r;
  float g = texture2D(image, base - o).g;
  float b = texture2D(image, base - o * 0.92).b;
  gl_FragColor = vec4(r, g, b, 1.0);
}`;

type LensImageProps = ImageProps & {
  /** Element that receives hover; defaults to the closest `.group` ancestor. */
  hoverTargetSelector?: string;
};

function canUseLens() {
  return (
    typeof window !== "undefined" &&
    "WebGLRenderingContext" in window &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * next/image with an optional WebGL hover lens. WebGL is only initialised on
 * the first hover and only renders while the effect is easing; when idle the
 * canvas is hidden and the plain image shows. Without WebGL, on touch, or
 * with reduced motion it falls back to the plain image (with a gentle scale
 * when motion is allowed).
 */
export function LensImage({
  className,
  hoverTargetSelector = ".group",
  alt,
  ...props
}: LensImageProps) {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [lens, setLens] = useState(false);

  useEffect(() => {
    if (!canUseLens()) return;
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;
    const target =
      (wrapper.closest(hoverTargetSelector) as HTMLElement | null) ?? wrapper;
    setLens(true);

    let gl: WebGLRenderingContext | null = null;
    let uniforms: Record<string, WebGLUniformLocation | null> = {};
    let ready = false;
    let failed = false;
    let raf = 0;
    let last = 0;
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    let strength = 0;
    let targetStrength = 0;

    const fail = () => {
      failed = true;
      setLens(false);
      return false;
    };

    const compile = (
      context: WebGLRenderingContext,
      type: number,
      source: string
    ) => {
      const shader = context.createShader(type);
      if (!shader) return null;
      context.shaderSource(shader, source);
      context.compileShader(shader);
      return shader;
    };

    const init = () => {
      if (ready || failed) return ready;
      const img = wrapper.querySelector("img");
      if (!img?.complete || !img.naturalWidth) return false;
      const context = canvas.getContext("webgl", {
        antialias: false,
        alpha: false,
      });
      if (!context) return fail();
      const program = context.createProgram();
      const vertex = compile(context, context.VERTEX_SHADER, VERTEX);
      const fragment = compile(context, context.FRAGMENT_SHADER, FRAGMENT);
      if (!program || !vertex || !fragment) return fail();
      context.attachShader(program, vertex);
      context.attachShader(program, fragment);
      context.linkProgram(program);
      if (!context.getProgramParameter(program, context.LINK_STATUS))
        return fail();
      context.useProgram(program);
      context.bindBuffer(context.ARRAY_BUFFER, context.createBuffer());
      context.bufferData(
        context.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        context.STATIC_DRAW
      );
      const position = context.getAttribLocation(program, "p");
      context.enableVertexAttribArray(position);
      context.vertexAttribPointer(position, 2, context.FLOAT, false, 0, 0);
      context.bindTexture(context.TEXTURE_2D, context.createTexture());
      for (const [key, value] of [
        [context.TEXTURE_MIN_FILTER, context.LINEAR],
        [context.TEXTURE_MAG_FILTER, context.LINEAR],
        [context.TEXTURE_WRAP_S, context.CLAMP_TO_EDGE],
        [context.TEXTURE_WRAP_T, context.CLAMP_TO_EDGE],
      ])
        context.texParameteri(context.TEXTURE_2D, key, value);
      try {
        context.texImage2D(
          context.TEXTURE_2D,
          0,
          context.RGBA,
          context.RGBA,
          context.UNSIGNED_BYTE,
          img
        );
      } catch {
        return fail();
      }
      uniforms = Object.fromEntries(
        ["pointer", "strength", "frameAspect", "imageAspect"].map((name) => [
          name,
          context.getUniformLocation(program, name),
        ])
      );
      context.uniform1f(
        uniforms.imageAspect,
        img.naturalWidth / img.naturalHeight
      );
      gl = context;
      ready = true;
      return true;
    };

    const resize = () => {
      if (!gl) return;
      const rect = wrapper.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * ratio));
      canvas.height = Math.max(1, Math.round(rect.height * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(uniforms.frameAspect, rect.width / rect.height);
    };

    const frame = (now: number) => {
      if (!gl) return;
      const dt = Math.min((now - (last || now)) / 16.67, 4);
      last = now;
      const follow = 1 - (1 - 0.2) ** dt;
      const ease = 1 - (1 - 0.09) ** dt;
      pointer.x += (pointer.tx - pointer.x) * follow;
      pointer.y += (pointer.ty - pointer.y) * follow;
      strength += (targetStrength - strength) * ease;
      gl.uniform2f(uniforms.pointer, pointer.x, pointer.y);
      gl.uniform1f(uniforms.strength, strength);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      const settling =
        Math.abs(targetStrength - strength) > 0.002 ||
        Math.hypot(pointer.tx - pointer.x, pointer.ty - pointer.y) > 0.001;
      if (settling || targetStrength > 0) {
        canvas.style.opacity = "1";
        raf = requestAnimationFrame(frame);
      } else {
        canvas.style.opacity = "0";
        raf = 0;
        last = 0;
      }
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const track = (event: PointerEvent) => {
      const rect = wrapper.getBoundingClientRect();
      pointer.tx = (event.clientX - rect.left) / rect.width;
      pointer.ty = (event.clientY - rect.top) / rect.height;
    };
    const onEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !init()) return;
      resize();
      track(event);
      pointer.x = pointer.tx;
      pointer.y = pointer.ty;
      targetStrength = 1;
      start();
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (!ready) return onEnter(event); // image may have loaded mid-hover
      track(event);
      targetStrength = 1;
      start();
    };
    const onLeave = () => {
      targetStrength = 0;
      if (ready) start();
    };
    const observer = new ResizeObserver(() => ready && resize());
    observer.observe(wrapper);
    target.addEventListener("pointerenter", onEnter);
    target.addEventListener("pointermove", onMove);
    target.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      target.removeEventListener("pointerenter", onEnter);
      target.removeEventListener("pointermove", onMove);
      target.removeEventListener("pointerleave", onLeave);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [hoverTargetSelector]);

  return (
    <span ref={wrapperRef} className="absolute inset-0 block">
      <Image
        {...props}
        alt={alt}
        className={cn(
          className,
          !lens &&
            "transition-transform duration-500 ease-out-expo motion-safe:group-hover:scale-[1.025]"
        )}
      />
      <canvas ref={canvasRef} className="lens-canvas" />
    </span>
  );
}
