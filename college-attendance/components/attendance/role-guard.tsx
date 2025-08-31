"use client"

import { useMemo, useEffect } from "react"
import type { Role } from "@/lib/types"
import { getEmployees, getDepartments } from "@/lib/data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

type Props = {
  value: { role: Role; userId: string }
  onChange: (next: { role: Role; userId: string }) => void
}

export function RoleGuard({ value, onChange }: Props) {
  const emps = useMemo(() => getEmployees(), [])
  const departments = useMemo(() => getDepartments(), [])
  const roles: Role[] = ["EMPLOYEE", "HOD", "PRINCIPAL", "HR"]
  
  // Filter employees based on selected role
  const filteredEmployees = useMemo(() => {
    if (value.role === "EMPLOYEE") {
      return emps.filter(e => e.role === "EMPLOYEE")
    } else if (value.role === "HOD") {
      return emps.filter(e => e.role === "HOD")
    } else {
      return emps.filter(e => e.role === "PRINCIPAL" || e.role === "HR")
    }
  }, [emps, value.role])
  
  // Update user if current selection is invalid for the role
  useEffect(() => {
    const currentUser = emps.find(e => e.id === value.userId)
    if (!currentUser || 
        (value.role === "EMPLOYEE" && currentUser.role !== "EMPLOYEE") ||
        (value.role === "HOD" && currentUser.role !== "HOD") ||
        (value.role === "PRINCIPAL" && currentUser.role !== "PRINCIPAL") ||
        (value.role === "HR" && currentUser.role !== "HR")) {
      // Select first valid user for this role
      const firstValidUser = filteredEmployees[0]
      if (firstValidUser) {
        onChange({ ...value, userId: firstValidUser.id })
      }
    }
  }, [value.role, value.userId, filteredEmployees, emps, onChange, value])
  
  // Get department name for the current user
  const currentUserDept = useMemo(() => {
    const user = emps.find(e => e.id === value.userId)
    if (!user) return ""
    const dept = departments.find(d => d.id === user.departmentId)
    return dept?.name || ""
  }, [emps, departments, value.userId])
  
  // Get access scope description based on role
  const accessScope = useMemo(() => {
    switch(value.role) {
      case "EMPLOYEE":
        return "Can view own records only"
      case "HOD":
        return `Can view all records in ${currentUserDept} department`
      case "PRINCIPAL":
      case "HR":
        return "Can view all records in the college"
      default:
        return ""
    }
  }, [value.role, currentUserDept])

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">User Access Control</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 p-1">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">Role</label>
              <select
                className="border rounded-md px-2 py-1.5"
                value={value.role}
                onChange={(e) => onChange({ ...value, role: e.target.value as Role })}
                aria-label="Role"
              >
                {roles.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">User</label>
              <select
                className="border rounded-md px-2 py-1.5"
                value={value.userId}
                onChange={(e) => onChange({ ...value, userId: e.target.value })}
                aria-label="User"
              >
                {filteredEmployees.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="flex flex-col gap-1 justify-center">
              <div className="text-sm font-medium">Access Scope</div>
              <Badge variant="outline" className="justify-start bg-gray-50 text-xs py-1.5">
                {accessScope}
              </Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
