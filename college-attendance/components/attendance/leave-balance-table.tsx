"use client"

import { useState, useMemo } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Search, ArrowUpDown } from "lucide-react"
import type { LeaveBalance } from "@/lib/types"

type LeaveType = "CL" | "SL" | "EL" | "OD" | "LWP"
type Row = LeaveBalance & { employeeName: string }

type SortConfig = {
  key: keyof Row
  direction: "asc" | "desc"
}

export function LeaveBalanceTable({ rows }: { rows: Row[] }) {
  const [searchTerm, setSearchTerm] = useState("")
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    key: "employeeName",
    direction: "asc",
  })

  // Leave type descriptions for tooltips
  const leaveTypeDescriptions: Record<LeaveType, string> = {
    CL: "Casual Leave",
    SL: "Sick Leave",
    EL: "Earned Leave",
    OD: "On Duty",
    LWP: "Leave Without Pay",
  }

  // Handle sorting
  const requestSort = (key: keyof Row) => {
    let direction: "asc" | "desc" = "asc"
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc"
    }
    setSortConfig({ key, direction })
  }

  // Filter and sort data
  const filteredAndSortedRows = useMemo(() => {
    // Filter rows based on search term
    const filtered = rows.filter((row) =>
      row.employeeName.toLowerCase().includes(searchTerm.toLowerCase())
    )

    // Sort rows based on sort config
    return [...filtered].sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === "asc" ? -1 : 1
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === "asc" ? 1 : -1
      }
      return 0
    })
  }, [rows, searchTerm, sortConfig])

  // Calculate total leave balances
  const totalLeaveBalances = useMemo(() => {
    const totals = { CL: 0, SL: 0, EL: 0, OD: 0, LWP: 0 }
    filteredAndSortedRows.forEach((row) => {
      totals.CL += row.CL
      totals.SL += row.SL
      totals.EL += row.EL
      totals.OD += row.OD
      totals.LWP += row.LWP
    })
    return totals
  }, [filteredAndSortedRows])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
          <Input
            type="search"
            placeholder="Search employees..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center space-x-2">
          {Object.entries(leaveTypeDescriptions).map(([key, description]) => (
            <Badge key={key} variant="outline" className="text-xs">
              {key}: {description}
            </Badge>
          ))}
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[200px]">
                <Button
                  variant="ghost"
                  onClick={() => requestSort("employeeName")}
                  className="flex items-center gap-1 font-medium"
                >
                  Employee
                  <ArrowUpDown className="h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => requestSort("year")}
                  className="flex items-center gap-1 font-medium"
                >
                  Year
                  <ArrowUpDown className="h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead className="text-center">
                <Button
                  variant="ghost"
                  onClick={() => requestSort("CL")}
                  className="flex items-center justify-center gap-1 font-medium"
                >
                  CL
                  <ArrowUpDown className="h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead className="text-center">
                <Button
                  variant="ghost"
                  onClick={() => requestSort("SL")}
                  className="flex items-center justify-center gap-1 font-medium"
                >
                  SL
                  <ArrowUpDown className="h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead className="text-center">
                <Button
                  variant="ghost"
                  onClick={() => requestSort("EL")}
                  className="flex items-center justify-center gap-1 font-medium"
                >
                  EL
                  <ArrowUpDown className="h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead className="text-center">
                <Button
                  variant="ghost"
                  onClick={() => requestSort("OD")}
                  className="flex items-center justify-center gap-1 font-medium"
                >
                  OD
                  <ArrowUpDown className="h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead className="text-center">
                <Button
                  variant="ghost"
                  onClick={() => requestSort("LWP")}
                  className="flex items-center justify-center gap-1 font-medium"
                >
                  LWP
                  <ArrowUpDown className="h-4 w-4" />
                </Button>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSortedRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  No leave balance data available
                </TableCell>
              </TableRow>
            ) : (
              filteredAndSortedRows.map((row) => (
                <TableRow key={`${row.employeeId}-${row.year}`}>
                  <TableCell className="font-medium">{row.employeeName}</TableCell>
                  <TableCell>{row.year}</TableCell>
                  <TableCell className="text-center">{row.CL}</TableCell>
                  <TableCell className="text-center">{row.SL}</TableCell>
                  <TableCell className="text-center">{row.EL}</TableCell>
                  <TableCell className="text-center">{row.OD}</TableCell>
                  <TableCell className="text-center">{row.LWP}</TableCell>
                </TableRow>
              ))
            )}
            {filteredAndSortedRows.length > 0 && (
              <TableRow className="bg-gray-50 font-semibold">
                <TableCell>Total</TableCell>
                <TableCell></TableCell>
                <TableCell className="text-center">{totalLeaveBalances.CL}</TableCell>
                <TableCell className="text-center">{totalLeaveBalances.SL}</TableCell>
                <TableCell className="text-center">{totalLeaveBalances.EL}</TableCell>
                <TableCell className="text-center">{totalLeaveBalances.OD}</TableCell>
                <TableCell className="text-center">{totalLeaveBalances.LWP}</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
