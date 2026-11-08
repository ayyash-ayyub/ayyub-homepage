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
      const crestShape = Math.exp(-((normX - crestCenter) ** 2) * 24) * (height * 0.66)
      const pulse = Math.sin(time * 1.3) * (height * 0.018)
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

    const drawHokusaiClaws = () => {
      const crestX = width * 0.3
      const crestY = mainWaveY(crestX)

      ctx.save()
      ctx.strokeStyle = lineColorRef.current
      ctx.lineWidth = 1.6

      // The curling crown of the breaking wave.
      ctx.beginPath()
      ctx.moveTo(crestX - width * 0.1, crestY + height * 0.09)
      ctx.quadraticCurveTo(crestX - width * 0.035, crestY - height * 0.045, crestX + width * 0.035, crestY - height * 0.02)
      ctx.quadraticCurveTo(crestX + width * 0.12, crestY + height * 0.06, crestX + width * 0.18, crestY + height * 0.14)
      ctx.stroke()

      const claws = [
        { dx: -0.1, dy: -0.03, len: 0.075, angle: 0.85 },
        { dx: -0.02, dy: -0.015, len: 0.09, angle: 1.1 },
        { dx: 0.06, dy: 0.015, len: 0.08, angle: 1.3 },
        { dx: 0.1, dy: 0.05, len: 0.065, angle: 1.55 },
        { dx: 0.14, dy: 0.08, len: 0.055, angle: 1.75 }
      ]

      claws.forEach((claw, i) => {
        const x = crestX + width * claw.dx + Math.sin(time * 2 + i) * 2
        const y = crestY + height * claw.dy + Math.cos(time * 2 + i) * 2
        const angle = claw.angle + Math.sin(time * 2.4 + i) * 0.08
        const len = height * claw.len

        const tipX = x + Math.cos(angle) * len
        const tipY = y + Math.sin(angle) * len

        ctx.beginPath()
        ctx.arc(x, y, 2.6, 0, Math.PI * 2)
        ctx.stroke()

        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.quadraticCurveTo(
          x + Math.cos(angle - 0.5) * len * 0.6,
          y + Math.sin(angle - 0.5) * len * 0.6,
          tipX,
          tipY
        )
        ctx.stroke()

        ctx.beginPath()
        ctx.arc(tipX, tipY, 1.8, 0, Math.PI * 2)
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
      drawHokusaiClaws()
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
      mt={{ base: 6, md: 10 }}
    >
      <canvas ref={canvasRef} style={{ display: 'block' }} />
    </Box>
  )
}

export default GreatWave
