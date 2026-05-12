import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { checkRateLimit } from '@/lib/rateLimit'

const RATE_LIMIT_MAX = 5
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000 // 1 hour

// GET /api/tribute - Get all approved tributes (public)
export async function GET() {
  try {
    const tributes = await db.tribute.findMany({
      where: { status: 'APPROVED' },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json({ tributes })
  } catch (error) {
    console.error('Error fetching tributes:', error)
    return NextResponse.json(
      { error: 'Failed to fetch tributes' },
      { status: 500 }
    )
  }
}

// POST /api/tribute - Submit a new tribute (public, creates PENDING)
export async function POST(request: NextRequest) {
  try {
    // Resolve client IP for rate limiting
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
      request.headers.get('x-real-ip') ??
      'unknown'

    if (!checkRateLimit(ip, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS)) {
      return NextResponse.json(
        { error: 'Too many submissions. Please try again later.' },
        { status: 429 }
      )
    }

    const body = await request.json()
    const { name, message } = body

    if (!name || !message) {
      return NextResponse.json(
        { error: 'Name and message are required' },
        { status: 400 }
      )
    }

    if (name.length > 100) {
      return NextResponse.json(
        { error: 'Name must be 100 characters or fewer' },
        { status: 400 }
      )
    }

    if (message.length > 2000) {
      return NextResponse.json(
        { error: 'Message must be less than 2000 characters' },
        { status: 400 }
      )
    }

    const tribute = await db.tribute.create({
      data: {
        name: name.trim(),
        message: message.trim(),
        status: 'PENDING',
      },
    })

    return NextResponse.json(
      { tribute, message: 'Tribute submitted for review' },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating tribute:', error)
    return NextResponse.json(
      { error: 'Failed to submit tribute' },
      { status: 500 }
    )
  }
}
