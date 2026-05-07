import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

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
    const body = await request.json()
    const { name, relationship, message } = body

    if (!name || !message) {
      return NextResponse.json(
        { error: 'Name and message are required' },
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
        relationship: relationship?.trim() || null,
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
