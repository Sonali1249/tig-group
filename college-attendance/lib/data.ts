import type { AttendanceQuery, Department, Employee, LeaveBalance, LeaveRecord, SwipeRecord } from "./types"

let departments: Department[] = [
  { id: "d1", name: "Computer Science", hodId: "e2" },
  { id: "d2", name: "Mathematics", hodId: "e4" },
]

let employees: Employee[] = [
  { id: "e1", name: "Anita Sharma", email: "anita@college.edu", departmentId: "d1", role: "EMPLOYEE" },
  { id: "e2", name: "Ravi Kumar", email: "ravi@college.edu", departmentId: "d1", role: "HOD" },
  { id: "e3", name: "Meera Nair", email: "meera@college.edu", departmentId: "d2", role: "EMPLOYEE" },
  { id: "e4", name: "Arun Patel", email: "arun@college.edu", departmentId: "d2", role: "HOD" },
  { id: "e5", name: "Principal Rao", email: "principal@college.edu", departmentId: "d1", role: "PRINCIPAL" },
  { id: "e6", name: "HR Team", email: "hr@college.edu", departmentId: "d1", role: "HR" },
]

// sample swipe data for past week
const today = new Date()
function isoDate(d: Date) {
  return d.toISOString().slice(0, 10)
}
function addDays(base: Date, delta: number) {
  const d = new Date(base)
  d.setDate(d.getDate() + delta)
  return d
}

const swipes: SwipeRecord[] = []
for (let i = 0; i < 14; i++) {
  const dt = isoDate(addDays(today, -i))
  for (const emp of employees) {
    const isWeekend = new Date(dt).getDay() === 0 || new Date(dt).getDay() === 6
    if (isWeekend) continue
    const present = Math.random() > 0.08
    swipes.push({
      id: `s-${emp.id}-${dt}`,
      employeeId: emp.id,
      date: dt,
      status: present ? "PRESENT" : "ABSENT",
      firstIn: present ? `${dt}T09:1${Math.floor(Math.random() * 5)}:00.000Z` : undefined,
      lastOut: present ? `${dt}T17:2${Math.floor(Math.random() * 5)}:00.000Z` : undefined,
      lateMinutes: present ? Math.floor(Math.random() * 20) : undefined,
      earlyExitMinutes: present ? (Math.random() > 0.8 ? Math.floor(Math.random() * 30) : 0) : undefined,
    })
  }
}

let leaveBalances: LeaveBalance[] = employees.map((e) => ({
  employeeId: e.id,
  year: new Date().getFullYear(),
  CL: 8,
  SL: 8,
  EL: 12,
  OD: 5,
  LWP: 0,
}))

const leaves: LeaveRecord[] = [
  {
    id: "l1",
    employeeId: "e1",
    type: "CL",
    startDate: isoDate(addDays(today, -3)),
    endDate: isoDate(addDays(today, -3)),
    days: 1,
    status: "APPROVED",
  },
]

export function getEmployees() {
  return employees
}
export function getDepartments() {
  return departments
}
export function getLeaveBalances() {
  return leaveBalances
}
export function getLeaves() {
  return leaves
}
export function getSwipes() {
  return swipes
}

export function setMapping(newDepartments: Department[], newEmployees: Employee[]) {
  departments = newDepartments
  employees = newEmployees
}

export function upsertLeaveBalances(balances: LeaveBalance[]) {
  leaveBalances = balances
}

export function filterByRoleAndDate(query: AttendanceQuery) {
  const { from, to, viewerRole, viewerId } = query
  const fromTime = new Date(from).getTime()
  const toTime = new Date(to).getTime()

  const viewer = employees.find((e) => e.id === viewerId)
  const scopeIds = (() => {
    if (!viewer) return []
    if (viewerRole === "PRINCIPAL" || viewerRole === "HR") {
      return employees.map((e) => e.id)
    }
    if (viewerRole === "HOD") {
      return employees.filter((e) => e.departmentId === viewer.departmentId).map((e) => e.id)
    }
    return [viewerId] // Employee
  })()

  const filteredSwipes = swipes.filter((s) => {
    const t = new Date(s.date).getTime()
    return t >= fromTime && t <= toTime && scopeIds.includes(s.employeeId)
  })

  // Get relevant departments
  const relevantEmployees = employees.filter((e) => scopeIds.includes(e.id))
  const departmentIds = new Set(relevantEmployees.map((e) => e.departmentId))
  const relevantDepartments = departments.filter((d) => departmentIds.has(d.id))

  const empMap = new Map(employees.map((e) => [e.id, e]))
  return { 
    swipes: filteredSwipes, 
    employees: relevantEmployees, 
    departments: relevantDepartments,
    empMap 
  }
}

export function computeAttendanceSummary(records: SwipeRecord[]) {
  const total = records.length
  const present = records.filter((r) => r.status === "PRESENT").length
  const absent = records.filter((r) => r.status === "ABSENT").length
  const half = records.filter((r) => r.status === "HALF_DAY").length
  const leave = records.filter((r) => r.status === "LEAVE").length
  return { total, present, absent, half, leave }
}
