import { useEffect, useRef } from 'react'
import { Box, useColorModeValue } from '@chakra-ui/react'

// Decorative, outline-only homage to Hokusai's "The Great Wave off Kanagawa".
// Pure line art (no fills) so it reads as a woodblock-print sketch sitting
// quietly at the foot of the page, in either color mode.
const GreatWave = () => {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const lineColor = useColorModeValue('rgba(35, 30, 25, 0.55)', 'rgba(235, 235, 240, 0.55)')
  const lineColorRef = useRef(lineColor)
  lineColorRef.current = lineColor

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return undefined

    const ctx = canvas.getContext('2d')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    let width = 0
    let height = 0
    let time = 0
    let frameId = null
    let animating = false
    let foam = []

    const mainWaveY = x => {
      const normX = x / width
      const baseline = height * 0.8
      const amplitude = height * 0.045

      let y = Math.sin(x * 0.006 + time * -1.6) * amplitude

      const crestCenter = 0.27
      const crestShape = Math.exp(-((normX - crestCenter) ** 2) * 24) * (height * 0.5)
      const pulse = Math.sin(time * 1.3) * (height * 0.012)
      y -= crestShape + pulse

      if (normX > 0.14 && normX < 0.42) {
        y += Math.sin((normX - 0.14) * Math.PI * 4) * (height * 0.03)
      }

      return baseline + y
    }

    const backWaveY = x => {
      const normX = x / width
      const baseline = height * 0.66
      const amplitude = height * 0.02
      let y = Math.sin(x * 0.008 + time * -0.9) * amplitude

      const crestCenter = 0.72
      const crestShape = Math.exp(-((normX - crestCenter) ** 2) * 30) * (height * 0.22)
      y -= crestShape

      return baseline + y
    }

    const drawFuji = () => {
      const fujiW = Math.max(width * 0.2, 130)
      const fujiH = fujiW * 0.48
      const fujiX = width * 0.76
      const baseY = height * 0.64

      ctx.save()
      ctx.globalAlpha = 0.45
      ctx.strokeStyle = lineColorRef.current
      ctx.lineWidth = 1.3

      ctx.beginPath()
      ctx.moveTo(fujiX - fujiW / 2, baseY)
      ctx.lineTo(fujiX - fujiW * 0.08, baseY - fujiH)
      ctx.lineTo(fujiX, baseY - fujiH * 1.04)
      ctx.lineTo(fujiX + fujiW * 0.08, baseY - fujiH)
      ctx.lineTo(fujiX + fujiW / 2, baseY)
      ctx.stroke()

      ctx.beginPath()
      ctx.moveTo(fujiX - fujiW * 0.15, baseY - fujiH * 0.74)
      ctx.lineTo(fujiX - fujiW * 0.06, baseY - fujiH * 0.86)
      ctx.lineTo(fujiX - fujiW * 0.02, baseY - fujiH * 0.78)
      ctx.lineTo(fujiX, baseY - fujiH * 0.92)
      ctx.lineTo(fujiX + fujiW * 0.03, baseY - fujiH * 0.79)
      ctx.lineTo(fujiX + fujiW * 0.07, baseY - fujiH * 0.87)
      ctx.lineTo(fujiX + fujiW * 0.15, baseY - fujiH * 0.73)
      ctx.stroke()
      ctx.restore()
    }

    const drawBackWave = () => {
      ctx.save()
      ctx.globalAlpha = 0.3
      ctx.strokeStyle = lineColorRef.current
      ctx.lineWidth = 1

      for (let layer = 0; layer < 2; layer++) {
        ctx.beginPath()
        for (let x = 0; x <= width; x += 6) {
          const y = backWaveY(x) + layer * 10
          if (x === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
      ctx.restore()
    }

    const drawMainWaveBody = () => {
      ctx.save()
      ctx.strokeStyle = lineColorRef.current
      ctx.lineWidth = 2

      // Primary sea-line / wave silhouette.
      ctx.beginPath()
      for (let x = 0; x <= width; x += 4) {
        const y = mainWaveY(x)
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()

      // Woodblock-style contour lines tracing just inside the main wave.
      ctx.globalAlpha = 0.4
      ctx.lineWidth = 1
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath()
        for (let x = 0; x <= width; x += 4) {
          const y = mainWaveY(x) + i * 9 + Math.sin(x * 0.02 + time * 2 + i) * 2
          if (x === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
      ctx.restore()
    }

    const drawWaveCurl = () => {
      const crestX = width * 0.3
      const crestY = mainWaveY(crestX)

      // The hook curls around this point, tightening inward like the
      // breaking lip in Hokusai's print — a flattened spiral rather than
      // a single bare line, so the wave reads as a solid 2D form.
      const cx = crestX + width * 0.05
      const cy = crestY + height * 0.08
      const startAngle = -2.75
      const endAngle = startAngle + 4.35
      const startR = width * 0.1
      const endR = width * 0.012
      const flattenY = 0.75

      const spiralPoint = (t, rScale = 1) => {
        const angle = startAngle + (endAngle - startAngle) * t
        const r = startR * (endR / startR) ** t * rScale
        const jitter = Math.sin(t * 7 + time * 2.2) * r * 0.025
        return {
          x: cx + Math.cos(angle) * (r + jitter),
          y: cy + Math.sin(angle) * (r + jitter) * flattenY
        }
      }

      ctx.save()
      ctx.strokeStyle = lineColorRef.current

      // Outer lip of the curl.
      ctx.lineWidth = 2
      ctx.beginPath()
      for (let i = 0; i <= 48; i++) {
        const p = spiralPoint(i / 48)
        if (i === 0) ctx.moveTo(p.x, p.y)
        else ctx.lineTo(p.x, p.y)
      }
      ctx.stroke()

      // Inner contour lines tracing the curling sheet's thickness.
      ctx.globalAlpha = 0.5
      ctx.lineWidth = 1
      ;[0.8, 0.6].forEach(rScale => {
        ctx.beginPath()
        for (let i = 0; i <= 40; i++) {
          const p = spiralPoint((i / 40) * 0.88, rScale)
          if (i === 0) ctx.moveTo(p.x, p.y)
          else ctx.lineTo(p.x, p.y)
        }
        ctx.stroke()
      })
      ctx.globalAlpha = 1

      // Foam tendrils flicking off the open lip, as tapered comma strokes
      // rather than loose dots.
      ctx.lineWidth = 1.2
      ;[0.02, 0.1, 0.19, 0.29].forEach((t, i) => {
        const base = spiralPoint(t)
        const angle = startAngle + (endAngle - startAngle) * t
        const outward = angle - Math.PI / 2
        const len = width * (0.03 + 0.012 * Math.sin(time * 1.8 + i))
        const curl = 0.9 + 0.3 * Math.sin(time * 2 + i)

        const midX = base.x + Math.cos(outward) * len * 0.6
        const midY = base.y + Math.sin(outward) * len * 0.6 * flattenY
        const tipX = base.x + Math.cos(outward + curl) * len
        const tipY = base.y + Math.sin(outward + curl) * len * flattenY

        ctx.beginPath()
        ctx.moveTo(base.x, base.y)
        ctx.quadraticCurveTo(midX, midY, tipX, tipY)
        ctx.stroke()
      })

      ctx.restore()
    }

    const drawBoat = () => {
      const boatX = width * 0.56 + Math.sin(time * 0.7) * width * 0.015
      const boatY = mainWaveY(boatX)
      const ahead = mainWaveY(boatX + 20)
      const behind = mainWaveY(boatX - 20)
      const maxTilt = 0.3
      const slope = Math.max(Math.min(Math.atan2(ahead - behind, 40), maxTilt), -maxTilt)
      const bounce = Math.sin(time * 3) * height * 0.01
      const pitch = Math.cos(time * 2.5) * 0.06

      const scale = Math.max(Math.min(width / 760, 1), 0.55)

      ctx.save()
      ctx.translate(boatX, boatY - height * 0.015 + bounce)
      ctx.rotate(slope + pitch)
      ctx.scale(scale, scale)
      ctx.strokeStyle = lineColorRef.current
      ctx.lineWidth = 1.8

      // Hull outline.
      ctx.beginPath()
      ctx.moveTo(-62, -2)
      ctx.quadraticCurveTo(-18, 20, 58, 2)
      ctx.quadraticCurveTo(66, -4, 62, -9)
      ctx.quadraticCurveTo(-10, 7, -62, -2)
      ctx.closePath()
      ctx.stroke()

      // Plank lines.
      ctx.lineWidth = 0.9
      ctx.globalAlpha = 0.7
      ctx.beginPath()
      ctx.moveTo(-56, 1)
      ctx.quadraticCurveTo(-14, 15, 55, 0)
      ctx.moveTo(-48, 3)
      ctx.quadraticCurveTo(-9, 12, 50, -2)
      ctx.stroke()
      ctx.globalAlpha = 1

      // Shelter / cabin.
      ctx.lineWidth = 1.4
      ctx.strokeRect(-20, -8, 26, 4)

      // Rudder and oar.
      ctx.beginPath()
      ctx.moveTo(52, -2)
      ctx.lineTo(62, 7)
      ctx.moveTo(-48, 0)
      ctx.lineTo(-59, 9)
      ctx.stroke()

      // Crew, as small outline marks hugging the hull.
      ;[-40, -30, -4, 6, 18, 32].forEach(px => {
        ctx.beginPath()
        ctx.arc(px, -4, 2, 0, Math.PI * 2)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(px - 2, -2)
        ctx.lineTo(px + 2, 2)
        ctx.stroke()
      })

      // "ADOMPO SITE" — outline lettering only, no fill.
      ctx.font = 'bold 10px "Segoe UI", Arial, sans-serif'
      ctx.textAlign = 'center'
      ctx.lineWidth = 0.8
      ctx.strokeText('ADOMPO SITE', 0, -13)

      ctx.restore()
    }

    const drawFoam = () => {
      ctx.save()
      ctx.strokeStyle = lineColorRef.current
      ctx.lineWidth = 1

      foam.forEach(p => {
        p.y -= p.speed
        p.phase += 0.02
        if (p.y < height * 0.1) {
          p.y = height * (0.55 + Math.random() * 0.2)
          p.x = width * (0.1 + Math.random() * 0.45)
        }

        ctx.globalAlpha = 0.35 + Math.sin(p.phase) * 0.15
        ctx.beginPath()
        ctx.arc(p.x + Math.sin(p.phase) * 3, p.y, p.r, 0, Math.PI * 2)
        ctx.stroke()
      })
      ctx.restore()
    }

    const initFoam = () => {
      const count = Math.max(Math.round(width / 90), 6)
      foam = Array.from({ length: count }, () => ({
        x: width * (0.1 + Math.random() * 0.45),
        y: height * (0.55 + Math.random() * 0.2),
        r: 1 + Math.random() * 1.6,
        speed: 0.15 + Math.random() * 0.3,
        phase: Math.random() * Math.PI * 2
      }))
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      drawFuji()
      drawBackWave()
      drawMainWaveBody()
      drawWaveCurl()
      drawBoat()
      drawFoam()
    }

    const resize = () => {
      const rect = container.getBoundingClientRect()
      width = rect.width
      height = rect.height
      canvas.width = Math.max(width * dpr, 1)
      canvas.height = Math.max(height * dpr, 1)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      initFoam()
      draw()
    }

    const loop = () => {
      if (!animating) return
      time += 0.012
      draw()
      frameId = requestAnimationFrame(loop)
    }

    const start = () => {
      if (reduceMotion || animating) return
      animating = true
      frameId = requestAnimationFrame(loop)
    }

    const stop = () => {
      animating = false
      if (frameId) cancelAnimationFrame(frameId)
      frameId = null
    }

    resize()

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(container)

    let intersectionObserver
    if (!reduceMotion && 'IntersectionObserver' in window) {
      intersectionObserver = new IntersectionObserver(
        entries => entries.forEach(entry => (entry.isIntersecting ? start() : stop())),
        { threshold: 0.01 }
      )
      intersectionObserver.observe(container)
    } else if (!reduceMotion) {
      start()
    }

    const handleVisibility = () => {
      if (document.hidden) stop()
      else if (!reduceMotion) start()
    }
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      stop()
      resizeObserver.disconnect()
      if (intersectionObserver) intersectionObserver.disconnect()
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [])

  return (
    <Box
      ref={containerRef}
      aria-hidden="true"
      pointerEvents="none"
      w="100%"
      h={{ base: '190px', sm: '240px', md: '300px', lg: '340px' }}
      overflow="hidden"
      position="relative"
      mt={{ base: 10, md: 16 }}
    >
      <canvas ref={canvasRef} style={{ display: 'block' }} />
    </Box>
  )
}

export default GreatWave
