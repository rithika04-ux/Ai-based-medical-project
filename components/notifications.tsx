"use client"

import { useState, useEffect, useCallback } from "react"
import { Bell, X, AlertTriangle, CheckCircle2, Info, Droplets, Heart, TrendingDown, Pill, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ScrollArea } from "@/components/ui/scroll-area"
import { usePatients, type Patient } from "@/contexts/patient-context"

interface Notification {
  id: string
  type: "critical" | "high-risk" | "improvement" | "info" | "medication"
  category: "diabetes" | "cardio" | "general"
  title: string
  message: string
  timestamp: Date
  read: boolean
  patientId?: string
  patientName?: string
  riskLevel?: number
}

export function Notifications() {
  const { patients } = usePatients()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [processedPatients, setProcessedPatients] = useState<Set<string>>(new Set())

  // Generate notifications based on patient data
  const generateNotifications = useCallback(() => {
    const newNotifications: Notification[] = []
    const newProcessed = new Set(processedPatients)

    patients.forEach(patient => {
      if (newProcessed.has(patient.id)) return

      // Critical Risk Alert (>85%)
      if (patient.diabetesRisk > 85) {
        newNotifications.push({
          id: `critical-diabetes-${patient.id}`,
          type: "critical",
          category: "diabetes",
          title: "Critical Diabetes Risk",
          message: `${patient.name} shows ${patient.diabetesRisk}% diabetes risk. Immediate intervention required.`,
          timestamp: new Date(patient.timestamp),
          read: false,
          patientId: patient.id,
          patientName: patient.name,
          riskLevel: patient.diabetesRisk,
        })
      } else if (patient.diabetesRisk > 70) {
        // High Risk Alert (>70%)
        newNotifications.push({
          id: `high-diabetes-${patient.id}`,
          type: "high-risk",
          category: "diabetes",
          title: "High Diabetes Risk",
          message: `${patient.name} has elevated diabetes risk at ${patient.diabetesRisk}%. Schedule follow-up.`,
          timestamp: new Date(patient.timestamp),
          read: false,
          patientId: patient.id,
          patientName: patient.name,
          riskLevel: patient.diabetesRisk,
        })
      }

      // Cardio alerts
      if (patient.cardioRisk > 85) {
        newNotifications.push({
          id: `critical-cardio-${patient.id}`,
          type: "critical",
          category: "cardio",
          title: "Critical Cardiovascular Risk",
          message: `${patient.name} shows ${patient.cardioRisk}% cardiovascular risk. Urgent cardiology referral needed.`,
          timestamp: new Date(patient.timestamp),
          read: false,
          patientId: patient.id,
          patientName: patient.name,
          riskLevel: patient.cardioRisk,
        })
      } else if (patient.cardioRisk > 70) {
        newNotifications.push({
          id: `high-cardio-${patient.id}`,
          type: "high-risk",
          category: "cardio",
          title: "High Cardiovascular Risk",
          message: `${patient.name} has elevated cardio risk at ${patient.cardioRisk}%. Consider ECG and lipid panel.`,
          timestamp: new Date(patient.timestamp),
          read: false,
          patientId: patient.id,
          patientName: patient.name,
          riskLevel: patient.cardioRisk,
        })
      }

      // Low risk / Improvement notifications
      if (patient.diabetesRisk <= 30 && patient.cardioRisk <= 30) {
        newNotifications.push({
          id: `healthy-${patient.id}`,
          type: "improvement",
          category: "general",
          title: "Healthy Assessment",
          message: `${patient.name} shows excellent health metrics. Continue current lifestyle recommendations.`,
          timestamp: new Date(patient.timestamp),
          read: false,
          patientId: patient.id,
          patientName: patient.name,
        })
      }

      // Medication reminders for high-risk patients
      if (patient.diabetesRisk > 60 || patient.cardioRisk > 60) {
        const medicationType = patient.diabetesRisk > patient.cardioRisk ? "diabetes" : "cardio"
        newNotifications.push({
          id: `medication-${patient.id}`,
          type: "medication",
          category: medicationType,
          title: "Medication Review Required",
          message: `Review ${patient.name}'s medication plan based on ${medicationType === "diabetes" ? "metabolic" : "cardiovascular"} assessment results.`,
          timestamp: new Date(patient.timestamp),
          read: false,
          patientId: patient.id,
          patientName: patient.name,
        })
      }

      newProcessed.add(patient.id)
    })

    // Daily summary
    const today = new Date().toDateString()
    const todayPatients = patients.filter(p => new Date(p.timestamp).toDateString() === today)
    const highRiskToday = todayPatients.filter(p => p.diabetesRisk > 70 || p.cardioRisk > 70)
    
    if (todayPatients.length > 0 && !processedPatients.has(`summary-${today}`)) {
      newNotifications.push({
        id: `summary-${today}`,
        type: "info",
        category: "general",
        title: "Daily Summary",
        message: `${todayPatients.length} assessments completed. ${highRiskToday.length} high-risk cases identified.`,
        timestamp: new Date(),
        read: false,
      })
      newProcessed.add(`summary-${today}`)
    }

    if (newNotifications.length > 0) {
      setNotifications(prev => [...newNotifications, ...prev].slice(0, 100))
      setProcessedPatients(newProcessed)
    }
  }, [patients, processedPatients])

  useEffect(() => {
    generateNotifications()
  }, [patients.length])

  const unreadCount = notifications.filter(n => !n.read).length
  const criticalCount = notifications.filter(n => n.type === "critical" && !n.read).length

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
  }

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }

  const clearNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  const getIcon = (type: string, category: string) => {
    if (type === "critical") return <AlertTriangle className="h-4 w-4 text-destructive" />
    if (type === "high-risk") {
      return category === "diabetes" 
        ? <Droplets className="h-4 w-4 text-chart-3" />
        : <Heart className="h-4 w-4 text-chart-5" />
    }
    if (type === "improvement") return <TrendingDown className="h-4 w-4 text-chart-1" />
    if (type === "medication") return <Pill className="h-4 w-4 text-primary" />
    return <Info className="h-4 w-4 text-primary" />
  }

  const getTypeStyles = (type: string) => {
    switch (type) {
      case "critical": return "border-l-4 border-l-destructive bg-destructive/5"
      case "high-risk": return "border-l-4 border-l-chart-3 bg-chart-3/5"
      case "improvement": return "border-l-4 border-l-chart-1 bg-chart-1/5"
      case "medication": return "border-l-4 border-l-primary bg-primary/5"
      default: return ""
    }
  }

  const formatTime = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (days > 0) return `${days}d ago`
    if (hours > 0) return `${hours}h ago`
    if (minutes > 0) return `${minutes}m ago`
    return "Just now"
  }

  const groupedNotifications = {
    critical: notifications.filter(n => n.type === "critical" && !n.read),
    other: notifications.filter(n => n.type !== "critical" || n.read),
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge 
              variant={criticalCount > 0 ? "destructive" : "default"}
              className="absolute -right-1 -top-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs animate-pulse"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-96 p-0">
        <div className="flex items-center justify-between border-b border-border p-3">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-foreground">Notifications</h3>
            {criticalCount > 0 && (
              <Badge variant="destructive" className="text-xs">
                {criticalCount} Critical
              </Badge>
            )}
          </div>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={markAllAsRead} className="text-xs">
              Mark all read
            </Button>
          )}
        </div>
        <ScrollArea className="h-[450px]">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted mb-3">
                <Bell className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground">No notifications</p>
              <p className="text-xs text-muted-foreground mt-1">Patient alerts will appear here</p>
            </div>
          ) : (
            <div className="p-2 space-y-1">
              {/* Critical alerts first */}
              {groupedNotifications.critical.length > 0 && (
                <div className="mb-2">
                  <p className="text-xs font-medium text-destructive px-2 py-1">URGENT ALERTS</p>
                  {groupedNotifications.critical.map((notification) => (
                    <NotificationItem 
                      key={notification.id}
                      notification={notification}
                      onRead={markAsRead}
                      onClear={clearNotification}
                      getIcon={getIcon}
                      getTypeStyles={getTypeStyles}
                      formatTime={formatTime}
                    />
                  ))}
                </div>
              )}
              
              {/* Other notifications */}
              {groupedNotifications.other.map((notification) => (
                <NotificationItem 
                  key={notification.id}
                  notification={notification}
                  onRead={markAsRead}
                  onClear={clearNotification}
                  getIcon={getIcon}
                  getTypeStyles={getTypeStyles}
                  formatTime={formatTime}
                />
              ))}
            </div>
          )}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function NotificationItem({
  notification,
  onRead,
  onClear,
  getIcon,
  getTypeStyles,
  formatTime,
}: {
  notification: Notification
  onRead: (id: string) => void
  onClear: (id: string) => void
  getIcon: (type: string, category: string) => React.ReactNode
  getTypeStyles: (type: string) => string
  formatTime: (date: Date) => string
}) {
  return (
    <div
      className={`flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-muted/50 cursor-pointer ${
        !notification.read ? getTypeStyles(notification.type) : 'opacity-60'
      }`}
      onClick={() => onRead(notification.id)}
    >
      <div className={`flex h-9 w-9 items-center justify-center rounded-full flex-shrink-0 ${
        notification.type === "critical" ? "bg-destructive/10" :
        notification.type === "high-risk" ? "bg-chart-3/10" :
        notification.type === "improvement" ? "bg-chart-1/10" :
        notification.type === "medication" ? "bg-primary/10" : "bg-muted"
      }`}>
        {getIcon(notification.type, notification.category)}
      </div>
      <div className="flex-1 space-y-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-foreground truncate">{notification.title}</p>
          {notification.riskLevel && notification.riskLevel > 85 && (
            <Badge variant="destructive" className="text-[10px] px-1.5 py-0">
              {notification.riskLevel}%
            </Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground line-clamp-2">{notification.message}</p>
        <div className="flex items-center gap-2">
          <p className="text-[10px] text-muted-foreground">{formatTime(notification.timestamp)}</p>
          {notification.category !== "general" && (
            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${
              notification.category === "diabetes" ? "border-chart-1/30 text-chart-1" : "border-chart-5/30 text-chart-5"
            }`}>
              {notification.category === "diabetes" ? "Diabetes" : "Cardio"}
            </Badge>
          )}
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 flex-shrink-0 opacity-0 group-hover:opacity-100"
        onClick={(e) => {
          e.stopPropagation()
          onClear(notification.id)
        }}
      >
        <X className="h-3 w-3" />
      </Button>
    </div>
  )
}
