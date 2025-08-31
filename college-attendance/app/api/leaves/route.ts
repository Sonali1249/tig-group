import { type NextRequest, NextResponse } from "next/server"
import { getLeaveBalances, getLeaves, getEmployees } from "@/lib/data"
import type { Role } from "@/lib/types"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const viewerId = searchParams.get("viewerId")
  const viewerRole = searchParams.get("viewerRole") as Role | null

  if (!viewerId || !viewerRole) {
    return NextResponse.json({ error: "Missing params: viewerId, viewerRole" }, { status: 400 })
  }

  const employees = getEmployees()
  const viewer = employees.find((e) => e.id === viewerId)
  if (!viewer) {
    return NextResponse.json({ error: "Invalid viewer" }, { status: 400 })
  }

  const scopeIds =
    viewerRole === "PRINCIPAL" || viewerRole === "HR"
      ? employees.map((e) => e.id)
      : viewerRole === "HOD"
        ? employees.filter((e) => e.departmentId === viewer.departmentId).map((e) => e.id)
        : [viewerId]

  const balances = getLeaveBalances().filter((b) => scopeIds.includes(b.employeeId))
  const leaves = getLeaves().filter((l) => scopeIds.includes(l.employeeId))
  return NextResponse.json({ balances, leaves })
}
