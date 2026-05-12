import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifySession } from '@/lib/auth'
import { cookies } from 'next/headers'

// GET /api/admin/tributes - Get paginated tributes (admin only)
export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const session = cookieStore.get('admin_session')
    if (!session?.value || !verifySession(session.value)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10))
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') ?? '20', 10)))
    const skip = (page - 1) * limit

    const where = status ? { status } : {}

    const [tributes, total] = await Promise.all([
      db.tribute.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      db.tribute.count({ where }),
    ])

    // Single query to get counts per status
    const groupedCounts = await db.tribute.groupBy({
      by: ['status'],
      _count: true,
    })

    const counts = { pending: 0, approved: 0, rejected: 0, total: 0 }
    for (const row of groupedCounts) {
      const key = row.status.toLowerCase() as keyof typeof counts
      if (key in counts) counts[key] = row._count
      counts.total += row._count
    }

    return NextResponse.json({
      tributes,
      counts,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching admin tributes:', error)
    return NextResponse.json(
      { error: 'Failed to fetch tributes' },
      { status: 500 }
    )
  }
}
