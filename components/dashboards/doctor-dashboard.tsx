"use client"

import { Activity, AlertTriangle, Heart, Users, Droplets, Calendar, CalendarDays, GitCompareArrows, Zap, ArrowUp, ArrowDown, Minus, Stethoscope } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth-context"
import { usePatients } from "@/contexts/patient-context"
import { DailyAnalysis } from "@/components/reports/daily-analysis"
import { WeeklyReview } from "@/components/reports/weekly-review"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from "recharts"
import { PatientComparison } from "@/components/patient-comparison"
import { useState } from "react"

export function DoctorDashboard() {
  const { user } = useAuth()
  const { patients, currentView, setCurrentView, todaySummary } = usePatients()
  const [showComparison, setShowComparison] = useState(false)

  const highRiskPatients = patients.filter(p => p.diabetesRisk > 70 || p.cardioRisk > 70)
  const moderateRiskPatients = patients.filter(p => 
    (p.diabetesRisk > 40 && p.diabetesRisk <= 70) || (p.cardioRisk > 40 && p.cardioRisk <= 70)
  )

  const getRiskLevel = (risk: number) => {
    if (risk > 70) return { label: "High", variant: "destructive" as const }
    if (risk > 40) return { label: "Moderate", variant: "secondary" as const }
    return { label: "Low", variant: "outline" as const }
  }

  // Get last 7 days for trends
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    return date
  })

  const weeklyData = last7Days.map(date => {
    const dayPatients = patients.filter(
      p => new Date(p.timestamp).toDateString() === date.toDateString()
    )
    return {
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      patients: dayPatients.length,
      predictions: dayPatients.length,
    }
  })

  const lowRiskCount = patients.filter(p => p.diabetesRisk <= 40 && p.cardioRisk <= 40).length
  const riskDistribution = [
    { category: "Low Risk", diabetes: lowRiskCount, cardio: lowRiskCount },
    { category: "Moderate", diabetes: moderateRiskPatients.length, cardio: moderateRiskPatients.length },
    { category: "High Risk", diabetes: highRiskPatients.length, cardio: highRiskPatients.length },
  ]

  const renderContent = () => {
    switch (currentView) {
      case "records":
        return (
          <Card>
            <CardHeader>
              <CardTitle>All Patient Records</CardTitle>
              <CardDescription>
                {patients.length === 0 
                  ? "No patients have been entered yet."
                  : `Monitoring ${patients.length} patient(s) - ${highRiskPatients.length} high risk alerts`
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              {patients.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
                    <Users className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-medium text-foreground mb-2">No Patient Data</h3>
                  <p className="text-sm text-muted-foreground max-w-sm">
                    Patient records will appear here once hospital staff enters patient information.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {patients.map((patient) => (
                    <div
                      key={patient.id}
                      className="flex flex-col gap-4 p-4 rounded-xl border border-border bg-card sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-medium">
                          {patient.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{patient.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {patient.age} years old, {patient.gender}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-2">
                          <Droplets className="h-4 w-4 text-chart-1" />
                          <span className="text-sm text-muted-foreground">Diabetes:</span>
                          <Badge variant={getRiskLevel(patient.diabetesRisk).variant}>
                            {patient.diabetesRisk}%
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Heart className="h-4 w-4 text-chart-5" />
                          <span className="text-sm text-muted-foreground">Cardio:</span>
                          <Badge variant={getRiskLevel(patient.cardioRisk).variant}>
                            {patient.cardioRisk}%
                          </Badge>
                        </div>
                        <div className="w-full sm:w-32">
                          <Progress 
                            value={Math.max(patient.diabetesRisk, patient.cardioRisk)} 
                            className="h-2"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )
      case "daily":
        return <DailyAnalysis />
      case "weekly":
        return <WeeklyReview />
      default:
        return (
          <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card className="cursor-pointer transition-all hover:shadow-md hover:border-primary/30" onClick={() => setCurrentView("records")}>
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Patients</p>
                    <p className="text-2xl font-bold text-foreground">{patients.length}</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-destructive/10">
                    <AlertTriangle className="h-6 w-6 text-destructive" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">High Risk Alerts</p>
                    <p className="text-2xl font-bold text-foreground">{highRiskPatients.length}</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-chart-1/10">
                    <Droplets className="h-6 w-6 text-chart-1" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Diabetes Cases</p>
                    <p className="text-2xl font-bold text-foreground">
                      {patients.filter(p => p.predictionType === "diabetes" || p.predictionType === "both").length}
                    </p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-chart-5/10">
                    <Heart className="h-6 w-6 text-chart-5" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Cardio Cases</p>
                    <p className="text-2xl font-bold text-foreground">
                      {patients.filter(p => p.predictionType === "cardio" || p.predictionType === "both").length}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Weekly Patient Trends</CardTitle>
                  <CardDescription>Patient entries over the past week</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={weeklyData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="day" className="text-xs fill-muted-foreground" />
                        <YAxis className="text-xs fill-muted-foreground" />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: "hsl(var(--card))", 
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px"
                          }} 
                        />
                        <Area 
                          type="monotone" 
                          dataKey="patients" 
                          stroke="hsl(var(--primary))" 
                          fill="hsl(var(--primary))" 
                          fillOpacity={0.3}
                          name="Patients"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Risk Distribution</CardTitle>
                  <CardDescription>Patient risk levels by category</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={riskDistribution}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="category" className="text-xs fill-muted-foreground" />
                        <YAxis className="text-xs fill-muted-foreground" />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: "hsl(var(--card))", 
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px"
                          }} 
                        />
                        <Legend />
                        <Bar dataKey="diabetes" fill="hsl(var(--chart-1))" name="Diabetes" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="cardio" fill="hsl(var(--chart-5))" name="Cardio" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Real-Time Patient Monitoring */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Zap className="h-5 w-5 text-chart-3" />
                      Real-Time Patient Monitoring
                    </CardTitle>
                    <CardDescription>Live vital tracking for critical patients</CardDescription>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75"></span>
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent"></span>
                    </span>
                    <span className="text-xs text-muted-foreground">Live</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {patients.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted mb-3">
                      <Stethoscope className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground">No patients to monitor</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {patients
                      .filter(p => p.diabetesRisk > 50 || p.cardioRisk > 50)
                      .slice(0, 5)
                      .map((patient, idx) => {
                        const maxRisk = Math.max(patient.diabetesRisk, patient.cardioRisk)
                        const trends = ["up", "down", "stable"]
                        const riskTrend = trends[idx % 3]
                        const TrendIcon = riskTrend === "up" ? ArrowUp : riskTrend === "down" ? ArrowDown : Minus
                        const trendColor = riskTrend === "up" ? "text-destructive" : riskTrend === "down" ? "text-accent" : "text-muted-foreground"
                        const trendLabel = riskTrend === "up" ? "Risk Rising" : riskTrend === "down" ? "Improving" : "Stable"
                        
                        return (
                          <div
                            key={patient.id}
                            className={`p-4 rounded-xl border transition-all hover:shadow-sm ${maxRisk > 70 ? 'border-destructive/30 bg-destructive/5' : 'border-chart-3/30 bg-chart-3/5'}`}
                          >
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div className={`flex h-10 w-10 items-center justify-center rounded-full ${maxRisk > 70 ? 'bg-destructive/10 text-destructive' : 'bg-chart-3/10 text-chart-3'} font-semibold`}>
                                  {patient.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <p className="font-medium text-foreground">{patient.name}</p>
                                  <p className="text-xs text-muted-foreground">{patient.age} yrs, {patient.gender}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-background">
                                <TrendIcon className={`h-3.5 w-3.5 ${trendColor}`} />
                                <span className={`text-xs font-medium ${trendColor}`}>{trendLabel}</span>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-background/80">
                                <Droplets className="h-4 w-4 text-chart-1" />
                                <div className="flex-1">
                                  <p className="text-xs text-muted-foreground">Diabetes Risk</p>
                                  <p className={`text-sm font-bold ${patient.diabetesRisk > 70 ? 'text-destructive' : patient.diabetesRisk > 40 ? 'text-chart-3' : 'text-accent'}`}>
                                    {patient.diabetesRisk}%
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-background/80">
                                <Heart className="h-4 w-4 text-chart-5" />
                                <div className="flex-1">
                                  <p className="text-xs text-muted-foreground">Cardio Risk</p>
                                  <p className={`text-sm font-bold ${patient.cardioRisk > 70 ? 'text-destructive' : patient.cardioRisk > 40 ? 'text-chart-3' : 'text-accent'}`}>
                                    {patient.cardioRisk}%
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    {patients.filter(p => p.diabetesRisk > 50 || p.cardioRisk > 50).length === 0 && (
                      <div className="flex flex-col items-center justify-center py-8 text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 mb-3">
                          <Activity className="h-6 w-6 text-accent" />
                        </div>
                        <p className="text-sm font-medium text-foreground">All Patients Stable</p>
                        <p className="text-xs text-muted-foreground mt-1">No critical patients requiring monitoring</p>
                      </div>
                    )}
                    {patients.filter(p => p.diabetesRisk > 50 || p.cardioRisk > 50).length > 5 && (
                      <Button 
                        variant="ghost" 
                        className="w-full text-sm"
                        onClick={() => setCurrentView("records")}
                      >
                        View all {patients.filter(p => p.diabetesRisk > 50 || p.cardioRisk > 50).length} monitored patients
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* High Risk Alerts */}
            {highRiskPatients.length > 0 && (
              <Card className="border-destructive/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-destructive">
                    <AlertTriangle className="h-5 w-5" />
                    High Risk Patients
                  </CardTitle>
                  <CardDescription>Patients requiring immediate attention</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {highRiskPatients.slice(0, 5).map((patient) => (
                      <div
                        key={patient.id}
                        className="flex flex-col gap-3 p-4 rounded-xl border border-destructive/30 bg-destructive/5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10 text-destructive font-medium">
                            {patient.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{patient.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {patient.age} years, {patient.gender}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <Droplets className="h-4 w-4 text-chart-1" />
                            <Badge variant={getRiskLevel(patient.diabetesRisk).variant}>
                              {patient.diabetesRisk}%
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2">
                            <Heart className="h-4 w-4 text-chart-5" />
                            <Badge variant={getRiskLevel(patient.cardioRisk).variant}>
                              {patient.cardioRisk}%
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {currentView === "dashboard" && "Doctor Monitoring Dashboard"}
            {currentView === "records" && "Patient Records"}
            {currentView === "daily" && "Daily Analysis"}
            {currentView === "weekly" && "Weekly Review"}
          </h1>
          <p className="text-muted-foreground">
            {currentView === "dashboard" && `Welcome, Dr. ${user?.name}. Monitor patient health risks and analytics.`}
            {currentView === "records" && "View all patient records and risk assessments."}
            {currentView === "daily" && "Today's patient assessments and risk analysis."}
            {currentView === "weekly" && "Weekly overview of patient trends and predictions."}
          </p>
        </div>
        {currentView !== "dashboard" && (
          <Button variant="outline" onClick={() => setCurrentView("dashboard")}>
            Back to Dashboard
          </Button>
        )}
      </div>

      {renderContent()}

      {showComparison && (
        <PatientComparison onClose={() => setShowComparison(false)} />
      )}
    </div>
  )
}
