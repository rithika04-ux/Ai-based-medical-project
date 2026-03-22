"use client"

import { useState } from "react"
import { X, Users, TrendingUp, TrendingDown, Minus, Droplets, Heart } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { usePatients, type Patient } from "@/contexts/patient-context"
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Legend,
} from "recharts"

interface PatientComparisonProps {
  onClose: () => void
}

export function PatientComparison({ onClose }: PatientComparisonProps) {
  const { patients } = usePatients()
  const [patient1Id, setPatient1Id] = useState<string>("")
  const [patient2Id, setPatient2Id] = useState<string>("")

  const patient1 = patients.find((p) => p.id === patient1Id)
  const patient2 = patients.find((p) => p.id === patient2Id)

  const getComparisonData = () => {
    if (!patient1 || !patient2) return []

    return [
      {
        metric: "Diabetes Risk",
        patient1: patient1.diabetesRisk,
        patient2: patient2.diabetesRisk,
      },
      {
        metric: "Cardio Risk",
        patient1: patient1.cardioRisk,
        patient2: patient2.cardioRisk,
      },
      {
        metric: "Age Factor",
        patient1: Math.min((patient1.age / 80) * 100, 100),
        patient2: Math.min((patient2.age / 80) * 100, 100),
      },
      {
        metric: "BMI Risk",
        patient1: patient1.diabetesData ? Math.min((patient1.diabetesData.bmi / 40) * 100, 100) : 50,
        patient2: patient2.diabetesData ? Math.min((patient2.diabetesData.bmi / 40) * 100, 100) : 50,
      },
      {
        metric: "BP Risk",
        patient1: patient1.cardioData ? Math.min((patient1.cardioData.systolic / 180) * 100, 100) : 50,
        patient2: patient2.cardioData ? Math.min((patient2.cardioData.systolic / 180) * 100, 100) : 50,
      },
      {
        metric: "Glucose",
        patient1: patient1.diabetesData ? Math.min((patient1.diabetesData.glucose / 200) * 100, 100) : 50,
        patient2: patient2.diabetesData ? Math.min((patient2.diabetesData.glucose / 200) * 100, 100) : 50,
      },
    ]
  }

  const getDifference = (val1: number, val2: number) => {
    const diff = val1 - val2
    if (Math.abs(diff) < 5) return { icon: Minus, color: "text-muted-foreground", label: "Similar" }
    if (diff > 0) return { icon: TrendingUp, color: "text-destructive", label: `+${diff.toFixed(0)}%` }
    return { icon: TrendingDown, color: "text-chart-1", label: `${diff.toFixed(0)}%` }
  }

  const getRiskLevel = (risk: number) => {
    if (risk > 70) return { label: "High", variant: "destructive" as const }
    if (risk > 40) return { label: "Moderate", variant: "secondary" as const }
    return { label: "Low", variant: "outline" as const }
  }

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm">
      <div className="fixed inset-4 z-50 overflow-y-auto rounded-xl border border-border bg-card shadow-2xl md:inset-8 lg:inset-16">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card p-4 md:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">Patient Comparison</h2>
              <p className="text-sm text-muted-foreground">Compare risk profiles side by side</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="p-4 md:p-6 space-y-6">
          {/* Patient Selection */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Patient 1</CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={patient1Id} onValueChange={setPatient1Id}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select first patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients
                      .filter((p) => p.id !== patient2Id)
                      .map((patient) => (
                        <SelectItem key={patient.id} value={patient.id}>
                          {patient.name} ({patient.age}yrs)
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                {patient1 && (
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-medium text-sm">
                        {patient1.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{patient1.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {patient1.age} yrs, {patient1.gender}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Droplets className="h-4 w-4 text-chart-1" />
                        <span>Diabetes:</span>
                        <Badge variant={getRiskLevel(patient1.diabetesRisk).variant} className="ml-auto">
                          {patient1.diabetesRisk}%
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Heart className="h-4 w-4 text-chart-5" />
                        <span>Cardio:</span>
                        <Badge variant={getRiskLevel(patient1.cardioRisk).variant} className="ml-auto">
                          {patient1.cardioRisk}%
                        </Badge>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Patient 2</CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={patient2Id} onValueChange={setPatient2Id}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select second patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients
                      .filter((p) => p.id !== patient1Id)
                      .map((patient) => (
                        <SelectItem key={patient.id} value={patient.id}>
                          {patient.name} ({patient.age}yrs)
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                {patient2 && (
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-chart-2/10 text-chart-2 font-medium text-sm">
                        {patient2.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{patient2.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {patient2.age} yrs, {patient2.gender}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Droplets className="h-4 w-4 text-chart-1" />
                        <span>Diabetes:</span>
                        <Badge variant={getRiskLevel(patient2.diabetesRisk).variant} className="ml-auto">
                          {patient2.diabetesRisk}%
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Heart className="h-4 w-4 text-chart-5" />
                        <span>Cardio:</span>
                        <Badge variant={getRiskLevel(patient2.cardioRisk).variant} className="ml-auto">
                          {patient2.cardioRisk}%
                        </Badge>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Comparison Results */}
          {patient1 && patient2 && (
            <>
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Risk Profile Comparison</CardTitle>
                    <CardDescription>Radar chart showing normalized risk factors</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[350px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart data={getComparisonData()}>
                          <PolarGrid stroke="hsl(var(--border))" />
                          <PolarAngleAxis dataKey="metric" className="text-xs fill-muted-foreground" />
                          <PolarRadiusAxis angle={30} domain={[0, 100]} className="text-xs fill-muted-foreground" />
                          <Radar
                            name={patient1.name}
                            dataKey="patient1"
                            stroke="hsl(var(--primary))"
                            fill="hsl(var(--primary))"
                            fillOpacity={0.3}
                          />
                          <Radar
                            name={patient2.name}
                            dataKey="patient2"
                            stroke="hsl(var(--chart-2))"
                            fill="hsl(var(--chart-2))"
                            fillOpacity={0.3}
                          />
                          <Legend />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Side-by-Side Comparison</CardTitle>
                    <CardDescription>Detailed metric comparison</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Diabetes Risk */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2">
                          <Droplets className="h-4 w-4 text-chart-1" />
                          Diabetes Risk
                        </span>
                        {(() => {
                          const diff = getDifference(patient1.diabetesRisk, patient2.diabetesRisk)
                          const Icon = diff.icon
                          return (
                            <span className={`flex items-center gap-1 text-xs ${diff.color}`}>
                              <Icon className="h-3 w-3" />
                              {diff.label}
                            </span>
                          )
                        })()}
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-muted-foreground">{patient1.name}</span>
                            <span className="font-medium">{patient1.diabetesRisk}%</span>
                          </div>
                          <Progress value={patient1.diabetesRisk} className="h-2" />
                        </div>
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-muted-foreground">{patient2.name}</span>
                            <span className="font-medium">{patient2.diabetesRisk}%</span>
                          </div>
                          <Progress value={patient2.diabetesRisk} className="h-2" />
                        </div>
                      </div>
                    </div>

                    {/* Cardio Risk */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2">
                          <Heart className="h-4 w-4 text-chart-5" />
                          Cardiovascular Risk
                        </span>
                        {(() => {
                          const diff = getDifference(patient1.cardioRisk, patient2.cardioRisk)
                          const Icon = diff.icon
                          return (
                            <span className={`flex items-center gap-1 text-xs ${diff.color}`}>
                              <Icon className="h-3 w-3" />
                              {diff.label}
                            </span>
                          )
                        })()}
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-muted-foreground">{patient1.name}</span>
                            <span className="font-medium">{patient1.cardioRisk}%</span>
                          </div>
                          <Progress value={patient1.cardioRisk} className="h-2" />
                        </div>
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-muted-foreground">{patient2.name}</span>
                            <span className="font-medium">{patient2.cardioRisk}%</span>
                          </div>
                          <Progress value={patient2.cardioRisk} className="h-2" />
                        </div>
                      </div>
                    </div>

                    {/* Age */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>Age</span>
                        <span className="text-xs text-muted-foreground">
                          {Math.abs(patient1.age - patient2.age)} years difference
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex justify-between p-2 rounded bg-muted/50">
                          <span className="text-muted-foreground">{patient1.name}</span>
                          <span className="font-medium">{patient1.age} yrs</span>
                        </div>
                        <div className="flex justify-between p-2 rounded bg-muted/50">
                          <span className="text-muted-foreground">{patient2.name}</span>
                          <span className="font-medium">{patient2.age} yrs</span>
                        </div>
                      </div>
                    </div>

                    {/* Combined Risk Score */}
                    <div className="mt-6 p-4 rounded-xl bg-primary/5 border border-primary/20">
                      <h4 className="font-medium text-foreground mb-3">Overall Risk Assessment</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-foreground">
                            {Math.round((patient1.diabetesRisk + patient1.cardioRisk) / 2)}%
                          </p>
                          <p className="text-xs text-muted-foreground">{patient1.name}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-foreground">
                            {Math.round((patient2.diabetesRisk + patient2.cardioRisk) / 2)}%
                          </p>
                          <p className="text-xs text-muted-foreground">{patient2.name}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          )}

          {!patient1 || !patient2 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Users className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">Select Two Patients</h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  Choose two patients from the dropdowns above to compare their risk profiles and health metrics.
                </p>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  )
}
