import jwt from 'jsonwebtoken'

const JWT_SECRET =
  process.env.JWT_SECRET ?? (() => {
    if (process.env.NODE_ENV === 'production') {
      console.warn(
        'WARNING: JWT_SECRET is not set. Using an insecure fallback. Set JWT_SECRET in your environment.'
      )
    }
    return 'fallback-dev-secret-change-in-production'
  })()

const TOKEN_EXPIRY = '24h'

export interface SessionPayload {
  username: string
  iat?: number
  exp?: number
}

/**
 * Creates a signed JWT session token for the given username.
 * Expires in 24 hours.
 */
export function createSession(username: string): string {
  return jwt.sign({ username }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY })
}

/**
 * Verifies a JWT session token and returns the decoded payload.
 * Returns null if the token is invalid or expired.
 */
export function verifySession(token: string): SessionPayload | null {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as SessionPayload
    return payload
  } catch {
    return null
  }
}
