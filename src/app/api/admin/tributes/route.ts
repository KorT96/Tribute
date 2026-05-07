import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

// Helper to verify admin session
async function verifyAdmin(request: NextRequest) {
  const cookieStore = await cookies()
  const session = cookieStore.get('admin_session')
  if (!session?.value) return false
  
  try {
    const decoded = Buffer.from(session.value, 'base64').toString()
    const [username] = decoded.split(':')
    const admin = await db.admin.findUnique({ where: { username } })
    return !!admin
  } catch {
    return false
  }
}

// GET /api/admin/tributes - Get all tributes (admin only)
export async function GET(request: NextRequest) {
  try {
    const isAdmin = await verifyAdmin(request)
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')

    const where = status ? { status } : {}
    const tributes = await db.tribute.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    })

    const counts = {
      pending: await db.tribute.count({ where: { status: 'PENDING' } }),
      approved: await db.tribute.count({ where: { status: 'APPROVED' } }),
      rejected: await db.tribute.count({ where: { status: 'REJECTED' } }),
      total: await db.tribute.count(),
    }

    return NextResponse.json({ tributes, counts })
  } catch (error) {
    console.error('Error fetching admin tributes:', error)
    return NextResponse.json(
      { error: 'Failed to fetch tributes' },
      { status: 500 }
    )
  }
}
