import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import type { AppMode } from '../../types/course'

interface LaminarShaderCanvasProps {
  mode: AppMode
  theme: 'light' | 'dark'
  className?: string
}

const MODE_ACCENTS: Record<AppMode, [number, number, number]> = {
  workflow: [0.22, 0.74, 0.97], // Clinical cyan-blue
  quickref: [0.18, 0.83, 0.75], // Diagnostic teal
  guidelines: [0.5, 0.55, 0.97], // Decision indigo
}

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`

const FRAGMENT_SHADER = `
  precision mediump float;
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform vec3 u_accent;
  uniform float u_isDark;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    vec2 aspect = vec2(u_resolution.x / max(u_resolution.y, 1.0), 1.0);
    vec2 p = uv * aspect;

    // Slow organic laminar flow field
    float t = u_time * 0.14;
    float n1 = noise(p * 2.2 + vec2(t, -t * 0.6));
    float n2 = noise(p * 3.6 + vec2(-t * 0.5 + n1 * 0.65, t * 0.4));
    float stream = sin((p.x * 3.2 + p.y * 1.4) + n2 * 3.14159 + t * 1.4) * 0.5 + 0.5;
    float ribbon = smoothstep(0.35, 0.92, stream * n2);

    // Cursor proximity luminance boost
    vec2 mouseNorm = u_mouse * aspect;
    float dist = distance(p, mouseNorm);
    float cursorGlow = exp(-dist * 3.4) * 0.55;

    float baseAlpha = mix(0.03, 0.055, u_isDark);
    float alpha = clamp(baseAlpha * ribbon + cursorGlow * mix(0.04, 0.08, u_isDark), 0.0, 0.14);

    // Premultiply RGB by alpha for WebGL canvas compositing
    gl_FragColor = vec4(u_accent * alpha, alpha);
  }
`

export function LaminarShaderCanvas({ mode, theme, className = '' }: LaminarShaderCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const reducedMotion = useReducedMotion()
  const modeRef = useRef<AppMode>(mode)
  const themeRef = useRef<'light' | 'dark'>(theme)
  const mouseRef = useRef<{ x: number; y: number }>({ x: 0.5, y: 0.5 })

  modeRef.current = mode
  themeRef.current = theme

  useEffect(() => {
    if (reducedMotion) return
    const canvas = canvasRef.current
    if (!canvas) return

    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' })
    if (!gl) return

    const compile = (type: number, src: string) => {
      const shader = gl.createShader(type)
      if (!shader) return null
      gl.shaderSource(shader, src)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader)
        return null
      }
      return shader
    }

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER)
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
    if (!vs || !fs) return

    const program = gl.createProgram()
    if (!program) return
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return

    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    )

    const posLoc = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(posLoc)
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)

    const resLoc = gl.getUniformLocation(program, 'u_resolution')
    const timeLoc = gl.getUniformLocation(program, 'u_time')
    const mouseLoc = gl.getUniformLocation(program, 'u_mouse')
    const accentLoc = gl.getUniformLocation(program, 'u_accent')
    const darkLoc = gl.getUniformLocation(program, 'u_isDark')

    let isVisible = true
    let rafId = 0
    const start = performance.now()
    const currentAccent: [number, number, number] = [...MODE_ACCENTS[modeRef.current]]

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const rect = canvas.getBoundingClientRect()
      const w = Math.max(1, Math.floor(rect.width * dpr))
      const h = Math.max(1, Math.floor(rect.height * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        gl.viewport(0, 0, w, h)
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      mouseRef.current = {
        x: (e.clientX - rect.left) / rect.width,
        y: 1.0 - (e.clientY - rect.top) / rect.height,
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
        if (isVisible && !document.hidden && !rafId) {
          rafId = requestAnimationFrame(render)
        }
      },
      { threshold: 0.01 }
    )
    observer.observe(canvas)

    const onVisibilityChange = () => {
      if (!document.hidden && isVisible && !rafId) {
        rafId = requestAnimationFrame(render)
      }
    }

    const render = (now: number) => {
      rafId = 0
      if (!isVisible || document.hidden) return

      resize()
      const target = MODE_ACCENTS[modeRef.current]
      currentAccent[0] += (target[0] - currentAccent[0]) * 0.06
      currentAccent[1] += (target[1] - currentAccent[1]) * 0.06
      currentAccent[2] += (target[2] - currentAccent[2]) * 0.06

      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(resLoc, canvas.width, canvas.height)
      gl.uniform1f(timeLoc, (now - start) / 1000)
      gl.uniform2f(mouseLoc, mouseRef.current.x, mouseRef.current.y)
      gl.uniform3f(accentLoc, currentAccent[0], currentAccent[1], currentAccent[2])
      gl.uniform1f(darkLoc, themeRef.current === 'dark' ? 1.0 : 0.0)
      gl.drawArrays(gl.TRIANGLES, 0, 6)

      rafId = requestAnimationFrame(render)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('resize', resize, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)
    rafId = requestAnimationFrame(render)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      observer.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      gl.deleteBuffer(buffer)
    }
  }, [reducedMotion])

  if (reducedMotion) {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none ${className}`}
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 50% 0%, var(--spotlight-color), transparent 70%)',
        }}
      />
    )
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  )
}
