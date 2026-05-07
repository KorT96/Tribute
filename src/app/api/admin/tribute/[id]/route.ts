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

// PATCH /api/admin/tribute/[id] - Approve or reject a tribute
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const isAdmin = await verifyAdmin(request)
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const { status } = body

    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return NextResponse.json(
        { error: 'Status must be APPROVED or REJECTED' },
        { status: 400 }
      )
    }

    const tribute = await db.tribute.update({
      where: { id },
      data: { status },
    })

    return NextResponse.json({ tribute })
  } catch (error) {
    console.error('Error updating tribute:', error)
    return NextResponse.json(
      { error: 'Failed to update tribute' },
      { status: 500 }
    )
  }
}

// DELETE /api/admin/tribute/[id] - Delete a tribute
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const isAdmin = await verifyAdmin(request)
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    await db.tribute.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting tribute:', error)
    return NextResponse.json(
      { error: 'Failed to delete tribute' },
      { status: 500 }
    )
  }
}
