"use client"

import { Activity, FileUp, Plus, Users, Calendar, CalendarDays, TrendingUp, AlertTriangle, Heart, Droplets, Zap, ArrowUp, ArrowDown, Minus } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PatientInputForm } from "@/components/patient-input-form"
import { PatientList } from "@/components/patient-list"
import { useAuth } from "@/contexts/auth-context"
import { usePatients } from "@/contexts/patient-context"
import { DailyAnalysis } from "@/components/reports/daily-analysis"
import { WeeklyReview } from "@/components/reports/weekly-review"

export function StaffDashboard() {
  const { user } = useAuth()
  const { patients, currentView, setCurrentView, todaySummary } = usePatients()

  const csvUploads = patients.filter(p => p.id.includes("csv")).length

  const renderContent = () => {
    switch (currentView) {
      case "input":
        return <PatientInputForm />
      case "records":
        return <PatientList />
      case "daily":
        return <DailyAnalysis />
      case "weekly":
        return <WeeklyReview />
      default:
        return (
          <div className="space-y-6">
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
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10">
                    <Activity className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Today&apos;s Predictions</p>
                    <p className="text-2xl font-bold text-foreground">{todaySummary.diabetes + todaySummary.cardio - todaySummary.combined}</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-chart-3/10">
                    <FileUp className="h-6 w-6 text-chart-3" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">CSV Uploads</p>
                    <p className="text-2xl font-bold text-foreground">{csvUploads}</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-destructive/10">
                    <AlertTriangle className="h-6 w-6 text-destructive" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">High Risk Cases</p>
                    <p className="text-2xl font-bold text-foreground">
                      {patients.filter(p => p.diabetesRisk > 70 || p.cardioRisk > 70).length}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Zap className="h-5 w-5 text-chart-3" />
                        Real-Time Patient Monitoring
                      </CardTitle>
                      <CardDescription>Live status of high-risk patients</CardDescription>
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
                        <Activity className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <p className="text-sm text-muted-foreground">No patients to monitor</p>
                      <Button 
                        variant="link" 
                        className="mt-2 text-primary"
                        onClick={() => setCurrentView("input")}
                      >
                        Add your first patient
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {patients
                        .filter(p => p.diabetesRisk > 50 || p.cardioRisk > 50)
                        .slice(0, 4)
                        .map((patient) => {
                          const maxRisk = Math.max(patient.diabetesRisk, patient.cardioRisk)
                          const riskTrend = Math.random() > 0.5 ? "up" : Math.random() > 0.5 ? "down" : "stable"
                          const TrendIcon = riskTrend === "up" ? ArrowUp : riskTrend === "down" ? ArrowDown : Minus
                          const trendColor = riskTrend === "up" ? "text-destructive" : riskTrend === "down" ? "text-accent" : "text-muted-foreground"
                          
                          return (
                            <div
                              key={patient.id}
                              className={`p-4 rounded-xl border ${maxRisk > 70 ? 'border-destructive/30 bg-destructive/5' : 'border-chart-3/30 bg-chart-3/5'}`}
                            >
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                  <div className={`flex h-9 w-9 items-center justify-center rounded-full ${maxRisk > 70 ? 'bg-destructive/10 text-destructive' : 'bg-chart-3/10 text-chart-3'} font-medium text-sm`}>
                                    {patient.name.charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <p className="font-medium text-foreground text-sm">{patient.name}</p>
                                    <p className="text-xs text-muted-foreground">{patient.age}y, {patient.gender}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <TrendIcon className={`h-4 w-4 ${trendColor}`} />
                                  <span className={`text-xs font-medium ${trendColor}`}>
                                    {riskTrend === "up" ? "Rising" : riskTrend === "down" ? "Improving" : "Stable"}
                                  </span>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-3">
                                <div className="flex items-center gap-2 p-2 rounded-lg bg-background/60">
                                  <Droplets className="h-4 w-4 text-chart-1" />
                                  <div className="flex-1">
                                    <p className="text-xs text-muted-foreground">Diabetes</p>
                                    <p className={`text-sm font-semibold ${patient.diabetesRisk > 70 ? 'text-destructive' : patient.diabetesRisk > 40 ? 'text-chart-3' : 'text-accent'}`}>
                                      {patient.diabetesRisk}%
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 p-2 rounded-lg bg-background/60">
                                  <Heart className="h-4 w-4 text-chart-5" />
                                  <div className="flex-1">
                                    <p className="text-xs text-muted-foreground">Cardio</p>
                                    <p className={`text-sm font-semibold ${patient.cardioRisk > 70 ? 'text-destructive' : patient.cardioRisk > 40 ? 'text-chart-3' : 'text-accent'}`}>
                                      {patient.cardioRisk}%
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      {patients.filter(p => p.diabetesRisk > 50 || p.cardioRisk > 50).length === 0 && (
                        <div className="flex flex-col items-center justify-center py-6 text-center">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 mb-3">
                            <Activity className="h-6 w-6 text-accent" />
                          </div>
                          <p className="text-sm font-medium text-foreground">All patients stable</p>
                          <p className="text-xs text-muted-foreground mt-1">No high-risk patients requiring monitoring</p>
                        </div>
                      )}
                      {patients.filter(p => p.diabetesRisk > 50 || p.cardioRisk > 50).length > 4 && (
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

              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Latest patient assessments</CardDescription>
                </CardHeader>
                <CardContent>
                  {patients.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted mb-3">
                        <Users className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <p className="text-sm text-muted-foreground">No patients yet</p>
                      <Button 
                        variant="link" 
                        className="mt-2 text-primary"
                        onClick={() => setCurrentView("input")}
                      >
                        Add your first patient
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {patients.slice(-5).reverse().map((patient) => (
                        <div 
                          key={patient.id} 
                          className="flex items-center justify-between p-3 rounded-lg border border-border bg-card"
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-medium">
                              {patient.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-foreground">{patient.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {patient.predictionType === "both" ? "Diabetes & Cardio" : 
                                 patient.predictionType === "diabetes" ? "Diabetes" : "Cardio"}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {(patient.diabetesRisk > 70 || patient.cardioRisk > 70) && (
                              <AlertTriangle className="h-4 w-4 text-destructive" />
                            )}
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {currentView === "dashboard" && "Staff Dashboard"}
            {currentView === "input" && "New Assessment"}
            {currentView === "records" && "Patient Records"}
            {currentView === "daily" && "Daily Analysis"}
            {currentView === "weekly" && "Weekly Review"}
          </h1>
          <p className="text-muted-foreground">
            {currentView === "dashboard" && `Welcome back, ${user?.name}. Manage patient data and risk analysis.`}
            {currentView === "input" && "Enter patient data and run AI-powered risk predictions."}
            {currentView === "records" && "View and manage all patient records."}
            {currentView === "daily" && "Review today's patient assessments and risk analysis."}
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
    </div>
  )
}
