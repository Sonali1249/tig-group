import { type NextRequest, NextResponse } from "next/server"
import type { Department, Employee, LeaveBalance } from "@/lib/types"
import { setMapping, upsertLeaveBalances } from "@/lib/data"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const departments = body.departments as Department[]
    const employees = body.employees as Employee[]
    const leaveBalances = (body.leaveBalances || []) as LeaveBalance[]
    if (!Array.isArray(departments) || !Array.isArray(employees)) {
      return NextResponse.json(
        { error: "Invalid payload. Expect { departments: [], employees: [], leaveBalances?: [] }" },
        { status: 400 },
      )
    }
    setMapping(departments, employees)
    if (Array.isArray(leaveBalances) && leaveBalances.length) upsertLeaveBalances(leaveBalances)
    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }
}
