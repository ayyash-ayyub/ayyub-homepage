import { Global } from '@emotion/react'
import { Box, useColorModeValue } from '@chakra-ui/react'

// Decorative sketch of a tiny Goku riding the Kintoun cloud, flying behind
// the navbar. Outline-only line art, fixed to the viewport in its own
// stacking layer below the navbar's z-index so it never intercepts clicks
// on the logo or menu links sitting in front of it.
export const GokuFlyerStyle = () => (
  <Global
    styles={`
      .goku-nav-track {
        position: absolute;
        inset: 0;
        overflow: hidden;
        pointer-events: none;
      }

      .goku-nav-track svg {
        display: block;
        width: 100%;
        height: 100%;
        stroke: var(--goku-ink, currentColor);
      }

      /* Keeps line weight legible at this small size - without this, shrinking
         the 100-unit viewBox down to a ~44px icon would shrink stroke-width
         right along with it, down to a sub-pixel, barely-visible hairline. */
      .goku-nav-track svg path,
      .goku-nav-track svg line,
      .goku-nav-track svg circle,
      .goku-nav-track svg ellipse,
      .goku-nav-track svg rect {
        vector-effect: non-scaling-stroke;
      }

      .goku-flyer-wrapper {
        position: absolute;
        top: 50%;
        left: -60px;
        width: 42px;
        height: 42px;
        transform: translateY(-50%);
        animation: gokuFlyAcross 14s linear infinite;
        will-change: left;
      }

      .goku-bobbing {
        width: 100%;
        height: 100%;
        animation: gokuBobbing 1.8s ease-in-out infinite;
        filter: drop-shadow(0 0 4px rgba(0, 0, 0, 0.12));
      }

      /* Flies across the track's own width, so it works at any viewport
         size instead of being tied to a hardcoded page width. */
      @keyframes gokuFlyAcross {
        0% { left: -60px; }
        100% { left: calc(100% + 60px); }
      }

      @keyframes gokuBobbing {
        0%, 100% { transform: translateY(0px) rotate(-1.5deg); }
        50% { transform: translateY(-4px) rotate(1.5deg); }
      }

      .goku-tail-wag {
        transform-origin: 48px 60px;
        animation: gokuTailWag 1.4s ease-in-out infinite;
      }

      @keyframes gokuTailWag {
        0%, 100% { transform: rotate(0deg); }
        50% { transform: rotate(7deg); }
      }

      @media (prefers-reduced-motion: reduce) {
        .goku-flyer-wrapper { animation: none !important; left: 12px !important; }
        .goku-bobbing,
        .goku-tail-wag { animation: none !important; }
      }
    `}
  />
)

const GokuFlyer = () => {
  const ink = useColorModeValue('#2b2420', '#f5f5f5')

  return (
    <Box
      aria-hidden="true"
      pointerEvents="none"
      position="fixed"
      top={0}
      left={0}
      w="100%"
      h="56px"
      zIndex={0}
      style={{ '--goku-ink': ink }}
    >
      <div className="goku-nav-track">
        <div className="goku-flyer-wrapper">
          <div className="goku-bobbing">
            {/* Siluet sederhana Goku & awan Kintoun (100x100). Detail kecil
                (atribut, lipatan baju, wajah, kepulan awan) sudah dipangkas
                karena tidak akan terlihat di ukuran ikon sekecil ini. */}
            <svg viewBox="0 0 100 100" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
              {/* Ekor Monyet */}
              <g className="goku-tail-wag">
                <path d="M47 59 C38 61, 34 55, 31 51 C28 48, 24 49, 25 52 C26 55, 31 56, 35 61 C39 65, 45 64, 48 63" />
              </g>

              {/* Kaki */}
              <path d="M49 60 L43 69 L41 72 L46 74 L51 67" fill="var(--goku-ink)" />
              <path d="M57 59 L68 61 L66 70 L60 70 L61 64 L54 64" fill="var(--goku-ink)" />

              {/* Badan (Gi) */}
              <path d="M50 44 L60 44 L61 58 L48 58 Z" fill="var(--goku-ink)" />

              {/* Lengan */}
              <path d="M50 45 L44 51 L41 53" />
              <path d="M60 45 L66 51 L70 52" />

              {/* Kepala */}
              <path d="M54 32 C54 27, 64 27, 66 33 L68 37 L66 38 C66 41, 64 43, 59 43 C55 43, 53 40, 53 36 Z" fill="var(--goku-ink)" />
              <circle cx="64" cy="34.5" r="0.9" fill="#ffffff" stroke="none" />

              {/* Rambut Jambul */}
              <path d="M54 34 L45 33 L51 29 L43 25 L52 25 L48 18 L56 22 L58 14 L62 22 L68 17 L66 24 L72 24 L67 28 L71 31 L65 31" fill="var(--goku-ink)" strokeLinejoin="miter" />

              {/* Awan Kintoun */}
              <path
                d="M35 74
                 C34 69, 40 67, 44 69
                 C47 66, 54 66, 57 69
                 C61 66, 68 67, 70 71
                 C76 71, 80 76, 78 81
                 C79 86, 73 90, 67 89
                 C63 93, 54 93, 50 89
                 C44 91, 37 88, 36 83
                 C31 82, 23 80, 20 79
                 C24 77, 30 76, 35 74 Z"
                fill="var(--goku-ink)"
              />
            </svg>
          </div>
        </div>
      </div>
    </Box>
  )
}

export default GokuFlyer
