import { type NextRequest, NextResponse } from "next/server"
import { filterByRoleAndDate } from "@/lib/data"
import type { Role } from "@/lib/types"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const from = searchParams.get("from")
  const to = searchParams.get("to")
  const viewerId = searchParams.get("viewerId")
  const viewerRole = searchParams.get("viewerRole") as Role | null

  if (!from || !to || !viewerId || !viewerRole) {
    return NextResponse.json({ error: "Missing params: from, to, viewerId, viewerRole" }, { status: 400 })
  }

  const data = filterByRoleAndDate({ from, to, viewerId, viewerRole })
  return NextResponse.json(data)
}
