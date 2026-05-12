import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const session = cookieStore.get('admin_session')
    if (!session?.value) {
      return NextResponse.json({ authenticated: false }, { status: 401 })
    }

    const decoded = Buffer.from(session.value, 'base64').toString()
    const [username] = decoded.split(':')
    const admin = await db.admin.findUnique({ where: { username } })

    if (!admin) {
      return NextResponse.json({ authenticated: false }, { status: 401 })
    }

    return NextResponse.json({ authenticated: true, admin: { username: admin.username } })
  } catch {
    return NextResponse.json({ authenticated: false }, { status: 401 })
  }
}
