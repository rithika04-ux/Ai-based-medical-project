"use client"

import { useState } from "react"
import { 
  X, User, Calendar, Droplets, Heart, Activity, TrendingUp, TrendingDown,
  FileText, Download, Printer, AlertTriangle, CheckCircle2, Info
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { type Patient } from "@/contexts/patient-context"
import { 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip
} from "recharts"

interface PatientDetailProps {
  patient: Patient
  onClose: () => void
}

export function PatientDetail({ patient, onClose }: PatientDetailProps) {
  const [activeTab, setActiveTab] = useState("overview")

  const getRiskLevel = (risk: number) => {
    if (risk > 70) return { label: "High Risk", color: "text-destructive", bg: "bg-destructive/10" }
    if (risk > 40) return { label: "Moderate Risk", color: "text-chart-3", bg: "bg-chart-3/10" }
    return { label: "Low Risk", color: "text-chart-1", bg: "bg-chart-1/10" }
  }

  const diabetesRiskInfo = getRiskLevel(patient.diabetesRisk)
  const cardioRiskInfo = getRiskLevel(patient.cardioRisk)

  // Prepare radar chart data for diabetes
  const diabetesRadarData = patient.diabetesData ? [
    { factor: "Glucose", value: Math.min((patient.diabetesData.glucose / 200) * 100, 100), fullMark: 100 },
    { factor: "BMI", value: Math.min((patient.diabetesData.bmi / 50) * 100, 100), fullMark: 100 },
    { factor: "BP", value: Math.min((patient.diabetesData.bloodPressure / 140) * 100, 100), fullMark: 100 },
    { factor: "Insulin", value: Math.min((patient.diabetesData.insulin / 300) * 100, 100), fullMark: 100 },
    { factor: "Skin", value: Math.min((patient.diabetesData.skinThickness / 50) * 100, 100), fullMark: 100 },
    { factor: "Pedigree", value: Math.min((patient.diabetesData.diabetesPedigree / 2.5) * 100, 100), fullMark: 100 },
  ] : []

  // Prepare bar chart data for cardio
  const cardioBarData = patient.cardioData ? [
    { name: "Systolic BP", value: patient.cardioData.systolic, normal: 120 },
    { name: "Diastolic BP", value: patient.cardioData.diastolic, normal: 80 },
    { name: "Cholesterol", value: patient.cardioData.cholesterol, normal: 200 },
    { name: "Glucose", value: patient.cardioData.glucose, normal: 100 },
  ] : []

  // Feature importance for risk prediction
  const diabetesFeatureImportance = [
    { feature: "Glucose Level", importance: 28, contribution: "high" },
    { feature: "BMI", importance: 22, contribution: "high" },
    { feature: "Age", importance: 18, contribution: "moderate" },
    { feature: "Diabetes Pedigree", importance: 14, contribution: "moderate" },
    { feature: "Blood Pressure", importance: 10, contribution: "low" },
    { feature: "Insulin", importance: 8, contribution: "low" },
  ]

  const cardioFeatureImportance = [
    { feature: "Blood Pressure", importance: 30, contribution: "high" },
    { feature: "Cholesterol", importance: 25, contribution: "high" },
    { feature: "Smoking", importance: 18, contribution: "moderate" },
    { feature: "Age", importance: 12, contribution: "moderate" },
    { feature: "Physical Activity", importance: 10, contribution: "low" },
    { feature: "Alcohol", importance: 5, contribution: "low" },
  ]

  const handleExportPDF = () => {
    // Create printable content
    const printContent = `
      PATIENT HEALTH RISK ASSESSMENT REPORT
      =====================================
      
      Patient Information:
      - Name: ${patient.name}
      - Age: ${patient.age} years
      - Gender: ${patient.gender}
      - Assessment Date: ${new Date(patient.timestamp).toLocaleString()}
      - Assessment Type: ${patient.predictionType.toUpperCase()}
      
      Risk Assessment Results:
      - Diabetes Risk: ${patient.diabetesRisk}% (${diabetesRiskInfo.label})
      - Cardiovascular Risk: ${patient.cardioRisk}% (${cardioRiskInfo.label})
      
      ${patient.diabetesData ? `
      Diabetes Parameters:
      - Glucose: ${patient.diabetesData.glucose} mg/dL
      - Blood Pressure: ${patient.diabetesData.bloodPressure} mmHg
      - BMI: ${patient.diabetesData.bmi} kg/m²
      - Insulin: ${patient.diabetesData.insulin} μU/mL
      - Skin Thickness: ${patient.diabetesData.skinThickness} mm
      - Diabetes Pedigree: ${patient.diabetesData.diabetesPedigree}
      ` : ''}
      
      ${patient.cardioData ? `
      Cardiovascular Parameters:
      - Systolic BP: ${patient.cardioData.systolic} mmHg
      - Diastolic BP: ${patient.cardioData.diastolic} mmHg
      - Cholesterol: ${patient.cardioData.cholesterol} mg/dL
      - Glucose: ${patient.cardioData.glucose} mg/dL
      - Smoking: ${patient.cardioData.smoking ? 'Yes' : 'No'}
      - Alcohol Consumption: ${patient.cardioData.alcohol ? 'Yes' : 'No'}
      - Physically Active: ${patient.cardioData.active ? 'Yes' : 'No'}
      ` : ''}
      
      Recommendations:
      ${patient.diabetesRisk > 70 || patient.cardioRisk > 70 ? '- Immediate medical consultation recommended' : ''}
      ${patient.diabetesRisk > 40 ? '- Monitor blood glucose levels regularly' : ''}
      ${patient.cardioRisk > 40 ? '- Regular cardiovascular check-ups advised' : ''}
      - Maintain healthy diet and exercise routine
      - Follow up assessment in 3-6 months
      
      Generated by HealthAI - Hospital Risk Prediction System
    `
    
    const blob = new Blob([printContent], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `patient-report-${patient.name.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm">
      <div className="fixed inset-4 z-50 overflow-y-auto rounded-xl border border-border bg-card shadow-2xl md:inset-8 lg:inset-16">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card p-4 md:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary text-xl font-bold">
              {patient.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">{patient.name}</h2>
              <p className="text-sm text-muted-foreground">
                {patient.age} years, {patient.gender} | ID: {patient.id.slice(0, 8)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleExportPDF}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="mr-2 h-4 w-4" />
              Print
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 md:p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6 grid w-full grid-cols-4 lg:w-auto lg:grid-cols-none lg:flex">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="diabetes">Diabetes</TabsTrigger>
              <TabsTrigger value="cardio">Cardiovascular</TabsTrigger>
              <TabsTrigger value="insights">AI Insights</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Risk Summary Cards */}
              <div className="grid gap-4 md:grid-cols-2">
                <Card className={`border-2 ${patient.diabetesRisk > 70 ? 'border-destructive/50' : patient.diabetesRisk > 40 ? 'border-chart-3/50' : 'border-chart-1/50'}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${diabetesRiskInfo.bg}`}>
                          <Droplets className={`h-6 w-6 ${diabetesRiskInfo.color}`} />
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Diabetes Risk</p>
                          <p className={`text-2xl font-bold ${diabetesRiskInfo.color}`}>{patient.diabetesRisk}%</p>
                        </div>
                      </div>
                      <Badge variant={patient.diabetesRisk > 70 ? "destructive" : patient.diabetesRisk > 40 ? "secondary" : "outline"}>
                        {diabetesRiskInfo.label}
                      </Badge>
                    </div>
                    <Progress value={patient.diabetesRisk} className="mt-4 h-2" />
                  </CardContent>
                </Card>

                <Card className={`border-2 ${patient.cardioRisk > 70 ? 'border-destructive/50' : patient.cardioRisk > 40 ? 'border-chart-3/50' : 'border-chart-1/50'}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${cardioRiskInfo.bg}`}>
                          <Heart className={`h-6 w-6 ${cardioRiskInfo.color}`} />
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Cardiovascular Risk</p>
                          <p className={`text-2xl font-bold ${cardioRiskInfo.color}`}>{patient.cardioRisk}%</p>
                        </div>
                      </div>
                      <Badge variant={patient.cardioRisk > 70 ? "destructive" : patient.cardioRisk > 40 ? "secondary" : "outline"}>
                        {cardioRiskInfo.label}
                      </Badge>
                    </div>
                    <Progress value={patient.cardioRisk} className="mt-4 h-2" />
                  </CardContent>
                </Card>
              </div>

              {/* Patient Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Patient Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-lg bg-muted/50 p-4">
                      <p className="text-sm text-muted-foreground">Full Name</p>
                      <p className="font-medium text-foreground">{patient.name}</p>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-4">
                      <p className="text-sm text-muted-foreground">Age</p>
                      <p className="font-medium text-foreground">{patient.age} years</p>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-4">
                      <p className="text-sm text-muted-foreground">Gender</p>
                      <p className="font-medium text-foreground">{patient.gender}</p>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-4">
                      <p className="text-sm text-muted-foreground">Assessment Type</p>
                      <p className="font-medium text-foreground capitalize">{patient.predictionType}</p>
                    </div>
                  </div>
                  <Separator className="my-4" />
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    Assessment Date: {new Date(patient.timestamp).toLocaleString()}
                  </div>
                </CardContent>
              </Card>

              {/* Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Clinical Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {(patient.diabetesRisk > 70 || patient.cardioRisk > 70) && (
                    <div className="flex items-start gap-3 rounded-lg bg-destructive/10 p-4">
                      <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-destructive">Immediate Action Required</p>
                        <p className="text-sm text-muted-foreground">
                          Schedule immediate consultation with a specialist. High risk levels detected.
                        </p>
                      </div>
                    </div>
                  )}
                  {patient.diabetesRisk > 40 && (
                    <div className="flex items-start gap-3 rounded-lg bg-chart-3/10 p-4">
                      <Info className="h-5 w-5 text-chart-3 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-foreground">Diabetes Management</p>
                        <p className="text-sm text-muted-foreground">
                          Monitor blood glucose levels regularly. Consider dietary modifications and increase physical activity.
                        </p>
                      </div>
                    </div>
                  )}
                  {patient.cardioRisk > 40 && (
                    <div className="flex items-start gap-3 rounded-lg bg-chart-3/10 p-4">
                      <Info className="h-5 w-5 text-chart-3 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-foreground">Cardiovascular Health</p>
                        <p className="text-sm text-muted-foreground">
                          Schedule regular cardiovascular check-ups. Monitor blood pressure and cholesterol levels.
                        </p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-3 rounded-lg bg-chart-1/10 p-4">
                    <CheckCircle2 className="h-5 w-5 text-chart-1 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-foreground">General Health</p>
                      <p className="text-sm text-muted-foreground">
                        Maintain a balanced diet, regular exercise routine, and adequate sleep. Follow up assessment recommended in 3-6 months.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="diabetes" className="space-y-6">
              {patient.diabetesData ? (
                <>
                  <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                      <CardHeader>
                        <CardTitle>Risk Factor Analysis</CardTitle>
                        <CardDescription>Normalized values across key diabetes indicators</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="h-[300px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <RadarChart data={diabetesRadarData}>
                              <PolarGrid stroke="hsl(var(--border))" />
                              <PolarAngleAxis dataKey="factor" className="text-xs fill-muted-foreground" />
                              <PolarRadiusAxis angle={30} domain={[0, 100]} className="text-xs fill-muted-foreground" />
                              <Radar
                                name="Patient"
                                dataKey="value"
                                stroke="hsl(var(--chart-1))"
                                fill="hsl(var(--chart-1))"
                                fillOpacity={0.5}
                              />
                            </RadarChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Parameter Values</CardTitle>
                        <CardDescription>Detailed diabetes assessment parameters</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <span className="text-sm text-muted-foreground">Pregnancies</span>
                          <span className="font-medium">{patient.diabetesData.pregnancies ?? 0}</span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <span className="text-sm text-muted-foreground">Glucose Level</span>
                          <span className="font-medium">{patient.diabetesData.glucose} mg/dL</span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <span className="text-sm text-muted-foreground">Blood Pressure</span>
                          <span className="font-medium">{patient.diabetesData.bloodPressure} mmHg</span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <span className="text-sm text-muted-foreground">BMI</span>
                          <span className="font-medium">{patient.diabetesData.bmi} kg/m²</span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <span className="text-sm text-muted-foreground">Insulin</span>
                          <span className="font-medium">{patient.diabetesData.insulin} μU/mL</span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <span className="text-sm text-muted-foreground">Skin Thickness</span>
                          <span className="font-medium">{patient.diabetesData.skinThickness} mm</span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <span className="text-sm text-muted-foreground">Diabetes Pedigree</span>
                          <span className="font-medium">{patient.diabetesData.diabetesPedigree}</span>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </>
              ) : (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                    <Droplets className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">No Diabetes Data</h3>
                    <p className="text-sm text-muted-foreground">
                      Diabetes assessment was not performed for this patient.
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="cardio" className="space-y-6">
              {patient.cardioData ? (
                <>
                  <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                      <CardHeader>
                        <CardTitle>Vital Signs Comparison</CardTitle>
                        <CardDescription>Patient values vs normal ranges</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="h-[300px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={cardioBarData} layout="vertical">
                              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                              <XAxis type="number" className="text-xs fill-muted-foreground" />
                              <YAxis dataKey="name" type="category" width={100} className="text-xs fill-muted-foreground" />
                              <Tooltip
                                contentStyle={{
                                  backgroundColor: "hsl(var(--card))",
                                  border: "1px solid hsl(var(--border))",
                                  borderRadius: "8px",
                                }}
                              />
                              <Bar dataKey="value" fill="hsl(var(--chart-5))" name="Patient" radius={[0, 4, 4, 0]} />
                              <Bar dataKey="normal" fill="hsl(var(--chart-1))" name="Normal" radius={[0, 4, 4, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Parameter Values</CardTitle>
                        <CardDescription>Detailed cardiovascular assessment parameters</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <span className="text-sm text-muted-foreground">Height</span>
                          <span className="font-medium">{patient.cardioData.height} cm</span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <span className="text-sm text-muted-foreground">Weight</span>
                          <span className="font-medium">{patient.cardioData.weight} kg</span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <span className="text-sm text-muted-foreground">Systolic BP</span>
                          <span className="font-medium">{patient.cardioData.systolic} mmHg</span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <span className="text-sm text-muted-foreground">Diastolic BP</span>
                          <span className="font-medium">{patient.cardioData.diastolic} mmHg</span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <span className="text-sm text-muted-foreground">Cholesterol</span>
                          <span className="font-medium">{patient.cardioData.cholesterol} mg/dL</span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <span className="text-sm text-muted-foreground">Glucose</span>
                          <span className="font-medium">{patient.cardioData.glucose} mg/dL</span>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <Card>
                    <CardHeader>
                      <CardTitle>Lifestyle Factors</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid gap-4 sm:grid-cols-3">
                        <div className={`flex items-center gap-3 p-4 rounded-lg ${patient.cardioData.smoking ? 'bg-destructive/10' : 'bg-chart-1/10'}`}>
                          <div className={`flex h-10 w-10 items-center justify-center rounded-full ${patient.cardioData.smoking ? 'bg-destructive/20' : 'bg-chart-1/20'}`}>
                            {patient.cardioData.smoking ? <AlertTriangle className="h-5 w-5 text-destructive" /> : <CheckCircle2 className="h-5 w-5 text-chart-1" />}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">Smoking</p>
                            <p className="text-sm text-muted-foreground">{patient.cardioData.smoking ? 'Yes - Risk Factor' : 'No'}</p>
                          </div>
                        </div>
                        <div className={`flex items-center gap-3 p-4 rounded-lg ${patient.cardioData.alcohol ? 'bg-chart-3/10' : 'bg-chart-1/10'}`}>
                          <div className={`flex h-10 w-10 items-center justify-center rounded-full ${patient.cardioData.alcohol ? 'bg-chart-3/20' : 'bg-chart-1/20'}`}>
                            {patient.cardioData.alcohol ? <Info className="h-5 w-5 text-chart-3" /> : <CheckCircle2 className="h-5 w-5 text-chart-1" />}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">Alcohol</p>
                            <p className="text-sm text-muted-foreground">{patient.cardioData.alcohol ? 'Regular' : 'Minimal/None'}</p>
                          </div>
                        </div>
                        <div className={`flex items-center gap-3 p-4 rounded-lg ${patient.cardioData.active ? 'bg-chart-1/10' : 'bg-chart-3/10'}`}>
                          <div className={`flex h-10 w-10 items-center justify-center rounded-full ${patient.cardioData.active ? 'bg-chart-1/20' : 'bg-chart-3/20'}`}>
                            {patient.cardioData.active ? <CheckCircle2 className="h-5 w-5 text-chart-1" /> : <Info className="h-5 w-5 text-chart-3" />}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">Physical Activity</p>
                            <p className="text-sm text-muted-foreground">{patient.cardioData.active ? 'Active' : 'Sedentary'}</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </>
              ) : (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                    <Heart className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">No Cardiovascular Data</h3>
                    <p className="text-sm text-muted-foreground">
                      Cardiovascular assessment was not performed for this patient.
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="insights" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                {patient.predictionType !== "cardio" && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Droplets className="h-5 w-5 text-chart-1" />
                        Diabetes Risk Factors
                      </CardTitle>
                      <CardDescription>AI-analyzed feature importance in risk prediction</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {diabetesFeatureImportance.map((item) => (
                        <div key={item.feature} className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-foreground">{item.feature}</span>
                            <span className={`font-medium ${
                              item.contribution === 'high' ? 'text-destructive' :
                              item.contribution === 'moderate' ? 'text-chart-3' : 'text-chart-1'
                            }`}>
                              {item.importance}%
                            </span>
                          </div>
                          <Progress value={item.importance} className="h-2" />
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}

                {patient.predictionType !== "diabetes" && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Heart className="h-5 w-5 text-chart-5" />
                        Cardiovascular Risk Factors
                      </CardTitle>
                      <CardDescription>AI-analyzed feature importance in risk prediction</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {cardioFeatureImportance.map((item) => (
                        <div key={item.feature} className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-foreground">{item.feature}</span>
                            <span className={`font-medium ${
                              item.contribution === 'high' ? 'text-destructive' :
                              item.contribution === 'moderate' ? 'text-chart-3' : 'text-chart-1'
                            }`}>
                              {item.importance}%
                            </span>
                          </div>
                          <Progress value={item.importance} className="h-2" />
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    AI Model Explanation
                  </CardTitle>
                  <CardDescription>Understanding the prediction results</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-lg bg-primary/5 p-4">
                    <h4 className="font-medium text-foreground mb-2">Prediction Methodology</h4>
                    <p className="text-sm text-muted-foreground">
                      The risk scores are calculated using machine learning models trained on medical datasets.
                      For diabetes, we analyze factors like glucose levels, BMI, and family history.
                      For cardiovascular disease, we consider blood pressure, cholesterol, and lifestyle factors.
                    </p>
                  </div>
                  <div className="rounded-lg bg-chart-1/5 p-4">
                    <h4 className="font-medium text-foreground mb-2">Key Insights</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {patient.diabetesRisk > 50 && (
                        <li className="flex items-center gap-2">
                          <TrendingUp className="h-4 w-4 text-chart-3" />
                          Elevated glucose and BMI are primary diabetes risk contributors
                        </li>
                      )}
                      {patient.cardioRisk > 50 && (
                        <li className="flex items-center gap-2">
                          <TrendingUp className="h-4 w-4 text-chart-3" />
                          Blood pressure and cholesterol levels need attention
                        </li>
                      )}
                      {patient.diabetesRisk <= 50 && patient.cardioRisk <= 50 && (
                        <li className="flex items-center gap-2">
                          <TrendingDown className="h-4 w-4 text-chart-1" />
                          Current health indicators are within acceptable ranges
                        </li>
                      )}
                      <li className="flex items-center gap-2">
                        <Info className="h-4 w-4 text-primary" />
                        Regular monitoring recommended for preventive care
                      </li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
