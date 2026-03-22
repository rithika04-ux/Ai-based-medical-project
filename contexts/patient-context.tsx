"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"

export interface Patient {
  id: string
  name: string
  age: number
  gender: string
  diabetesRisk: number
  cardioRisk: number
  timestamp: string
  predictionType: "diabetes" | "cardio" | "both"
  diabetesData?: {
    pregnancies?: number
    glucose: number
    bloodPressure: number
    skinThickness: number
    insulin: number
    bmi: number
    diabetesPedigree: number
  }
  cardioData?: {
    height: number
    weight: number
    systolic: number
    diastolic: number
    cholesterol: number
    glucose: number
    smoking: boolean
    alcohol: boolean
    active: boolean
  }
}

export type ViewType = "dashboard" | "input" | "records" | "daily" | "weekly"

interface PatientContextType {
  patients: Patient[]
  addPatient: (patient: Patient) => void
  removePatient: (id: string) => void
  clearPatients: () => void
  currentView: ViewType
  setCurrentView: (view: ViewType) => void
  todaySummary: {
    diabetes: number
    cardio: number
    combined: number
  }
}

const PatientContext = createContext<PatientContextType | undefined>(undefined)

export function PatientProvider({ children }: { children: ReactNode }) {
  const [patients, setPatients] = useState<Patient[]>([])
  const [currentView, setCurrentView] = useState<ViewType>("dashboard")
  const [isLoaded, setIsLoaded] = useState(false)

  // Load patients from localStorage on mount
  useEffect(() => {
    const storedPatients = localStorage.getItem("healthai_patients")
    if (storedPatients) {
      setPatients(JSON.parse(storedPatients))
    }
    setIsLoaded(true)
  }, [])

  // Save patients to localStorage whenever they change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("healthai_patients", JSON.stringify(patients))
    }
  }, [patients, isLoaded])

  const addPatient = (patient: Patient) => {
    setPatients((prev) => [...prev, patient])
  }

  const removePatient = (id: string) => {
    setPatients((prev) => prev.filter((p) => p.id !== id))
  }

  const clearPatients = () => {
    setPatients([])
  }

  // Calculate today's summary
  const today = new Date().toDateString()
  const todayPatients = patients.filter(
    (p) => new Date(p.timestamp).toDateString() === today
  )

  const todaySummary = {
    diabetes: todayPatients.filter(
      (p) => p.predictionType === "diabetes" || p.predictionType === "both"
    ).length,
    cardio: todayPatients.filter(
      (p) => p.predictionType === "cardio" || p.predictionType === "both"
    ).length,
    combined: todayPatients.filter((p) => p.predictionType === "both").length,
  }

  return (
    <PatientContext.Provider
      value={{
        patients,
        addPatient,
        removePatient,
        clearPatients,
        currentView,
        setCurrentView,
        todaySummary,
      }}
    >
      {children}
    </PatientContext.Provider>
  )
}

export function usePatients() {
  const context = useContext(PatientContext)
  if (context === undefined) {
    throw new Error("usePatients must be used within a PatientProvider")
  }
  return context
}
