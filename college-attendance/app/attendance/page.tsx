"use client"

import useSWR from "swr"
import { useMemo, useState } from "react"
import type { Role, Employee, SwipeRecord, LeaveBalance, LeaveRecord, Department } from "@/lib/types"
import { RoleGuard } from "@/components/attendance/role-guard"
import { Filters } from "@/components/attendance/filters"
import { SummaryCards } from "@/components/attendance/summary-cards"
import { AttendanceTable } from "@/components/attendance/attendance-table"
import { LeaveBalanceTable } from "@/components/attendance/leave-balance-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function AttendancePage() {
  // default viewer as HOD of CS for demo
  const [viewer, setViewer] = useState<{ role: Role; userId: string }>({ role: "HOD", userId: "e2" })

  const today = new Date()
  const start = new Date(today)
  start.setDate(today.getDate() - 7)
  const iso = (d: Date) => d.toISOString().slice(0, 10)

  const [range, setRange] = useState({ from: iso(start), to: iso(today) })

  const attendanceUrl = `/api/attendance?from=${range.from}&to=${range.to}&viewerId=${viewer.userId}&viewerRole=${viewer.role}`
  const { data: attendance } = useSWR(attendanceUrl, fetcher)

  const leavesUrl = `/api/leaves?viewerId=${viewer.userId}&viewerRole=${viewer.role}`
  const { data: leaveData } = useSWR(leavesUrl, fetcher)

  const summary = useMemo(() => {
    if (!attendance?.swipes) return { total: 0, present: 0, absent: 0, half: 0, leave: 0 }
    const total = attendance.swipes.length
    const present = attendance.swipes.filter((r: any) => r.status === "PRESENT").length
    const absent = attendance.swipes.filter((r: any) => r.status === "ABSENT").length
    const half = attendance.swipes.filter((r: any) => r.status === "HALF_DAY").length
    const leave = attendance.swipes.filter((r: any) => r.status === "LEAVE").length
    return { total, present, absent, half, leave }
  }, [attendance])

  const rows = useMemo(() => {
    if (!attendance?.swipes) return []
    const map = new Map<string, any>()
    attendance.employees?.forEach((e: any) => map.set(e.id, e))
    
    // Get department information
    const deptMap = new Map<string, string>()
    attendance.departments?.forEach((d: any) => deptMap.set(d.id, d.name))
    
    return (attendance.swipes as any[]).map((r) => {
      const employee = map.get(r.employeeId)
      return {
        ...r,
        employeeName: employee?.name || r.employeeId,
        email: employee?.email || "-",
        department: employee?.departmentId ? deptMap.get(employee.departmentId) || "-" : "-",
      }
    })
  }, [attendance])

  const leaveRows = useMemo(() => {
    if (!leaveData?.balances) return []
    const empNames = new Map<string, string>()
    attendance?.employees?.forEach((e: any) => empNames.set(e.id, e.name))
    return (leaveData.balances as any[]).map((b) => ({
      ...b,
      employeeName: empNames.get(b.employeeId) || b.employeeId,
    }))
  }, [leaveData, attendance])

  function onExport(type = "csv") {
    const url = `/api/export?from=${range.from}&to=${range.to}&viewerId=${viewer.userId}&viewerRole=${viewer.role}&type=${type}`
    window.location.href = url
  }

  return (
    <main className="p-4 md:p-6 max-w-6xl mx-auto">
      <header className="flex items-center justify-between mb-4">
        <h1 className="text-2xl md:text-3xl font-semibold text-balance">Faculty Attendance and Leaves</h1>
        <div className="hidden md:block">
          <Button className="bg-red-600 hover:bg-red-700 text-white">New Leave Request</Button>
        </div>
      </header>

      <div className="grid gap-4">
        <RoleGuard value={viewer} onChange={setViewer} />

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-end justify-between">
              <Filters from={range.from} to={range.to} onChange={setRange} onExport={onExport} />
              <div className="md:hidden">
                <Button className="w-full bg-red-600 hover:bg-red-700 text-white">New Leave Request</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <SummaryCards summary={summary} />

        <Tabs defaultValue="attendance" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="leaves">Leave Balances</TabsTrigger>
          </TabsList>
          
          <TabsContent value="attendance" className="mt-0">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Employee Swipe Data</CardTitle>
              </CardHeader>
              <CardContent>
                <AttendanceTable rows={rows} />
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="leaves" className="mt-0">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Leave Balances</CardTitle>
              </CardHeader>
              <CardContent>
                <LeaveBalanceTable rows={leaveRows} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {(viewer.role === "PRINCIPAL" || viewer.role === "HR") && (
          <section className="grid gap-3 mt-4">
            <h2 className="text-xl font-semibold">Admin Controls</h2>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Upload Department & Employee Mapping</CardTitle>
              </CardHeader>
              <CardContent>
                <MappingUploader />
              </CardContent>
            </Card>
          </section>
        )}
      </div>
    </main>
  )
}

function MappingUploader() {
  const [payload, setPayload] = useState(`{
  "departments": [{ "id": "d1", "name": "Computer Science", "hodId": "e2" }],
  "employees": [{ "id": "e1", "name": "Anita Sharma", "email": "anita@college.edu", "departmentId": "d1", "role": "EMPLOYEE" }],
  "leaveBalances": []
}`)

  const [status, setStatus] = useState<string | null>(null)

  async function submit() {
    setStatus("Uploading...")
    try {
      const res = await fetch("/api/mapping", {
        method: "POST",
        body: payload,
        headers: { "Content-Type": "application/json" },
      })
      const data = await res.json()
      if (res.ok) setStatus("Uploaded. Refresh data via filters.")
      else setStatus(`Error: ${data.error || "failed"}`)
    } catch (e: any) {
      setStatus("Error uploading mapping.")
    }
  }

  return (
    <div className="grid gap-2">
      <p className="text-sm text-gray-600">
        Paste your department + employee mapping JSON. This updates the in-memory store (for demo). You can export
        attendance above.
      </p>
      <textarea
        value={payload}
        onChange={(e) => setPayload(e.target.value)}
        className="min-h-[160px] w-full border rounded-md p-2 font-mono"
      />
      <div className="flex gap-2">
        <button onClick={submit} className="px-3 py-2 rounded-md bg-red-600 hover:bg-red-700 text-white">
          Upload
        </button>
        {status && <span className="text-sm">{status}</span>}
      </div>
    </div>
  )
}
