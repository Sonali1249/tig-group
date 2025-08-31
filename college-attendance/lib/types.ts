export type Role = "EMPLOYEE" | "HOD" | "PRINCIPAL" | "HR"

export type Department = {
  id: string
  name: string
  hodId?: string
}

export type Employee = {
  id: string
  name: string
  email: string
  departmentId: string
  role: Role
}

export type SwipeRecord = {
  id: string
  employeeId: string
  date: string // ISO date YYYY-MM-DD
  firstIn?: string // ISO datetime
  lastOut?: string // ISO datetime
  status: "PRESENT" | "ABSENT" | "HALF_DAY" | "LEAVE"
  lateMinutes?: number
  earlyExitMinutes?: number
}

export type LeaveRecord = {
  id: string
  employeeId: string
  type: "CL" | "SL" | "EL" | "OD" | "LWP"
  startDate: string // ISO date
  endDate: string // ISO date
  days: number
  status: "APPROVED" | "PENDING" | "REJECTED"
}

export type LeaveBalance = {
  employeeId: string
  year: number
  CL: number
  SL: number
  EL: number
  OD: number
  LWP: number
}

export type AttendanceQuery = {
  from: string // YYYY-MM-DD
  to: string // YYYY-MM-DD
  viewerRole: Role
  viewerId: string
}
