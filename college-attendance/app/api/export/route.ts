import { type NextRequest, NextResponse } from "next/server"
import { filterByRoleAndDate, getLeaveBalances } from "@/lib/data"
import type { Role } from "@/lib/types"
import * as XLSX from 'xlsx'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const from = searchParams.get("from")
  const to = searchParams.get("to")
  const viewerId = searchParams.get("viewerId")
  const viewerRole = searchParams.get("viewerRole") as Role | null
  const exportType = searchParams.get("type") || "csv"

  if (!from || !to || !viewerId || !viewerRole) {
    return NextResponse.json({ error: "Missing params" }, { status: 400 })
  }

  const { swipes, empMap, departments } = filterByRoleAndDate({ from, to, viewerId, viewerRole })
  
  // Create department map for lookups
  const deptMap = new Map()
  departments?.forEach((d) => deptMap.set(d.id, d.name))
  
  // Get leave balances if needed
  const leaveBalances = exportType === "excel" ? getLeaveBalances().filter(lb => empMap.has(lb.employeeId)) : []

  if (exportType === "excel") {
    // Create Excel workbook with multiple sheets
    const wb = XLSX.utils.book_new()
    
    // Attendance Sheet
    const attendanceData = swipes.map((s) => {
      const emp = empMap.get(s.employeeId)
      const dept = emp ? deptMap.get(emp.departmentId) : ""
      return {
        "Employee Name": emp.name,
        "Email": emp.email,
        "Department": dept || "",
        "Date": s.date,
        "Status": s.status,
        "First In": s.firstIn || "",
        "Last Out": s.lastOut || "",
        "Late Minutes": s.lateMinutes ?? "",
        "Early Exit Minutes": s.earlyExitMinutes ?? "",
      }
    })
    
    const attendanceSheet = XLSX.utils.json_to_sheet(attendanceData)
    XLSX.utils.book_append_sheet(wb, attendanceSheet, "Attendance")
    
    // Leave Balances Sheet
    if (leaveBalances.length > 0) {
      const leaveBalanceData = leaveBalances.map((lb) => {
        const emp = empMap.get(lb.employeeId)
        const dept = emp ? deptMap.get(emp.departmentId) : ""
        return {
          "Employee Name": emp.name,
          "Email": emp.email,
          "Department": dept || "",
          "Year": lb.year,
          "CL": lb.CL,
          "SL": lb.SL,
          "EL": lb.EL,
          "OD": lb.OD,
          "LWP": lb.LWP,
        }
      })
      
      const leaveBalanceSheet = XLSX.utils.json_to_sheet(leaveBalanceData)
      XLSX.utils.book_append_sheet(wb, leaveBalanceSheet, "Leave Balances")
    }
    
    // Summary Sheet
    const presentCount = swipes.filter(s => s.status === "PRESENT").length
    const absentCount = swipes.filter(s => s.status === "ABSENT").length
    const halfDayCount = swipes.filter(s => s.status === "HALF_DAY").length
    const leaveCount = swipes.filter(s => s.status === "LEAVE").length
    
    const summaryData = [
      { "Metric": "Total Records", "Count": swipes.length },
      { "Metric": "Present", "Count": presentCount },
      { "Metric": "Absent", "Count": absentCount },
      { "Metric": "Half Day", "Count": halfDayCount },
      { "Metric": "On Leave", "Count": leaveCount },
      { "Metric": "Date Range", "Count": `${from} to ${to}` },
    ]
    
    const summarySheet = XLSX.utils.json_to_sheet(summaryData)
    XLSX.utils.book_append_sheet(wb, summarySheet, "Summary")
    
    // Generate Excel file
    const fileContent = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
    return new NextResponse(fileContent, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="attendance_${from}_${to}.xlsx"`,
      },
    })
  } else {
    // Default CSV export
    const header = [
      "Employee Name",
      "Employee Email",
      "Date",
      "Status",
      "First In",
      "Last Out",
      "Late Minutes",
      "Early Exit Minutes",
    ]
    const rows = swipes.map((s) => {
      const emp = empMap.get(s.employeeId)!
      return [
        emp.name,
        emp.email,
        s.date,
        s.status,
        s.firstIn || "",
        s.lastOut || "",
        s.lateMinutes ?? "",
        s.earlyExitMinutes ?? "",
      ].join(",")
    })

    const csv = [header.join(","), ...rows].join("\n")
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="attendance_${from}_${to}.csv"`,
      },
    })
  }
}
