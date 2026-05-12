import { NextRequest, NextResponse } from 'next/server'
import { verifySession } from '@/lib/auth'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const session = cookieStore.get('admin_session')
    if (!session?.value) {
      return NextResponse.json({ authenticated: false }, { status: 401 })
    }

    const payload = verifySession(session.value)
    if (!payload) {
      return NextResponse.json({ authenticated: false }, { status: 401 })
    }

    return NextResponse.json({
      authenticated: true,
      admin: { username: payload.username },
    })
  } catch {
    return NextResponse.json({ authenticated: false }, { status: 401 })
  }
}
