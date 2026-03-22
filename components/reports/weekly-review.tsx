"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { usePatients } from "@/contexts/patient-context"
import { Activity, Droplets, Heart, Users, TrendingUp, TrendingDown, Calendar, AlertTriangle, Pill, Stethoscope } from "lucide-react"
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  PieChart,
  Pie,
  Cell,
  ComposedChart
} from "recharts"

export function WeeklyReview() {
  const { patients } = usePatients()

  // Get last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    return date
  })

  const weeklyData = last7Days.map(date => {
    const dayPatients = patients.filter(
      p => new Date(p.timestamp).toDateString() === date.toDateString()
    )
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' })
    
    // Calculate diabetes-specific metrics
    const diabetesPatients = dayPatients.filter(p => p.predictionType === "diabetes" || p.predictionType === "both")
    const avgGlucose = diabetesPatients.length > 0 
      ? Math.round(diabetesPatients.reduce((sum, p) => sum + (p.diabetesData?.glucose || 0), 0) / diabetesPatients.length)
      : 0
    const avgBMI = diabetesPatients.length > 0 
      ? Math.round(diabetesPatients.reduce((sum, p) => sum + (p.diabetesData?.bmi || 0), 0) / diabetesPatients.length * 10) / 10
      : 0
    const avgInsulin = diabetesPatients.length > 0 
      ? Math.round(diabetesPatients.reduce((sum, p) => sum + (p.diabetesData?.insulin || 0), 0) / diabetesPatients.length)
      : 0

    // Calculate cardio-specific metrics
    const cardioPatients = dayPatients.filter(p => p.predictionType === "cardio" || p.predictionType === "both")
    const avgSystolic = cardioPatients.length > 0 
      ? Math.round(cardioPatients.reduce((sum, p) => sum + (p.cardioData?.systolic || 0), 0) / cardioPatients.length)
      : 0
    const avgCholesterol = cardioPatients.length > 0 
      ? Math.round(cardioPatients.reduce((sum, p) => sum + (p.cardioData?.cholesterol || 0), 0) / cardioPatients.length)
      : 0
    const smokersCount = cardioPatients.filter(p => p.cardioData?.smoking).length

    return {
      day: dayName,
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      fullDate: date,
      patients: dayPatients.length,
      diabetes: diabetesPatients.length,
      cardio: cardioPatients.length,
      highRiskDiabetes: dayPatients.filter(p => p.diabetesRisk > 70).length,
      highRiskCardio: dayPatients.filter(p => p.cardioRisk > 70).length,
      avgDiabetesRisk: dayPatients.length > 0 
        ? Math.round(dayPatients.reduce((sum, p) => sum + p.diabetesRisk, 0) / dayPatients.length)
        : 0,
      avgCardioRisk: dayPatients.length > 0 
        ? Math.round(dayPatients.reduce((sum, p) => sum + p.cardioRisk, 0) / dayPatients.length)
        : 0,
      avgGlucose,
      avgBMI,
      avgInsulin,
      avgSystolic,
      avgCholesterol,
      smokersCount,
    }
  })

  // Calculate weekly totals
  const weeklyPatients = patients.filter(p => {
    const patientDate = new Date(p.timestamp)
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    return patientDate >= weekAgo
  })

  const totalPatients = weeklyPatients.length
  const totalDiabetes = weeklyPatients.filter(p => p.predictionType === "diabetes" || p.predictionType === "both").length
  const totalCardio = weeklyPatients.filter(p => p.predictionType === "cardio" || p.predictionType === "both").length
  const highRiskDiabetes = weeklyPatients.filter(p => p.diabetesRisk > 70).length
  const highRiskCardio = weeklyPatients.filter(p => p.cardioRisk > 70).length

  // Diabetes risk distribution data
  const diabetesRiskDistribution = [
    { name: "Low Risk", value: weeklyPatients.filter(p => p.diabetesRisk <= 40).length, fill: "hsl(var(--chart-1))" },
    { name: "Moderate Risk", value: weeklyPatients.filter(p => p.diabetesRisk > 40 && p.diabetesRisk <= 70).length, fill: "hsl(var(--chart-4))" },
    { name: "High Risk", value: weeklyPatients.filter(p => p.diabetesRisk > 70).length, fill: "hsl(var(--destructive))" },
  ]

  // Cardio risk distribution data
  const cardioRiskDistribution = [
    { name: "Low Risk", value: weeklyPatients.filter(p => p.cardioRisk <= 40).length, fill: "hsl(var(--chart-1))" },
    { name: "Moderate Risk", value: weeklyPatients.filter(p => p.cardioRisk > 40 && p.cardioRisk <= 70).length, fill: "hsl(var(--chart-4))" },
    { name: "High Risk", value: weeklyPatients.filter(p => p.cardioRisk > 70).length, fill: "hsl(var(--destructive))" },
  ]

  // Diabetes parameters radar data
  const diabetesRadarData = [
    { metric: "Glucose", value: weeklyPatients.length > 0 ? Math.min(100, (weeklyPatients.reduce((sum, p) => sum + (p.diabetesData?.glucose || 0), 0) / weeklyPatients.length) / 2) : 0 },
    { metric: "BMI", value: weeklyPatients.length > 0 ? Math.min(100, (weeklyPatients.reduce((sum, p) => sum + (p.diabetesData?.bmi || 0), 0) / weeklyPatients.length) * 3) : 0 },
    { metric: "Insulin", value: weeklyPatients.length > 0 ? Math.min(100, (weeklyPatients.reduce((sum, p) => sum + (p.diabetesData?.insulin || 0), 0) / weeklyPatients.length) / 3) : 0 },
    { metric: "BP", value: weeklyPatients.length > 0 ? Math.min(100, (weeklyPatients.reduce((sum, p) => sum + (p.diabetesData?.bloodPressure || 0), 0) / weeklyPatients.length) / 1.5) : 0 },
    { metric: "Risk Score", value: weeklyPatients.length > 0 ? weeklyPatients.reduce((sum, p) => sum + p.diabetesRisk, 0) / weeklyPatients.length : 0 },
  ]

  // Cardio parameters radar data
  const cardioRadarData = [
    { metric: "Systolic BP", value: weeklyPatients.length > 0 ? Math.min(100, (weeklyPatients.reduce((sum, p) => sum + (p.cardioData?.systolic || 0), 0) / weeklyPatients.length) / 1.8) : 0 },
    { metric: "Diastolic BP", value: weeklyPatients.length > 0 ? Math.min(100, (weeklyPatients.reduce((sum, p) => sum + (p.cardioData?.diastolic || 0), 0) / weeklyPatients.length) / 1.2) : 0 },
    { metric: "Cholesterol", value: weeklyPatients.length > 0 ? Math.min(100, (weeklyPatients.reduce((sum, p) => sum + (p.cardioData?.cholesterol || 0), 0) / weeklyPatients.length) / 3) : 0 },
    { metric: "Lifestyle", value: weeklyPatients.length > 0 ? Math.min(100, (weeklyPatients.filter(p => p.cardioData?.smoking || p.cardioData?.alcohol || !p.cardioData?.active).length / weeklyPatients.length) * 100) : 0 },
    { metric: "Risk Score", value: weeklyPatients.length > 0 ? weeklyPatients.reduce((sum, p) => sum + p.cardioRisk, 0) / weeklyPatients.length : 0 },
  ]

  // Lifestyle factors breakdown for cardio
  const lifestyleData = [
    { name: "Smokers", count: weeklyPatients.filter(p => p.cardioData?.smoking).length },
    { name: "Heavy Alcohol", count: weeklyPatients.filter(p => p.cardioData?.alcohol).length },
    { name: "Sedentary", count: weeklyPatients.filter(p => !p.cardioData?.active).length },
    { name: "Active", count: weeklyPatients.filter(p => p.cardioData?.active).length },
  ]

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Weekly Patients</p>
              <p className="text-2xl font-bold text-foreground">{totalPatients}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-chart-1/10">
              <Droplets className="h-6 w-6 text-chart-1" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Diabetes High Risk</p>
              <p className="text-2xl font-bold text-foreground">{highRiskDiabetes}</p>
              <p className="text-xs text-muted-foreground">of {totalDiabetes} assessed</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-chart-5/10">
              <Heart className="h-6 w-6 text-chart-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Cardio High Risk</p>
              <p className="text-2xl font-bold text-foreground">{highRiskCardio}</p>
              <p className="text-xs text-muted-foreground">of {totalCardio} assessed</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-destructive/10">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Critical</p>
              <p className="text-2xl font-bold text-foreground">{highRiskDiabetes + highRiskCardio}</p>
              <p className="text-xs text-muted-foreground">require attention</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabbed Analysis */}
      <Tabs defaultValue="diabetes" className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="diabetes" className="gap-2">
            <Droplets className="h-4 w-4" />
            Diabetes Analysis
          </TabsTrigger>
          <TabsTrigger value="cardio" className="gap-2">
            <Heart className="h-4 w-4" />
            Cardiovascular Analysis
          </TabsTrigger>
        </TabsList>

        {/* Diabetes Tab */}
        <TabsContent value="diabetes" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Diabetes Risk Trend */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chart-1/10">
                    <Droplets className="h-4 w-4 text-chart-1" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Diabetes Risk Trend</CardTitle>
                    <CardDescription>Average daily risk scores</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weeklyData}>
                      <defs>
                        <linearGradient id="diabetesGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="day" className="text-xs fill-muted-foreground" tick={{ fontSize: 11 }} />
                      <YAxis className="text-xs fill-muted-foreground" tick={{ fontSize: 11 }} domain={[0, 100]} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                        formatter={(value: number) => [`${value}%`, "Avg Diabetes Risk"]}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="avgDiabetesRisk" 
                        stroke="hsl(var(--chart-1))" 
                        strokeWidth={2}
                        fill="url(#diabetesGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Diabetes Risk Distribution */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chart-1/10">
                    <Activity className="h-4 w-4 text-chart-1" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Risk Distribution</CardTitle>
                    <CardDescription>Patient risk level breakdown</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={diabetesRiskDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={4}
                        dataKey="value"
                        label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}
                        labelLine={false}
                      >
                        {diabetesRiskDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-4 mt-2">
                  {diabetesRiskDistribution.map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.fill }} />
                      <span className="text-muted-foreground">{item.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Diabetes Parameters Radar */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chart-1/10">
                    <Stethoscope className="h-4 w-4 text-chart-1" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Parameter Overview</CardTitle>
                    <CardDescription>Average metabolic indicators (normalized)</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="75%" data={diabetesRadarData}>
                      <PolarGrid className="stroke-border" />
                      <PolarAngleAxis dataKey="metric" className="text-xs fill-muted-foreground" tick={{ fontSize: 10 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9 }} />
                      <Radar
                        name="Diabetes"
                        dataKey="value"
                        stroke="hsl(var(--chart-1))"
                        fill="hsl(var(--chart-1))"
                        fillOpacity={0.3}
                        strokeWidth={2}
                      />
                      <Tooltip 
                        contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                        formatter={(value: number) => [`${Math.round(value)}%`, "Level"]}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Glucose & BMI Trends */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chart-1/10">
                    <TrendingUp className="h-4 w-4 text-chart-1" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Key Metrics Trend</CardTitle>
                    <CardDescription>Glucose levels and patient count</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={weeklyData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="day" className="text-xs fill-muted-foreground" tick={{ fontSize: 11 }} />
                      <YAxis yAxisId="left" className="text-xs fill-muted-foreground" tick={{ fontSize: 11 }} />
                      <YAxis yAxisId="right" orientation="right" className="text-xs fill-muted-foreground" tick={{ fontSize: 11 }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                      />
                      <Legend />
                      <Bar yAxisId="left" dataKey="diabetes" name="Patients" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} opacity={0.7} />
                      <Line yAxisId="right" type="monotone" dataKey="avgGlucose" name="Avg Glucose" stroke="hsl(var(--chart-3))" strokeWidth={2} dot={{ fill: "hsl(var(--chart-3))" }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Cardiovascular Tab */}
        <TabsContent value="cardio" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Cardio Risk Trend */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chart-5/10">
                    <Heart className="h-4 w-4 text-chart-5" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Cardiovascular Risk Trend</CardTitle>
                    <CardDescription>Average daily risk scores</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weeklyData}>
                      <defs>
                        <linearGradient id="cardioGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--chart-5))" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="hsl(var(--chart-5))" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="day" className="text-xs fill-muted-foreground" tick={{ fontSize: 11 }} />
                      <YAxis className="text-xs fill-muted-foreground" tick={{ fontSize: 11 }} domain={[0, 100]} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                        formatter={(value: number) => [`${value}%`, "Avg Cardio Risk"]}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="avgCardioRisk" 
                        stroke="hsl(var(--chart-5))" 
                        strokeWidth={2}
                        fill="url(#cardioGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Cardio Risk Distribution */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chart-5/10">
                    <Activity className="h-4 w-4 text-chart-5" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Risk Distribution</CardTitle>
                    <CardDescription>Patient risk level breakdown</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={cardioRiskDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={4}
                        dataKey="value"
                        label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}
                        labelLine={false}
                      >
                        {cardioRiskDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-4 mt-2">
                  {cardioRiskDistribution.map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.fill }} />
                      <span className="text-muted-foreground">{item.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Cardio Parameters Radar */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chart-5/10">
                    <Stethoscope className="h-4 w-4 text-chart-5" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Parameter Overview</CardTitle>
                    <CardDescription>Average cardiovascular indicators (normalized)</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="75%" data={cardioRadarData}>
                      <PolarGrid className="stroke-border" />
                      <PolarAngleAxis dataKey="metric" className="text-xs fill-muted-foreground" tick={{ fontSize: 10 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9 }} />
                      <Radar
                        name="Cardio"
                        dataKey="value"
                        stroke="hsl(var(--chart-5))"
                        fill="hsl(var(--chart-5))"
                        fillOpacity={0.3}
                        strokeWidth={2}
                      />
                      <Tooltip 
                        contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                        formatter={(value: number) => [`${Math.round(value)}%`, "Level"]}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Lifestyle Factors */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chart-5/10">
                    <TrendingDown className="h-4 w-4 text-chart-5" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Lifestyle Risk Factors</CardTitle>
                    <CardDescription>Patient behavior breakdown</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={lifestyleData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis type="number" className="text-xs fill-muted-foreground" tick={{ fontSize: 11 }} />
                      <YAxis dataKey="name" type="category" className="text-xs fill-muted-foreground" tick={{ fontSize: 11 }} width={80} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                      />
                      <Bar dataKey="count" fill="hsl(var(--chart-5))" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Blood Pressure & Cholesterol Trends */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chart-5/10">
                  <TrendingUp className="h-4 w-4 text-chart-5" />
                </div>
                <div>
                  <CardTitle className="text-lg">Blood Pressure & Cholesterol Trends</CardTitle>
                  <CardDescription>Key cardiovascular metrics over the week</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="day" className="text-xs fill-muted-foreground" tick={{ fontSize: 11 }} />
                    <YAxis yAxisId="left" className="text-xs fill-muted-foreground" tick={{ fontSize: 11 }} domain={[0, 200]} />
                    <YAxis yAxisId="right" orientation="right" className="text-xs fill-muted-foreground" tick={{ fontSize: 11 }} domain={[0, 300]} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                    />
                    <Legend />
                    <Line yAxisId="left" type="monotone" dataKey="avgSystolic" name="Avg Systolic BP" stroke="hsl(var(--chart-5))" strokeWidth={2} dot={{ fill: "hsl(var(--chart-5))" }} />
                    <Bar yAxisId="right" dataKey="avgCholesterol" name="Avg Cholesterol" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} opacity={0.7} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Daily Summary Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daily Summary Table</CardTitle>
          <CardDescription>Detailed breakdown by day with separate diabetes and cardio metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Day</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">Total</th>
                  <th className="text-center py-3 px-4 font-medium text-chart-1">Diabetes</th>
                  <th className="text-center py-3 px-4 font-medium text-destructive">D. High Risk</th>
                  <th className="text-center py-3 px-4 font-medium text-chart-5">Cardio</th>
                  <th className="text-center py-3 px-4 font-medium text-destructive">C. High Risk</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">Avg Risk</th>
                </tr>
              </thead>
              <tbody>
                {weeklyData.map((day, index) => (
                  <tr key={index} className="border-b border-border last:border-0">
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-foreground">{day.day}</p>
                        <p className="text-xs text-muted-foreground">{day.date}</p>
                      </div>
                    </td>
                    <td className="text-center py-3 px-4 font-medium">{day.patients}</td>
                    <td className="text-center py-3 px-4">
                      <Badge variant="outline" className="bg-chart-1/10 text-chart-1 border-chart-1/30">
                        {day.diabetes}
                      </Badge>
                    </td>
                    <td className="text-center py-3 px-4">
                      {day.highRiskDiabetes > 0 ? (
                        <Badge variant="destructive">{day.highRiskDiabetes}</Badge>
                      ) : (
                        <span className="text-muted-foreground">0</span>
                      )}
                    </td>
                    <td className="text-center py-3 px-4">
                      <Badge variant="outline" className="bg-chart-5/10 text-chart-5 border-chart-5/30">
                        {day.cardio}
                      </Badge>
                    </td>
                    <td className="text-center py-3 px-4">
                      {day.highRiskCardio > 0 ? (
                        <Badge variant="destructive">{day.highRiskCardio}</Badge>
                      ) : (
                        <span className="text-muted-foreground">0</span>
                      )}
                    </td>
                    <td className="text-center py-3 px-4">
                      <div className="flex flex-col gap-1">
                        <span className="text-xs text-chart-1">D: {day.avgDiabetesRisk}%</span>
                        <span className="text-xs text-chart-5">C: {day.avgCardioRisk}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
