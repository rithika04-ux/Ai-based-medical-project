"use client"

import { useState } from "react"
import { Download, FileSpreadsheet, FileText, Printer, Filter } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { usePatients, type Patient } from "@/contexts/patient-context"

interface ExportToolsProps {
  filteredPatients?: Patient[]
}

export function ExportTools({ filteredPatients }: ExportToolsProps) {
  const { patients } = usePatients()
  const [showExportDialog, setShowExportDialog] = useState(false)
  const [exportOptions, setExportOptions] = useState({
    includeBasicInfo: true,
    includeDiabetesData: true,
    includeCardioData: true,
    includeRiskScores: true,
    includeRecommendations: true,
  })

  const dataToExport = filteredPatients || patients

  const exportToCSV = () => {
    if (dataToExport.length === 0) return

    const headers = [
      "ID", "Name", "Age", "Gender", "Assessment Date", "Assessment Type",
      "Diabetes Risk (%)", "Cardio Risk (%)",
    ]

    if (exportOptions.includeDiabetesData) {
      headers.push("Glucose", "Blood Pressure", "BMI", "Insulin", "Skin Thickness", "Diabetes Pedigree")
    }

    if (exportOptions.includeCardioData) {
      headers.push("Height", "Weight", "Systolic BP", "Diastolic BP", "Cholesterol", "Smoking", "Alcohol", "Active")
    }

    const rows = dataToExport.map(patient => {
      const row = [
        patient.id,
        patient.name,
        patient.age.toString(),
        patient.gender,
        new Date(patient.timestamp).toLocaleString(),
        patient.predictionType,
        patient.diabetesRisk.toString(),
        patient.cardioRisk.toString(),
      ]

      if (exportOptions.includeDiabetesData) {
        if (patient.diabetesData) {
          row.push(
            patient.diabetesData.glucose.toString(),
            patient.diabetesData.bloodPressure.toString(),
            patient.diabetesData.bmi.toString(),
            patient.diabetesData.insulin.toString(),
            patient.diabetesData.skinThickness.toString(),
            patient.diabetesData.diabetesPedigree.toString(),
          )
        } else {
          row.push("", "", "", "", "", "")
        }
      }

      if (exportOptions.includeCardioData) {
        if (patient.cardioData) {
          row.push(
            patient.cardioData.height.toString(),
            patient.cardioData.weight.toString(),
            patient.cardioData.systolic.toString(),
            patient.cardioData.diastolic.toString(),
            patient.cardioData.cholesterol.toString(),
            patient.cardioData.smoking ? "Yes" : "No",
            patient.cardioData.alcohol ? "Yes" : "No",
            patient.cardioData.active ? "Yes" : "No",
          )
        } else {
          row.push("", "", "", "", "", "", "", "")
        }
      }

      return row
    })

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(","))
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `healthai-patients-${new Date().toISOString().split('T')[0]}.csv`
    link.click()
    URL.revokeObjectURL(url)
    setShowExportDialog(false)
  }

  const exportToJSON = () => {
    if (dataToExport.length === 0) return

    const exportData = dataToExport.map(patient => {
      const data: Record<string, unknown> = {}
      
      if (exportOptions.includeBasicInfo) {
        data.id = patient.id
        data.name = patient.name
        data.age = patient.age
        data.gender = patient.gender
        data.timestamp = patient.timestamp
        data.predictionType = patient.predictionType
      }

      if (exportOptions.includeRiskScores) {
        data.diabetesRisk = patient.diabetesRisk
        data.cardioRisk = patient.cardioRisk
      }

      if (exportOptions.includeDiabetesData && patient.diabetesData) {
        data.diabetesData = patient.diabetesData
      }

      if (exportOptions.includeCardioData && patient.cardioData) {
        data.cardioData = patient.cardioData
      }

      return data
    })

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `healthai-patients-${new Date().toISOString().split('T')[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
    setShowExportDialog(false)
  }

  const generateReport = () => {
    if (dataToExport.length === 0) return

    const highRisk = dataToExport.filter(p => p.diabetesRisk > 70 || p.cardioRisk > 70)
    const moderateRisk = dataToExport.filter(p => 
      (p.diabetesRisk > 40 && p.diabetesRisk <= 70) || 
      (p.cardioRisk > 40 && p.cardioRisk <= 70)
    )
    const lowRisk = dataToExport.filter(p => p.diabetesRisk <= 40 && p.cardioRisk <= 40)

    const avgDiabetesRisk = Math.round(dataToExport.reduce((sum, p) => sum + p.diabetesRisk, 0) / dataToExport.length)
    const avgCardioRisk = Math.round(dataToExport.reduce((sum, p) => sum + p.cardioRisk, 0) / dataToExport.length)

    const report = `
HEALTHAI - PATIENT ANALYTICS REPORT
====================================
Generated: ${new Date().toLocaleString()}

SUMMARY STATISTICS
------------------
Total Patients: ${dataToExport.length}
High Risk Patients: ${highRisk.length} (${((highRisk.length / dataToExport.length) * 100).toFixed(1)}%)
Moderate Risk Patients: ${moderateRisk.length} (${((moderateRisk.length / dataToExport.length) * 100).toFixed(1)}%)
Low Risk Patients: ${lowRisk.length} (${((lowRisk.length / dataToExport.length) * 100).toFixed(1)}%)

Average Diabetes Risk: ${avgDiabetesRisk}%
Average Cardiovascular Risk: ${avgCardioRisk}%

ASSESSMENT BREAKDOWN
--------------------
Diabetes Only: ${dataToExport.filter(p => p.predictionType === "diabetes").length}
Cardiovascular Only: ${dataToExport.filter(p => p.predictionType === "cardio").length}
Combined Assessment: ${dataToExport.filter(p => p.predictionType === "both").length}

HIGH RISK PATIENTS (Require Immediate Attention)
------------------------------------------------
${highRisk.length === 0 ? "None" : highRisk.map(p => `
- ${p.name} (${p.age} yrs, ${p.gender})
  Diabetes Risk: ${p.diabetesRisk}% | Cardio Risk: ${p.cardioRisk}%
  Assessed: ${new Date(p.timestamp).toLocaleString()}
`).join("")}

PATIENT DETAILS
---------------
${dataToExport.map(p => `
Patient: ${p.name}
ID: ${p.id}
Age: ${p.age} | Gender: ${p.gender}
Assessment Type: ${p.predictionType.toUpperCase()}
Diabetes Risk: ${p.diabetesRisk}% | Cardio Risk: ${p.cardioRisk}%
Date: ${new Date(p.timestamp).toLocaleString()}
---
`).join("")}

END OF REPORT
=============
Generated by HealthAI - Hospital Risk Prediction System
    `.trim()

    const blob = new Blob([report], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `healthai-report-${new Date().toISOString().split('T')[0]}.txt`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Export Options</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setShowExportDialog(true)}>
            <FileSpreadsheet className="mr-2 h-4 w-4" />
            Export to CSV
          </DropdownMenuItem>
          <DropdownMenuItem onClick={exportToJSON}>
            <FileText className="mr-2 h-4 w-4" />
            Export to JSON
          </DropdownMenuItem>
          <DropdownMenuItem onClick={generateReport}>
            <FileText className="mr-2 h-4 w-4" />
            Generate Report
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Print
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Export Options</DialogTitle>
            <DialogDescription>
              Select what data to include in the CSV export.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="basicInfo"
                checked={exportOptions.includeBasicInfo}
                onCheckedChange={(checked) => 
                  setExportOptions(prev => ({ ...prev, includeBasicInfo: checked as boolean }))
                }
              />
              <Label htmlFor="basicInfo">Basic Information (Name, Age, Gender)</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="riskScores"
                checked={exportOptions.includeRiskScores}
                onCheckedChange={(checked) => 
                  setExportOptions(prev => ({ ...prev, includeRiskScores: checked as boolean }))
                }
              />
              <Label htmlFor="riskScores">Risk Scores</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="diabetesData"
                checked={exportOptions.includeDiabetesData}
                onCheckedChange={(checked) => 
                  setExportOptions(prev => ({ ...prev, includeDiabetesData: checked as boolean }))
                }
              />
              <Label htmlFor="diabetesData">Diabetes Parameters</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="cardioData"
                checked={exportOptions.includeCardioData}
                onCheckedChange={(checked) => 
                  setExportOptions(prev => ({ ...prev, includeCardioData: checked as boolean }))
                }
              />
              <Label htmlFor="cardioData">Cardiovascular Parameters</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowExportDialog(false)}>
              Cancel
            </Button>
            <Button onClick={exportToCSV}>
              Export CSV
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
