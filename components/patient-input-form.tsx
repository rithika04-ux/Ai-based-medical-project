"use client"

import { useState } from "react"
import { Activity, Heart, Upload, AlertTriangle, CheckCircle2, Droplets, Syringe, Scale, Gauge, Cigarette, Wine, Dumbbell, Ruler, Weight, Sparkles, RotateCcw, Pill, Stethoscope, Calendar, ClipboardList, ArrowRight } from "lucide-react"
import { usePatients, type Patient } from "@/contexts/patient-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

interface Medication {
  name: string
  dosage: string
  frequency: string
  purpose: string
  category: "diabetes" | "cardio" | "lifestyle"
}

interface NextStep {
  action: string
  timeframe: string
  priority: "urgent" | "high" | "moderate" | "routine"
  category: "test" | "referral" | "lifestyle" | "followup"
}

interface PredictionResult {
  diabetesRisk: number
  cardioRisk: number
  recommendations: string[]
  medications: Medication[]
  nextSteps: NextStep[]
}

export function PatientInputForm() {
  const { addPatient } = usePatients()
  const [predictionType, setPredictionType] = useState<"diabetes" | "cardio" | "both">("both")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<PredictionResult | null>(null)
  
  // Basic patient info
  const [basicInfo, setBasicInfo] = useState({
    name: "",
    age: "",
    gender: "",
  })

  // Diabetes specific parameters
  const [diabetesData, setDiabetesData] = useState({
    pregnancies: "",
    glucose: "",
    bloodPressure: "",
    skinThickness: "",
    insulin: "",
    bmi: "",
    diabetesPedigree: "",
  })

  // Cardiovascular specific parameters
  const [cardioData, setCardioData] = useState({
    height: "",
    weight: "",
    systolicBP: "",
    diastolicBP: "",
    cholesterol: "",
    glucose: "",
    smoking: "",
    alcohol: "",
    physicalActivity: "",
  })

  const handleBasicChange = (field: string, value: string) => {
    setBasicInfo(prev => ({ ...prev, [field]: value }))
  }

  const handleDiabetesChange = (field: string, value: string) => {
    setDiabetesData(prev => ({ ...prev, [field]: value }))
  }

  const handleCardioChange = (field: string, value: string) => {
    setCardioData(prev => ({ ...prev, [field]: value }))
  }

  // Example patient data sets - Organized by category
  const examplePatients = {
    diabetes: [
      {
        name: "High Risk Diabetes",
        basic: { name: "John Smith", age: "58", gender: "Male" },
        diabetes: { pregnancies: "0", glucose: "195", bloodPressure: "142", skinThickness: "38", insulin: "280", bmi: "36.5", diabetesPedigree: "1.5" },
        cardio: { height: "172", weight: "108", systolicBP: "130", diastolicBP: "82", cholesterol: "195", glucose: "3", smoking: "no", alcohol: "light", physicalActivity: "moderate" },
        type: "diabetes" as const,
      },
      {
        name: "Moderate Risk Diabetes",
        basic: { name: "Linda Martinez", age: "45", gender: "Female" },
        diabetes: { pregnancies: "3", glucose: "138", bloodPressure: "128", skinThickness: "30", insulin: "165", bmi: "29.2", diabetesPedigree: "0.7" },
        cardio: { height: "160", weight: "74", systolicBP: "122", diastolicBP: "78", cholesterol: "188", glucose: "2", smoking: "no", alcohol: "none", physicalActivity: "moderate" },
        type: "diabetes" as const,
      },
      {
        name: "Low Risk Diabetes",
        basic: { name: "Kevin Park", age: "32", gender: "Male" },
        diabetes: { pregnancies: "0", glucose: "88", bloodPressure: "115", skinThickness: "18", insulin: "65", bmi: "22.8", diabetesPedigree: "0.2" },
        cardio: { height: "178", weight: "72", systolicBP: "115", diastolicBP: "72", cholesterol: "165", glucose: "1", smoking: "no", alcohol: "light", physicalActivity: "active" },
        type: "diabetes" as const,
      },
    ],
    cardio: [
      {
        name: "High Risk Cardio",
        basic: { name: "Robert Williams", age: "62", gender: "Male" },
        diabetes: { pregnancies: "0", glucose: "105", bloodPressure: "165", skinThickness: "25", insulin: "95", bmi: "27.5", diabetesPedigree: "0.4" },
        cardio: { height: "175", weight: "95", systolicBP: "172", diastolicBP: "105", cholesterol: "295", glucose: "2", smoking: "yes", alcohol: "heavy", physicalActivity: "sedentary" },
        type: "cardio" as const,
      },
      {
        name: "Moderate Risk Cardio",
        basic: { name: "Patricia Brown", age: "55", gender: "Female" },
        diabetes: { pregnancies: "2", glucose: "98", bloodPressure: "138", skinThickness: "22", insulin: "88", bmi: "26.1", diabetesPedigree: "0.3" },
        cardio: { height: "165", weight: "71", systolicBP: "145", diastolicBP: "92", cholesterol: "235", glucose: "1", smoking: "no", alcohol: "moderate", physicalActivity: "moderate" },
        type: "cardio" as const,
      },
      {
        name: "Low Risk Cardio",
        basic: { name: "James Anderson", age: "38", gender: "Male" },
        diabetes: { pregnancies: "0", glucose: "92", bloodPressure: "118", skinThickness: "19", insulin: "70", bmi: "23.2", diabetesPedigree: "0.25" },
        cardio: { height: "182", weight: "77", systolicBP: "118", diastolicBP: "74", cholesterol: "178", glucose: "1", smoking: "no", alcohol: "light", physicalActivity: "active" },
        type: "cardio" as const,
      },
    ],
    combined: [
      {
        name: "Critical Risk Combined",
        basic: { name: "George Thompson", age: "65", gender: "Male" },
        diabetes: { pregnancies: "0", glucose: "205", bloodPressure: "168", skinThickness: "42", insulin: "295", bmi: "39.5", diabetesPedigree: "1.9" },
        cardio: { height: "170", weight: "114", systolicBP: "175", diastolicBP: "108", cholesterol: "305", glucose: "3", smoking: "yes", alcohol: "heavy", physicalActivity: "sedentary" },
        type: "both" as const,
      },
      {
        name: "High Risk Combined",
        basic: { name: "Barbara Garcia", age: "58", gender: "Female" },
        diabetes: { pregnancies: "4", glucose: "175", bloodPressure: "152", skinThickness: "35", insulin: "220", bmi: "34.8", diabetesPedigree: "1.2" },
        cardio: { height: "158", weight: "87", systolicBP: "158", diastolicBP: "98", cholesterol: "268", glucose: "3", smoking: "no", alcohol: "moderate", physicalActivity: "sedentary" },
        type: "both" as const,
      },
      {
        name: "Moderate Risk Combined",
        basic: { name: "Michael Lee", age: "48", gender: "Male" },
        diabetes: { pregnancies: "0", glucose: "132", bloodPressure: "135", skinThickness: "28", insulin: "145", bmi: "28.5", diabetesPedigree: "0.65" },
        cardio: { height: "175", weight: "87", systolicBP: "138", diastolicBP: "88", cholesterol: "225", glucose: "2", smoking: "no", alcohol: "light", physicalActivity: "moderate" },
        type: "both" as const,
      },
    ],
  }

  const loadExampleData = (category: string, index: number) => {
    const examples = examplePatients[category as keyof typeof examplePatients]
    if (!examples || !examples[index]) return
    const example = examples[index]
    setBasicInfo(example.basic)
    setDiabetesData(example.diabetes)
    setCardioData(example.cardio)
    setPredictionType(example.type)
    setResult(null)
  }

  const clearForm = () => {
    setBasicInfo({ name: "", age: "", gender: "" })
    setDiabetesData({ pregnancies: "", glucose: "", bloodPressure: "", skinThickness: "", insulin: "", bmi: "", diabetesPedigree: "" })
    setCardioData({ height: "", weight: "", systolicBP: "", diastolicBP: "", cholesterol: "", glucose: "", smoking: "", alcohol: "", physicalActivity: "" })
    setResult(null)
  }

  const generateMedications = (diabetesRisk: number, cardioRisk: number): Medication[] => {
    const medications: Medication[] = []
    const glucose = parseFloat(diabetesData.glucose) || 0
    const bmi = parseFloat(diabetesData.bmi) || 0
    const systolicBP = parseFloat(cardioData.systolicBP) || 0
    const cholesterol = parseFloat(cardioData.cholesterol) || 0
    const smoking = cardioData.smoking === "yes"

    // Diabetes medications
    if (diabetesRisk > 70 && glucose > 140) {
      medications.push({
        name: "Metformin",
        dosage: "500-1000mg",
        frequency: "Twice daily with meals",
        purpose: "First-line treatment for type 2 diabetes, improves insulin sensitivity",
        category: "diabetes"
      })
    }
    if (diabetesRisk > 50 && glucose > 126) {
      medications.push({
        name: "Glimepiride",
        dosage: "1-4mg",
        frequency: "Once daily with breakfast",
        purpose: "Sulfonylurea to stimulate insulin secretion",
        category: "diabetes"
      })
    }
    if (diabetesRisk > 80 && glucose > 180) {
      medications.push({
        name: "Insulin Glargine",
        dosage: "10-20 units",
        frequency: "Once daily at bedtime",
        purpose: "Long-acting insulin for glucose control",
        category: "diabetes"
      })
    }

    // Cardiovascular medications
    if (cardioRisk > 70 || systolicBP > 140) {
      medications.push({
        name: "Lisinopril",
        dosage: "10-20mg",
        frequency: "Once daily",
        purpose: "ACE inhibitor for blood pressure control, cardioprotective",
        category: "cardio"
      })
    }
    if (cardioRisk > 60 || cholesterol > 240) {
      medications.push({
        name: "Atorvastatin",
        dosage: "20-40mg",
        frequency: "Once daily at bedtime",
        purpose: "Statin therapy for cholesterol management and cardiovascular protection",
        category: "cardio"
      })
    }
    if (cardioRisk > 50 && systolicBP > 130) {
      medications.push({
        name: "Amlodipine",
        dosage: "5-10mg",
        frequency: "Once daily",
        purpose: "Calcium channel blocker for blood pressure control",
        category: "cardio"
      })
    }
    if (cardioRisk > 80) {
      medications.push({
        name: "Aspirin",
        dosage: "81mg",
        frequency: "Once daily",
        purpose: "Low-dose aspirin for cardiovascular event prevention",
        category: "cardio"
      })
    }

    // Lifestyle supplements
    if (bmi > 30) {
      medications.push({
        name: "Orlistat",
        dosage: "120mg",
        frequency: "Three times daily with meals",
        purpose: "Weight management support (lipase inhibitor)",
        category: "lifestyle"
      })
    }
    if (smoking) {
      medications.push({
        name: "Varenicline",
        dosage: "0.5-1mg",
        frequency: "Twice daily",
        purpose: "Smoking cessation aid - 12 week course recommended",
        category: "lifestyle"
      })
    }

    return medications
  }

  const generateNextSteps = (diabetesRisk: number, cardioRisk: number): NextStep[] => {
    const steps: NextStep[] = []
    const glucose = parseFloat(diabetesData.glucose) || 0
    const systolicBP = parseFloat(cardioData.systolicBP) || 0
    const cholesterol = parseFloat(cardioData.cholesterol) || 0
    const smoking = cardioData.smoking === "yes"
    const bmi = parseFloat(diabetesData.bmi) || 0

    // Critical/Urgent steps
    if (diabetesRisk > 85 || cardioRisk > 85) {
      steps.push({
        action: "Immediate specialist referral - Schedule appointment within 48 hours",
        timeframe: "Within 48 hours",
        priority: "urgent",
        category: "referral"
      })
    }

    // High priority tests
    if (diabetesRisk > 60) {
      steps.push({
        action: "Order HbA1c test for diabetes confirmation",
        timeframe: "Within 1 week",
        priority: "high",
        category: "test"
      })
      steps.push({
        action: "Fasting glucose test and oral glucose tolerance test",
        timeframe: "Within 1 week",
        priority: "high",
        category: "test"
      })
    }

    if (cardioRisk > 60) {
      steps.push({
        action: "Complete lipid panel and cardiac biomarkers",
        timeframe: "Within 1 week",
        priority: "high",
        category: "test"
      })
      steps.push({
        action: "Schedule ECG/EKG examination",
        timeframe: "Within 2 weeks",
        priority: "high",
        category: "test"
      })
    }

    if (cardioRisk > 70) {
      steps.push({
        action: "Cardiology consultation for stress test evaluation",
        timeframe: "Within 2 weeks",
        priority: "high",
        category: "referral"
      })
    }

    // Lifestyle modifications
    if (bmi > 25) {
      steps.push({
        action: "Nutritionist referral for weight management program",
        timeframe: "Within 1 month",
        priority: "moderate",
        category: "lifestyle"
      })
    }

    if (smoking) {
      steps.push({
        action: "Enroll in smoking cessation program",
        timeframe: "Immediate",
        priority: "high",
        category: "lifestyle"
      })
    }

    if (cardioData.physicalActivity === "sedentary") {
      steps.push({
        action: "Physical therapy assessment for exercise program",
        timeframe: "Within 2 weeks",
        priority: "moderate",
        category: "lifestyle"
      })
    }

    // Follow-up appointments
    if (diabetesRisk > 50 || cardioRisk > 50) {
      steps.push({
        action: "Schedule follow-up appointment to review test results",
        timeframe: "2-3 weeks",
        priority: "moderate",
        category: "followup"
      })
    }

    steps.push({
      action: "Regular monitoring - recheck in 3 months",
      timeframe: "3 months",
      priority: "routine",
      category: "followup"
    })

    return steps
  }

  const handleAnalyze = async () => {
    setIsAnalyzing(true)
    setResult(null)

    // Simulate AI analysis
    await new Promise(resolve => setTimeout(resolve, 2000))

    // Calculate diabetes risk based on diabetes parameters
    const age = parseInt(basicInfo.age) || 30
    const glucose = parseFloat(diabetesData.glucose) || 90
    const bmi = parseFloat(diabetesData.bmi) || 22
    const insulin = parseFloat(diabetesData.insulin) || 0
    const bloodPressure = parseFloat(diabetesData.bloodPressure) || 80

    let diabetesRisk = 5
    if (age > 45) diabetesRisk += 15
    if (glucose > 140) diabetesRisk += 30
    else if (glucose > 100) diabetesRisk += 15
    if (bmi > 30) diabetesRisk += 20
    else if (bmi > 25) diabetesRisk += 10
    if (insulin > 200) diabetesRisk += 15
    if (bloodPressure > 130) diabetesRisk += 10
    diabetesRisk += Math.random() * 10
    diabetesRisk = Math.min(100, Math.max(5, diabetesRisk))

    // Calculate cardio risk based on cardio parameters
    const systolicBP = parseFloat(cardioData.systolicBP) || 120
    const cholesterol = parseFloat(cardioData.cholesterol) || 200
    const cardioGlucose = parseFloat(cardioData.glucose) || 1
    const smoking = cardioData.smoking === "yes"
    const alcohol = cardioData.alcohol === "heavy"
    const inactive = cardioData.physicalActivity === "sedentary"

    let cardioRisk = 5
    if (age > 50) cardioRisk += 20
    if (systolicBP > 140) cardioRisk += 25
    else if (systolicBP > 130) cardioRisk += 15
    if (cholesterol > 240) cardioRisk += 20
    else if (cholesterol > 200) cardioRisk += 10
    if (cardioGlucose > 2) cardioRisk += 15
    if (smoking) cardioRisk += 20
    if (alcohol) cardioRisk += 10
    if (inactive) cardioRisk += 10
    cardioRisk += Math.random() * 10
    cardioRisk = Math.min(100, Math.max(5, cardioRisk))

    const finalDiabetesRisk = Math.round(diabetesRisk)
    const finalCardioRisk = Math.round(cardioRisk)

    const recommendations: string[] = []
    if (diabetesRisk > 50) recommendations.push("Monitor blood glucose levels regularly")
    if (glucose > 100) recommendations.push("Consider HbA1c testing for diabetes screening")
    if (cardioRisk > 50) recommendations.push("Schedule cardiovascular screening")
    if (systolicBP > 130) recommendations.push("Monitor blood pressure and consider lifestyle changes")
    if (bmi > 25) recommendations.push("Weight management and dietary modifications recommended")
    if (smoking) recommendations.push("Smoking cessation program strongly advised")
    if (alcohol) recommendations.push("Reduce alcohol consumption")
    if (inactive) recommendations.push("Increase physical activity to at least 150 min/week")
    if (cholesterol > 200) recommendations.push("Consider lipid profile monitoring")
    if (recommendations.length === 0) recommendations.push("Continue healthy lifestyle habits")

    const medications = generateMedications(finalDiabetesRisk, finalCardioRisk)
    const nextSteps = generateNextSteps(finalDiabetesRisk, finalCardioRisk)

    const newResult = {
      diabetesRisk: finalDiabetesRisk,
      cardioRisk: finalCardioRisk,
      recommendations,
      medications,
      nextSteps,
    }

    setResult(newResult)
    setIsAnalyzing(false)

    // Save patient using context
    const newPatient: Patient = {
      id: crypto.randomUUID(),
      name: basicInfo.name || "Anonymous",
      age: parseInt(basicInfo.age) || 0,
      gender: basicInfo.gender || "Unknown",
      diabetesRisk: newResult.diabetesRisk,
      cardioRisk: newResult.cardioRisk,
      timestamp: new Date().toISOString(),
      predictionType,
      diabetesData: predictionType !== "cardio" ? {
        glucose: parseFloat(diabetesData.glucose) || 0,
        bloodPressure: parseFloat(diabetesData.bloodPressure) || 0,
        skinThickness: parseFloat(diabetesData.skinThickness) || 0,
        insulin: parseFloat(diabetesData.insulin) || 0,
        bmi: parseFloat(diabetesData.bmi) || 0,
        diabetesPedigree: parseFloat(diabetesData.diabetesPedigree) || 0,
      } : undefined,
      cardioData: predictionType !== "diabetes" ? {
        height: parseFloat(cardioData.height) || 0,
        weight: parseFloat(cardioData.weight) || 0,
        systolic: parseFloat(cardioData.systolicBP) || 0,
        diastolic: parseFloat(cardioData.diastolicBP) || 0,
        cholesterol: parseFloat(cardioData.cholesterol) || 0,
        glucose: parseFloat(cardioData.glucose) || 0,
        smoking: cardioData.smoking === "yes",
        alcohol: cardioData.alcohol === "heavy",
        active: cardioData.physicalActivity === "active",
      } : undefined,
    }
    addPatient(newPatient)
  }

  const handleClear = () => {
    setBasicInfo({ name: "", age: "", gender: "" })
    setDiabetesData({
      pregnancies: "",
      glucose: "",
      bloodPressure: "",
      skinThickness: "",
      insulin: "",
      bmi: "",
      diabetesPedigree: "",
    })
    setCardioData({
      height: "",
      weight: "",
      systolicBP: "",
      diastolicBP: "",
      cholesterol: "",
      glucose: "",
      smoking: "",
      alcohol: "",
      physicalActivity: "",
    })
    setResult(null)
  }

  const getRiskLevel = (risk: number) => {
    if (risk > 70) return { label: "High Risk", color: "text-destructive", bg: "bg-destructive/10" }
    if (risk > 40) return { label: "Moderate Risk", color: "text-chart-3", bg: "bg-chart-3/10" }
    return { label: "Low Risk", color: "text-accent", bg: "bg-accent/10" }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "bg-destructive text-destructive-foreground"
      case "high": return "bg-chart-3 text-white"
      case "moderate": return "bg-chart-4 text-foreground"
      default: return "bg-muted text-muted-foreground"
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "test": return <Stethoscope className="h-3.5 w-3.5" />
      case "referral": return <ArrowRight className="h-3.5 w-3.5" />
      case "lifestyle": return <Dumbbell className="h-3.5 w-3.5" />
      default: return <Calendar className="h-3.5 w-3.5" />
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        {/* Basic Patient Information */}
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-lg">Basic Information</CardTitle>
                <CardDescription>Enter patient demographic details</CardDescription>
              </div>
              <div className="flex items-center gap-2">
<Select onValueChange={(v) => {
                    const [category, index] = v.split("-")
                    loadExampleData(category, parseInt(index))
                  }}>
                    <SelectTrigger className="w-[200px] h-8 text-xs">
                      <Sparkles className="mr-2 h-3 w-3" />
                      <SelectValue placeholder="Load Example" />
                    </SelectTrigger>
                    <SelectContent>
                      <div className="px-2 py-1.5 text-xs font-semibold text-chart-1">Diabetes Examples</div>
                      {examplePatients.diabetes.map((patient, index) => (
                        <SelectItem key={`diabetes-${index}`} value={`diabetes-${index}`}>
                          {patient.name}
                        </SelectItem>
                      ))}
                      <div className="px-2 py-1.5 text-xs font-semibold text-chart-5 border-t mt-1 pt-1">Cardio Examples</div>
                      {examplePatients.cardio.map((patient, index) => (
                        <SelectItem key={`cardio-${index}`} value={`cardio-${index}`}>
                          {patient.name}
                        </SelectItem>
                      ))}
                      <div className="px-2 py-1.5 text-xs font-semibold text-primary border-t mt-1 pt-1">Combined Examples</div>
                      {examplePatients.combined.map((patient, index) => (
                        <SelectItem key={`combined-${index}`} value={`combined-${index}`}>
                          {patient.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                </Select>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={clearForm}>
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="name">Patient Name</Label>
                <Input
                  id="name"
                  placeholder="Full name"
                  value={basicInfo.name}
                  onChange={(e) => handleBasicChange("name", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  type="number"
                  placeholder="Years"
                  value={basicInfo.age}
                  onChange={(e) => handleBasicChange("age", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <Select value={basicInfo.gender} onValueChange={(v) => handleBasicChange("gender", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Assessment Type</Label>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  type="button"
                  variant={predictionType === "diabetes" ? "default" : "outline"}
                  onClick={() => setPredictionType("diabetes")}
                  className="gap-2"
                  size="sm"
                >
                  <Activity className="h-4 w-4" />
                  Diabetes
                </Button>
                <Button
                  type="button"
                  variant={predictionType === "cardio" ? "default" : "outline"}
                  onClick={() => setPredictionType("cardio")}
                  className="gap-2"
                  size="sm"
                >
                  <Heart className="h-4 w-4" />
                  Cardio
                </Button>
                <Button
                  type="button"
                  variant={predictionType === "both" ? "default" : "outline"}
                  onClick={() => setPredictionType("both")}
                  size="sm"
                >
                  Both
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Diabetes Parameters */}
        {(predictionType === "diabetes" || predictionType === "both") && (
          <Card className="border-chart-1/30">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chart-1/10">
                  <Activity className="h-4 w-4 text-chart-1" />
                </div>
                <div>
                  <CardTitle className="text-lg">Diabetes Parameters</CardTitle>
                  <CardDescription>Blood glucose and metabolic indicators</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="d-pregnancies" className="flex items-center gap-2">
                    Pregnancies
                    <span className="text-xs text-muted-foreground">(if applicable)</span>
                  </Label>
                  <Input
                    id="d-pregnancies"
                    type="number"
                    placeholder="Number of pregnancies"
                    value={diabetesData.pregnancies}
                    onChange={(e) => handleDiabetesChange("pregnancies", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="d-glucose" className="flex items-center gap-2">
                    <Droplets className="h-3.5 w-3.5 text-chart-1" />
                    Glucose (mg/dL)
                  </Label>
                  <Input
                    id="d-glucose"
                    type="number"
                    placeholder="Plasma glucose concentration"
                    value={diabetesData.glucose}
                    onChange={(e) => handleDiabetesChange("glucose", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="d-bp" className="flex items-center gap-2">
                    <Gauge className="h-3.5 w-3.5 text-chart-1" />
                    Blood Pressure (mm Hg)
                  </Label>
                  <Input
                    id="d-bp"
                    type="number"
                    placeholder="Diastolic blood pressure"
                    value={diabetesData.bloodPressure}
                    onChange={(e) => handleDiabetesChange("bloodPressure", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="d-skin" className="flex items-center gap-2">
                    Skin Thickness (mm)
                  </Label>
                  <Input
                    id="d-skin"
                    type="number"
                    placeholder="Triceps skin fold thickness"
                    value={diabetesData.skinThickness}
                    onChange={(e) => handleDiabetesChange("skinThickness", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="d-insulin" className="flex items-center gap-2">
                    <Syringe className="h-3.5 w-3.5 text-chart-1" />
                    Insulin (mu U/ml)
                  </Label>
                  <Input
                    id="d-insulin"
                    type="number"
                    placeholder="2-Hour serum insulin"
                    value={diabetesData.insulin}
                    onChange={(e) => handleDiabetesChange("insulin", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="d-bmi" className="flex items-center gap-2">
                    <Scale className="h-3.5 w-3.5 text-chart-1" />
                    BMI (kg/m2)
                  </Label>
                  <Input
                    id="d-bmi"
                    type="number"
                    step="0.1"
                    placeholder="Body mass index"
                    value={diabetesData.bmi}
                    onChange={(e) => handleDiabetesChange("bmi", e.target.value)}
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="d-pedigree" className="flex items-center gap-2">
                    Diabetes Pedigree Function
                    <span className="text-xs text-muted-foreground">(0.0 - 2.5)</span>
                  </Label>
                  <Input
                    id="d-pedigree"
                    type="number"
                    step="0.001"
                    placeholder="Diabetes hereditary score"
                    value={diabetesData.diabetesPedigree}
                    onChange={(e) => handleDiabetesChange("diabetesPedigree", e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Cardiovascular Parameters */}
        {(predictionType === "cardio" || predictionType === "both") && (
          <Card className="border-chart-5/30">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chart-5/10">
                  <Heart className="h-4 w-4 text-chart-5" />
                </div>
                <div>
                  <CardTitle className="text-lg">Cardiovascular Parameters</CardTitle>
                  <CardDescription>Heart health and lifestyle indicators</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="c-height" className="flex items-center gap-2">
                    <Ruler className="h-3.5 w-3.5 text-chart-5" />
                    Height (cm)
                  </Label>
                  <Input
                    id="c-height"
                    type="number"
                    placeholder="Height in centimeters"
                    value={cardioData.height}
                    onChange={(e) => handleCardioChange("height", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="c-weight" className="flex items-center gap-2">
                    <Weight className="h-3.5 w-3.5 text-chart-5" />
                    Weight (kg)
                  </Label>
                  <Input
                    id="c-weight"
                    type="number"
                    placeholder="Weight in kilograms"
                    value={cardioData.weight}
                    onChange={(e) => handleCardioChange("weight", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="c-systolic" className="flex items-center gap-2">
                    <Gauge className="h-3.5 w-3.5 text-chart-5" />
                    Systolic BP (mm Hg)
                  </Label>
                  <Input
                    id="c-systolic"
                    type="number"
                    placeholder="Systolic blood pressure"
                    value={cardioData.systolicBP}
                    onChange={(e) => handleCardioChange("systolicBP", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="c-diastolic" className="flex items-center gap-2">
                    <Gauge className="h-3.5 w-3.5 text-chart-5" />
                    Diastolic BP (mm Hg)
                  </Label>
                  <Input
                    id="c-diastolic"
                    type="number"
                    placeholder="Diastolic blood pressure"
                    value={cardioData.diastolicBP}
                    onChange={(e) => handleCardioChange("diastolicBP", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="c-cholesterol" className="flex items-center gap-2">
                    <Droplets className="h-3.5 w-3.5 text-chart-5" />
                    Cholesterol (mg/dL)
                  </Label>
                  <Input
                    id="c-cholesterol"
                    type="number"
                    placeholder="Total cholesterol"
                    value={cardioData.cholesterol}
                    onChange={(e) => handleCardioChange("cholesterol", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="c-glucose" className="flex items-center gap-2">
                    <Droplets className="h-3.5 w-3.5 text-chart-5" />
                    Glucose Level
                  </Label>
                  <Select value={cardioData.glucose} onValueChange={(v) => handleCardioChange("glucose", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Normal</SelectItem>
                      <SelectItem value="2">Above Normal</SelectItem>
                      <SelectItem value="3">Well Above Normal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <Label className="mb-3 block text-sm font-medium">Lifestyle Factors</Label>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="c-smoking" className="flex items-center gap-2 text-sm">
                      <Cigarette className="h-3.5 w-3.5 text-chart-5" />
                      Smoking
                    </Label>
                    <Select value={cardioData.smoking} onValueChange={(v) => handleCardioChange("smoking", v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="no">No</SelectItem>
                        <SelectItem value="yes">Yes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="c-alcohol" className="flex items-center gap-2 text-sm">
                      <Wine className="h-3.5 w-3.5 text-chart-5" />
                      Alcohol Intake
                    </Label>
                    <Select value={cardioData.alcohol} onValueChange={(v) => handleCardioChange("alcohol", v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        <SelectItem value="moderate">Moderate</SelectItem>
                        <SelectItem value="heavy">Heavy</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="c-activity" className="flex items-center gap-2 text-sm">
                      <Dumbbell className="h-3.5 w-3.5 text-chart-5" />
                      Physical Activity
                    </Label>
                    <Select value={cardioData.physicalActivity} onValueChange={(v) => handleCardioChange("physicalActivity", v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sedentary">Sedentary</SelectItem>
                        <SelectItem value="moderate">Moderate</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button onClick={handleAnalyze} disabled={isAnalyzing} className="flex-1" size="lg">
            {isAnalyzing ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent mr-2" />
                Analyzing...
              </>
            ) : (
              "Run AI Analysis"
            )}
          </Button>
          <Button variant="outline" onClick={handleClear} size="lg">
            Clear All
          </Button>
        </div>

        {/* CSV Upload */}
        <Card>
          <CardContent className="pt-6">
            <Label className="mb-2 block">Or upload CSV file</Label>
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-border rounded-xl cursor-pointer hover:bg-muted/50 transition-colors">
                <div className="flex flex-col items-center justify-center py-4">
                  <Upload className="h-6 w-6 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">
                    <span className="font-medium text-primary">Click to upload</span> or drag and drop
                  </p>
                </div>
                <input type="file" className="hidden" accept=".csv" />
              </label>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Results Panel */}
      <div className="space-y-6 lg:sticky lg:top-6 h-fit">
        <Card>
          <CardHeader>
            <CardTitle>Prediction Results</CardTitle>
            <CardDescription>AI-powered health risk assessment</CardDescription>
          </CardHeader>
          <CardContent>
            {!result && !isAnalyzing && (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
                  <Activity className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium text-foreground mb-2">No Analysis Yet</h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  Enter patient parameters and click &quot;Run AI Analysis&quot; to get risk predictions.
                </p>
              </div>
            )}

            {isAnalyzing && (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="h-16 w-16 animate-spin rounded-full border-4 border-primary border-t-transparent mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">Analyzing Data</h3>
                <p className="text-sm text-muted-foreground">
                  Running AI prediction models...
                </p>
              </div>
            )}

            {result && (
              <div className="space-y-6">
                <div className="grid gap-4">
                  {(predictionType === "diabetes" || predictionType === "both") && (
                    <div className={`p-4 rounded-xl ${getRiskLevel(result.diabetesRisk).bg}`}>
                      <div className="flex items-center gap-2 mb-2">
                        <Activity className={`h-5 w-5 ${getRiskLevel(result.diabetesRisk).color}`} />
                        <span className="font-medium text-foreground">Diabetes Risk</span>
                      </div>
                      <div className="text-3xl font-bold text-foreground mb-2">
                        {result.diabetesRisk}%
                      </div>
                      <Progress value={result.diabetesRisk} className="h-2 mb-2" />
                      <Badge variant={result.diabetesRisk > 70 ? "destructive" : result.diabetesRisk > 40 ? "secondary" : "outline"}>
                        {getRiskLevel(result.diabetesRisk).label}
                      </Badge>
                    </div>
                  )}

                  {(predictionType === "cardio" || predictionType === "both") && (
                    <div className={`p-4 rounded-xl ${getRiskLevel(result.cardioRisk).bg}`}>
                      <div className="flex items-center gap-2 mb-2">
                        <Heart className={`h-5 w-5 ${getRiskLevel(result.cardioRisk).color}`} />
                        <span className="font-medium text-foreground">Cardiovascular Risk</span>
                      </div>
                      <div className="text-3xl font-bold text-foreground mb-2">
                        {result.cardioRisk}%
                      </div>
                      <Progress value={result.cardioRisk} className="h-2 mb-2" />
                      <Badge variant={result.cardioRisk > 70 ? "destructive" : result.cardioRisk > 40 ? "secondary" : "outline"}>
                        {getRiskLevel(result.cardioRisk).label}
                      </Badge>
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-muted/50 border border-border">
                  <h4 className="font-medium text-foreground mb-3 flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-accent" />
                    AI Recommendations
                  </h4>
                  <ul className="space-y-2">
                    {result.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>

                {(result.diabetesRisk > 70 || result.cardioRisk > 70) && (
                  <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20">
                    <div className="flex items-center gap-2 text-destructive">
                      <AlertTriangle className="h-5 w-5" />
                      <span className="font-medium">High Risk Alert</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      This patient shows elevated risk levels. Consider scheduling a follow-up consultation and additional diagnostic tests.
                    </p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Medications Panel */}
        {result && result.medications.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                  <Pill className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-lg">Recommended Medications</CardTitle>
                  <CardDescription>Based on risk assessment results</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {result.medications.map((med, index) => (
                <div key={index} className={`p-3 rounded-lg border ${
                  med.category === "diabetes" ? "border-chart-1/30 bg-chart-1/5" :
                  med.category === "cardio" ? "border-chart-5/30 bg-chart-5/5" :
                  "border-border bg-muted/30"
                }`}>
                  <div className="flex items-start justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground text-sm">{med.name}</span>
                      <Badge variant="outline" className={`text-[10px] ${
                        med.category === "diabetes" ? "border-chart-1/50 text-chart-1" :
                        med.category === "cardio" ? "border-chart-5/50 text-chart-5" :
                        ""
                      }`}>
                        {med.category}
                      </Badge>
                    </div>
                    <span className="text-xs font-medium text-primary">{med.dosage}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">{med.frequency}</p>
                  <p className="text-xs text-muted-foreground italic">{med.purpose}</p>
                </div>
              ))}
              <p className="text-xs text-muted-foreground mt-2 p-2 bg-muted/50 rounded">
                Note: These are AI-generated recommendations. All medications must be reviewed and prescribed by a licensed physician.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Next Steps Panel */}
        {result && result.nextSteps.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chart-2/10">
                  <ClipboardList className="h-4 w-4 text-chart-2" />
                </div>
                <div>
                  <CardTitle className="text-lg">Next Steps</CardTitle>
                  <CardDescription>Recommended clinical actions</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {result.nextSteps.map((step, index) => (
                <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 border border-border">
                  <div className={`flex h-7 w-7 items-center justify-center rounded-full flex-shrink-0 ${getPriorityColor(step.priority)}`}>
                    {getCategoryIcon(step.category)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground">{step.action}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-[10px]">
                        <Calendar className="h-2.5 w-2.5 mr-1" />
                        {step.timeframe}
                      </Badge>
                      <Badge className={`text-[10px] ${getPriorityColor(step.priority)}`}>
                        {step.priority}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
