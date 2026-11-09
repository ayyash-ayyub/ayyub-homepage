import { useState, useEffect, useRef } from 'react'
import { Box, Code, Input, Button, Text, HStack, useColorModeValue } from '@chakra-ui/react'
import CodingMascot, { CodingMascotStyle, CARD_TILT_MS } from './coding-mascot'

const CARD_TILT_DEG = 4
// Revert leans the card the opposite way first - right side lifted - so the
// mascot has a slope to slide back down on, then the card settles flat.
const CARD_COUNTER_TILT_DEG = -5

const JavaChallenge = ({ challenge, onSolved, onOtherChallenge, buttonLabel = 'Run', withMascot = false }) => {
  const [value, setValue] = useState('')
  const [status, setStatus] = useState(null) // null | 'wrong' | 'correct'
  const cardRef = useRef(null)

  useEffect(() => {
    setValue('')
    setStatus(null)
  }, [challenge])

  // Card starts straight. It only tilts/untilts when the "Do Not Click"
  // button (components/animated-logo.js) fires these window events; the
  // mascot (coding-mascot.js) listens for the same events to time its own
  // slide-in after the card finishes tilting. Only wired up where the
  // mascot is actually shown (the tilt exists to set up its landing).
  useEffect(() => {
    const el = cardRef.current
    if (!el || !withMascot) return undefined

    const reduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const handleTilt = () => {
      el.style.transition = reduceMotion() ? 'none' : `transform ${CARD_TILT_MS}ms ease-out`
      el.style.transform = `rotate(${CARD_TILT_DEG}deg)`
    }
    // Step 1 of revert: lean the opposite way so the mascot can slide back
    // down to its starting corner (components/coding-mascot.js waits for
    // this before it starts sliding).
    const handleUntilt = () => {
      el.style.transition = reduceMotion() ? 'none' : `transform ${CARD_TILT_MS}ms ease-out`
      el.style.transform = `rotate(${CARD_COUNTER_TILT_DEG}deg)`
    }
    // Step 3 of revert: once the mascot has landed back home, settle flat.
    const handleUntiltComplete = () => {
      el.style.transition = reduceMotion() ? 'none' : `transform ${CARD_TILT_MS}ms ease-out`
      el.style.transform = 'rotate(0deg)'
    }

    window.addEventListener('adompo:tilt', handleTilt)
    window.addEventListener('adompo:untilt', handleUntilt)
    window.addEventListener('adompo:untilt-complete', handleUntiltComplete)
    return () => {
      window.removeEventListener('adompo:tilt', handleTilt)
      window.removeEventListener('adompo:untilt', handleUntilt)
      window.removeEventListener('adompo:untilt-complete', handleUntiltComplete)
    }
  }, [withMascot])

  const codeColor = useColorModeValue('gray.800', 'green.300')
  const boxBg = useColorModeValue('whiteAlpha.500', 'whiteAlpha.200')
  const codeBg = useColorModeValue('blackAlpha.50', 'blackAlpha.400')
  const borderColor = useColorModeValue('gray.200', 'gray.700')

  const check = () => {
    const normalize = s => {
      const t = s.trim()
      const unwrapped = t.length >= 2 && ((t[0] === '"' && t.endsWith('"')) || (t[0] === "'" && t.endsWith("'")))
        ? t.slice(1, -1)
        : t
      return unwrapped.toLowerCase()
    }
    if (normalize(value) === normalize(challenge.answer)) {
      setStatus('correct')
      setTimeout(() => onSolved(), 500)
    } else {
      setStatus('wrong')
    }
  }

  return (
    <Box
      ref={cardRef}
      position="relative"
      borderRadius="lg"
      p={4}
      bg={boxBg}
      borderWidth={1}
      borderColor={borderColor}
      css={{ backdropFilter: 'blur(10px)' }}
    >
      {withMascot && (
        <>
          <CodingMascotStyle />
          <CodingMascot />
        </>
      )}
      <HStack mb={2} opacity={0.8} spacing={2} align="center">
        <Box
          as="span"
          flexShrink={0}
          w="12px"
          h="12px"
          borderRadius="full"
          bg="#FF5F57"
          border="1px solid"
          borderColor="#E0443E"
        />
        <Text fontSize="sm">{challenge.prompt}</Text>
      </HStack>
      <Code
        display="block"
        whiteSpace="pre"
        p={3}
        borderRadius="md"
        fontSize="sm"
        color={codeColor}
        bg={codeBg}
        mb={3}
        overflowX="auto"
      >
        {challenge.code}
      </Code>
      <HStack>
        <Input
          size="sm"
          placeholder="Answer..."
          maxLength={64}
          value={value}
          onChange={e => {
            setValue(e.target.value)
            setStatus(null)
          }}
          onKeyDown={e => e.key === 'Enter' && check()}
          isInvalid={status === 'wrong'}
        />
        <Button size="sm" onClick={check}>
          {buttonLabel}
        </Button>
      </HStack>
      {status === 'wrong' && (
        onOtherChallenge ? (
          <HStack mt={2} spacing={2}>
            <Button
              size="xs"
              variant="outline"
              onClick={() => {
                setStatus(null)
                setValue('')
              }}
            >
              Try Again
            </Button>
            <Button size="xs" variant="outline" onClick={onOtherChallenge}>
              Other Challenge
            </Button>
          </HStack>
        ) : (
          <Text fontSize="xs" color="red.400" mt={2}>
            Not quite, try again.
          </Text>
        )
      )}
      {status === 'correct' && (
        <Text fontSize="xs" color="green.400" mt={2}>
          ✅ Correct! Unlocking...
        </Text>
      )}
    </Box>
  )
}

export default JavaChallenge
