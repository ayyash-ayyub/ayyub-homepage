export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ success: false, error: 'method-not-allowed' })
  }

  const { token } = req.body || {}
  if (!token) {
    return res.status(400).json({ success: false, error: 'missing-token' })
  }

  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) {
    return res.status(500).json({ success: false, error: 'missing-secret' })
  }

  const remoteip =
    req.headers['x-real-ip'] || req.headers['x-forwarded-for']?.split(',')[0]?.trim()

  try {
    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, response: token, ...(remoteip && { remoteip }) })
    })
    const data = await verifyRes.json()

    if (!data.success) {
      return res.status(400).json({ success: false, error: data['error-codes'] })
    }

    return res.status(200).json({ success: true })
  } catch (err) {
    return res.status(502).json({ success: false, error: 'verification-request-failed' })
  }
}
