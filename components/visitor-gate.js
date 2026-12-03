import { useEffect, useRef, useState } from 'react'
import Script from 'next/script'
import { Box, Center, Spinner, Text, useColorModeValue } from '@chakra-ui/react'

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
const STORAGE_KEY = 'turnstile-verified'

const VisitorGate = () => {
  const [verified, setVerified] = useState(true)
  const [error, setError] = useState(false)
  const [scriptReady, setScriptReady] = useState(false)
  const widgetRef = useRef(null)
  const widgetIdRef = useRef(null)

  useEffect(() => {
    if (!SITE_KEY) return
    const alreadyVerified = window.sessionStorage.getItem(STORAGE_KEY) === '1'
    setVerified(alreadyVerified)
  }, [])

  useEffect(() => {
    if (verified || !scriptReady || !widgetRef.current || widgetIdRef.current) return

    widgetIdRef.current = window.turnstile.render(widgetRef.current, {
      sitekey: SITE_KEY,
      callback: async (token) => {
        setError(false)
        try {
          const res = await fetch('/api/verify-turnstile', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token })
          })
          const data = await res.json()
          if (data.success) {
            window.sessionStorage.setItem(STORAGE_KEY, '1')
            setVerified(true)
          } else {
            setError(true)
            window.turnstile.reset(widgetIdRef.current)
          }
        } catch {
          setError(true)
          window.turnstile.reset(widgetIdRef.current)
        }
      },
      'error-callback': () => setError(true)
    })
  }, [verified, scriptReady])

  const bg = useColorModeValue('white', 'gray.900')

  if (!SITE_KEY || verified) return null

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js"
        strategy="afterInteractive"
        onLoad={() => setScriptReady(true)}
      />
      <Center
        position="fixed"
        inset={0}
        zIndex={9999}
        bg={bg}
        flexDirection="column"
        gap={4}
      >
        <Box ref={widgetRef} />
        {!scriptReady && <Spinner />}
        {error && (
          <Text color="red.400" fontSize="sm">
            Verifikasi gagal, silakan coba lagi.
          </Text>
        )}
      </Center>
    </>
  )
}

export default VisitorGate
