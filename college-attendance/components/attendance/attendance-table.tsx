"use client"

import { useState } from "react"
import type { SwipeRecord } from "@/lib/types"

type Row = SwipeRecord & { employeeName: string; email: string; department?: string }

export function AttendanceTable({ rows }: { rows: Row[] }) {
  const [sortField, setSortField] = useState<keyof Row>("date")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc")
  
  const handleSort = (field: keyof Row) => {
    if (field === sortField) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }
  
  const sortedRows = [...rows].sort((a, b) => {
    const aValue = a[sortField]
    const bValue = b[sortField]
    
    if (aValue === undefined) return sortDirection === "asc" ? 1 : -1
    if (bValue === undefined) return sortDirection === "asc" ? -1 : 1
    
    if (typeof aValue === "string" && typeof bValue === "string") {
      return sortDirection === "asc" 
        ? aValue.localeCompare(bValue) 
        : bValue.localeCompare(aValue)
    }
    
    if (typeof aValue === "number" && typeof bValue === "number") {
      return sortDirection === "asc" ? aValue - bValue : bValue - aValue
    }
    
    return 0
  })
  
  const SortHeader = ({ field, label }: { field: keyof Row; label: string }) => (
    <th 
      className="text-left px-3 py-2 cursor-pointer hover:bg-red-700" 
      onClick={() => handleSort(field)}
    >
      <div className="flex items-center gap-1">
        {label}
        {sortField === field && (
          <span className="ml-1">{sortDirection === "asc" ? "↑" : "↓"}</span>
        )}
      </div>
    </th>
  )

  return (
    <div className="overflow-auto rounded-md border">
      <table className="min-w-[800px] w-full bg-white">
        <thead className="bg-red-600 text-white">
          <tr>
            <SortHeader field="employeeName" label="Employee" />
            <SortHeader field="email" label="Email" />
            <SortHeader field="department" label="Department" />
            <SortHeader field="date" label="Date" />
            <SortHeader field="status" label="Status" />
            <SortHeader field="firstIn" label="First In" />
            <SortHeader field="lastOut" label="Last Out" />
            <SortHeader field="lateMinutes" label="Late (min)" />
            <SortHeader field="earlyExitMinutes" label="Early Exit (min)" />
          </tr>
        </thead>
        <tbody>
          {sortedRows.map((r) => (
            <tr key={r.id} className="border-b hover:bg-gray-50">
              <td className="px-3 py-2 font-medium">{r.employeeName}</td>
              <td className="px-3 py-2 text-gray-600">{r.email}</td>
              <td className="px-3 py-2 text-gray-600">{r.department || "-"}</td>
              <td className="px-3 py-2">{r.date}</td>
              <td className="px-3 py-2">
                <span
                  className={
                    `px-2 py-0.5 rounded-full text-xs font-medium ${
                      r.status === "PRESENT" 
                        ? "bg-green-100 text-green-800" 
                        : r.status === "ABSENT" 
                          ? "bg-red-100 text-red-800" 
                          : r.status === "LEAVE" 
                            ? "bg-amber-100 text-amber-800"
                            : "bg-gray-100 text-gray-800"
                    }`
                  }
                >
                  {r.status}
                </span>
              </td>
              <td className="px-3 py-2">{r.firstIn?.slice(11, 16) || "-"}</td>
              <td className="px-3 py-2">{r.lastOut?.slice(11, 16) || "-"}</td>
              <td className="px-3 py-2">
                {r.lateMinutes !== undefined && r.lateMinutes > 0 ? (
                  <span className="text-amber-600 font-medium">{r.lateMinutes}</span>
                ) : (
                  "-"
                )}
              </td>
              <td className="px-3 py-2">
                {r.earlyExitMinutes !== undefined && r.earlyExitMinutes > 0 ? (
                  <span className="text-amber-600 font-medium">{r.earlyExitMinutes}</span>
                ) : (
                  "-"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
