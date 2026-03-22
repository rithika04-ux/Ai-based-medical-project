"use client"

import { useState } from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { 
  LayoutDashboard, 
  UserPlus, 
  Users, 
  FileText, 
  Settings,
  Activity,
  Heart,
  Droplets,
  X,
  Menu,
  Stethoscope,
  Calendar,
  CalendarDays
} from "lucide-react"
import type { UserRole } from "@/contexts/auth-context"
import { usePatients, type ViewType } from "@/contexts/patient-context"

interface SidebarProps {
  userRole: UserRole
}

interface NavItem {
  id: ViewType
  label: string
  icon: React.ComponentType<{ className?: string }>
}

const staffNavItems: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "input", label: "New Assessment", icon: UserPlus },
  { id: "records", label: "Patient Records", icon: Users },
]

const doctorNavItems: NavItem[] = [
  { id: "dashboard", label: "Overview", icon: LayoutDashboard },
  { id: "records", label: "All Patients", icon: Users },
]

const reportItems: NavItem[] = [
  { id: "daily", label: "Daily Analysis", icon: Calendar },
  { id: "weekly", label: "Weekly Review", icon: CalendarDays },
]

export function Sidebar({ userRole }: SidebarProps) {
  const [open, setOpen] = useState(false)
  const { currentView, setCurrentView, todaySummary } = usePatients()
  const navItems = userRole === "staff" ? staffNavItems : doctorNavItems

  const handleNavClick = (viewId: ViewType) => {
    setCurrentView(viewId)
    setOpen(false)
  }

  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed left-4 top-4 z-50 lg:hidden"
        onClick={() => setOpen(true)}
      >
        <Menu className="h-5 w-5" />
        <span className="sr-only">Toggle menu</span>
      </Button>

      {/* Mobile overlay */}
      {open && (
        <div 
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <aside className={cn(
        "fixed left-0 top-0 z-40 h-screen w-64 border-r border-border bg-card transition-transform duration-300 ease-in-out lg:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary">
                <Activity className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-lg text-foreground">HealthAI</span>
            </Link>
            <Button variant="ghost" size="icon" onClick={() => setOpen(false)} className="lg:hidden">
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Role Badge */}
          <div className="px-4 py-3 border-b border-border">
            <div className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-lg",
              userRole === "staff" ? "bg-primary/10" : "bg-accent/10"
            )}>
              {userRole === "staff" ? (
                <Users className="h-4 w-4 text-primary" />
              ) : (
                <Stethoscope className="h-4 w-4 text-accent" />
              )}
              <span className={cn(
                "text-sm font-medium",
                userRole === "staff" ? "text-primary" : "text-accent"
              )}>
                {userRole === "staff" ? "Hospital Staff" : "Doctor"}
              </span>
            </div>
          </div>
          
          {/* Navigation */}
          <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Main Menu
            </p>
            <div className="mt-2 space-y-1">
              {navItems.map((item) => (
                <Button
                  key={item.id}
                  variant={currentView === item.id ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start gap-3",
                    currentView === item.id 
                      ? "bg-primary/10 text-primary hover:bg-primary/15" 
                      : "hover:bg-primary/10 hover:text-primary"
                  )}
                  onClick={() => handleNavClick(item.id)}
                >
                  <item.icon className="h-5 w-5" />
                  {item.label}
                </Button>
              ))}
            </div>
            
            <div className="pt-6">
              <p className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Reports
              </p>
              <div className="mt-2 space-y-1">
                {reportItems.map((item) => (
                  <Button 
                    key={item.id}
                    variant={currentView === item.id ? "secondary" : "ghost"}
                    className={cn(
                      "w-full justify-start gap-3",
                      currentView === item.id 
                        ? "bg-primary/10 text-primary hover:bg-primary/15" 
                        : "hover:bg-primary/10 hover:text-primary"
                    )}
                    onClick={() => handleNavClick(item.id)}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Button>
                ))}
              </div>
            </div>
          </nav>
          
          {/* Quick Stats - Today's Summary */}
          <div className="border-t border-border p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Today&apos;s Summary
            </p>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Droplets className="h-4 w-4 text-chart-1" />
                  <span className="text-sm text-muted-foreground">Diabetes</span>
                </div>
                <span className="text-sm font-semibold text-foreground">{todaySummary.diabetes}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-chart-5" />
                  <span className="text-sm text-muted-foreground">Cardio</span>
                </div>
                <span className="text-sm font-semibold text-foreground">{todaySummary.cardio}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-chart-2" />
                  <span className="text-sm text-muted-foreground">Combined</span>
                </div>
                <span className="text-sm font-semibold text-foreground">{todaySummary.combined}</span>
              </div>
            </div>
          </div>
          
          {/* Settings */}
          <div className="border-t border-border p-3">
            <Button variant="ghost" className="w-full justify-start gap-3 hover:bg-primary/10 hover:text-primary">
              <Settings className="h-5 w-5" />
              Settings
            </Button>
          </div>
        </div>
      </aside>
    </>
  )
}
