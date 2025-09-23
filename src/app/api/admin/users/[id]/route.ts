import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { requireAdminRole } from "@/lib/auth"

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Check if user is admin
    await requireAdminRole()

    const { id } = params

    // Don't allow deleting themselves
    const currentUser = await requireAdminRole()
    if (currentUser.id === id) {
      return NextResponse.json(
        { error: "Cannot delete your own account" },
        { status: 400 }
      )
    }

    // Check if user exists
    const user = await db.user.findUnique({
      where: { id }
    })

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    // Delete the user (cascade should handle related records)
    await db.user.delete({
      where: { id }
    })

    return NextResponse.json({
      message: "User deleted successfully"
    })

  } catch (error: any) {
    console.error("Delete user error:", error)

    if (error.message.includes("Admin") || error.message.includes("Unauthorized")) {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      )
    }

    return NextResponse.json(
      { error: "Failed to delete user" },
      { status: 500 }
    )
  }
}

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Check if user is admin
    await requireAdminRole()

    const { id } = params

    const user = await db.user.findUnique({
      where: { id },
      include: {
        crmIntake: true,
        _count: {
          select: {
            projects: true,
            orders: true
          }
        }
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ user })

  } catch (error: any) {
    console.error("Get user error:", error)

    if (error.message.includes("Admin") || error.message.includes("Unauthorized")) {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      )
    }

    return NextResponse.json(
      { error: "Failed to get user" },
      { status: 500 }
    )
  }
}