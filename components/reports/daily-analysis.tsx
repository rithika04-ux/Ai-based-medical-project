"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { usePatients } from "@/contexts/patient-context"
import { Activity, Droplets, Heart, Users, TrendingUp, TrendingDown, AlertTriangle } from "lucide-react"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"

export function DailyAnalysis() {
  const { patients } = usePatients()

  const today = new Date().toDateString()
  const todayPatients = patients.filter(
    (p) => new Date(p.timestamp).toDateString() === today
  )

  const diabetesCount = todayPatients.filter(
    (p) => p.predictionType === "diabetes" || p.predictionType === "both"
  ).length
  const cardioCount = todayPatients.filter(
    (p) => p.predictionType === "cardio" || p.predictionType === "both"
  ).length
  const combinedCount = todayPatients.filter(
    (p) => p.predictionType === "both"
  ).length

  const highRisk = todayPatients.filter(p => p.diabetesRisk > 70 || p.cardioRisk > 70)
  const moderateRisk = todayPatients.filter(
    p => (p.diabetesRisk > 40 && p.diabetesRisk <= 70) || (p.cardioRisk > 40 && p.cardioRisk <= 70)
  )
  const lowRisk = todayPatients.filter(
    p => p.diabetesRisk <= 40 && p.cardioRisk <= 40
  )

  const pieData = [
    { name: "High Risk", value: highRisk.length, color: "hsl(var(--destructive))" },
    { name: "Moderate Risk", value: moderateRisk.length, color: "hsl(var(--chart-3))" },
    { name: "Low Risk", value: lowRisk.length, color: "hsl(var(--accent))" },
  ].filter(d => d.value > 0)

  const avgDiabetesRisk = todayPatients.length > 0 
    ? Math.round(todayPatients.reduce((sum, p) => sum + p.diabetesRisk, 0) / todayPatients.length)
    : 0
  const avgCardioRisk = todayPatients.length > 0 
    ? Math.round(todayPatients.reduce((sum, p) => sum + p.cardioRisk, 0) / todayPatients.length)
    : 0

  const getRiskBadge = (risk: number) => {
    if (risk > 70) return <Badge variant="destructive">High</Badge>
    if (risk > 40) return <Badge variant="secondary">Moderate</Badge>
    return <Badge variant="outline">Low</Badge>
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Today&apos;s Patients</p>
              <p className="text-2xl font-bold text-foreground">{todayPatients.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-chart-1/10">
              <Droplets className="h-6 w-6 text-chart-1" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Diabetes Assessments</p>
              <p className="text-2xl font-bold text-foreground">{diabetesCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-chart-5/10">
              <Heart className="h-6 w-6 text-chart-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Cardio Assessments</p>
              <p className="text-2xl font-bold text-foreground">{cardioCount}</p>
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
              <p className="text-2xl font-bold text-foreground">{highRisk.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Risk Distribution</CardTitle>
            <CardDescription>Today&apos;s patient risk breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            {todayPatients.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted mb-3">
                  <Activity className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">No assessments today</p>
              </div>
            ) : (
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--card))", 
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                        color: "hsl(var(--foreground))"
                      }}
                      itemStyle={{
                        color: "hsl(var(--foreground))"
                      }}
                      formatter={(value: number, name: string) => [
                        `${value} patient${value !== 1 ? 's' : ''}`,
                        name
                      ]}
                    />
                    <Legend 
                      formatter={(value) => (
                        <span style={{ color: "hsl(var(--foreground))" }}>{value}</span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Average Risk Levels</CardTitle>
            <CardDescription>Mean risk scores from today&apos;s assessments</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Droplets className="h-4 w-4 text-chart-1" />
                  <span className="text-sm font-medium">Diabetes Risk</span>
                </div>
                <span className="text-sm font-bold">{avgDiabetesRisk}%</span>
              </div>
              <Progress value={avgDiabetesRisk} className="h-3" />
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-chart-5" />
                  <span className="text-sm font-medium">Cardiovascular Risk</span>
                </div>
                <span className="text-sm font-bold">{avgCardioRisk}%</span>
              </div>
              <Progress value={avgCardioRisk} className="h-3" />
            </div>
            <div className="pt-4 border-t border-border">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-accent">{lowRisk.length}</p>
                  <p className="text-xs text-muted-foreground">Low Risk</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-chart-3">{moderateRisk.length}</p>
                  <p className="text-xs text-muted-foreground">Moderate</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-destructive">{highRisk.length}</p>
                  <p className="text-xs text-muted-foreground">High Risk</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Today&apos;s Patient List</CardTitle>
          <CardDescription>
            {todayPatients.length === 0 
              ? "No patients assessed today"
              : `${todayPatients.length} patient(s) assessed today`
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {todayPatients.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
                <Users className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2">No Assessments Yet</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Patient assessments made today will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {todayPatients.map((patient) => (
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
                        {patient.age} years, {patient.gender} - {patient.predictionType === "both" ? "Combined" : patient.predictionType}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <Droplets className="h-4 w-4 text-chart-1" />
                      <span className="text-sm">{patient.diabetesRisk}%</span>
                      {getRiskBadge(patient.diabetesRisk)}
                    </div>
                    <div className="flex items-center gap-2">
                      <Heart className="h-4 w-4 text-chart-5" />
                      <span className="text-sm">{patient.cardioRisk}%</span>
                      {getRiskBadge(patient.cardioRisk)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
