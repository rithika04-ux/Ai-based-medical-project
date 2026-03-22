"use client"

import { useAuth } from "@/contexts/auth-context"
import { StaffDashboard } from "@/components/dashboards/staff-dashboard"
import { DoctorDashboard } from "@/components/dashboards/doctor-dashboard"

export default function DashboardPage() {
  const { user } = useAuth()

  if (!user) return null

  return user.role === "staff" ? <StaffDashboard /> : <DoctorDashboard />
}
