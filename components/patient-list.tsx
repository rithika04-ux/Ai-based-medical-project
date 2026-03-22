"use client"

import { useState } from "react"
import { Search, Trash2, Users, Droplets, Heart, Filter, Eye, SortAsc, SortDesc, X } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { usePatients, type Patient } from "@/contexts/patient-context"
import { PatientDetail } from "@/components/patient-detail"
import { ExportTools } from "@/components/export-tools"

export function PatientList() {
  const { patients, removePatient, clearPatients } = usePatients()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const [sortBy, setSortBy] = useState<"date" | "name" | "diabetesRisk" | "cardioRisk">("date")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")
  const [filters, setFilters] = useState({
    riskLevels: [] as string[],
    assessmentTypes: [] as string[],
    genders: [] as string[],
  })

  const getRiskLevel = (risk: number) => {
    if (risk > 70) return { label: "High", variant: "destructive" as const, level: "high" }
    if (risk > 40) return { label: "Moderate", variant: "secondary" as const, level: "moderate" }
    return { label: "Low", variant: "outline" as const, level: "low" }
  }

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  // Apply filters
  let filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Risk level filter
  if (filters.riskLevels.length > 0) {
    filteredPatients = filteredPatients.filter(patient => {
      const diabetesLevel = getRiskLevel(patient.diabetesRisk).level
      const cardioLevel = getRiskLevel(patient.cardioRisk).level
      return filters.riskLevels.includes(diabetesLevel) || filters.riskLevels.includes(cardioLevel)
    })
  }

  // Assessment type filter
  if (filters.assessmentTypes.length > 0) {
    filteredPatients = filteredPatients.filter(patient => 
      filters.assessmentTypes.includes(patient.predictionType)
    )
  }

  // Gender filter
  if (filters.genders.length > 0) {
    filteredPatients = filteredPatients.filter(patient => 
      filters.genders.includes(patient.gender.toLowerCase())
    )
  }

  // Sort patients
  filteredPatients = [...filteredPatients].sort((a, b) => {
    let comparison = 0
    switch (sortBy) {
      case "date":
        comparison = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        break
      case "name":
        comparison = a.name.localeCompare(b.name)
        break
      case "diabetesRisk":
        comparison = a.diabetesRisk - b.diabetesRisk
        break
      case "cardioRisk":
        comparison = a.cardioRisk - b.cardioRisk
        break
    }
    return sortOrder === "asc" ? comparison : -comparison
  })

  const toggleFilter = (category: "riskLevels" | "assessmentTypes" | "genders", value: string) => {
    setFilters(prev => ({
      ...prev,
      [category]: prev[category].includes(value)
        ? prev[category].filter(v => v !== value)
        : [...prev[category], value]
    }))
  }

  const clearFilters = () => {
    setFilters({
      riskLevels: [],
      assessmentTypes: [],
      genders: [],
    })
  }

  const hasActiveFilters = filters.riskLevels.length > 0 || filters.assessmentTypes.length > 0 || filters.genders.length > 0

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle>Patient Records</CardTitle>
              <CardDescription>
                {patients.length} patient{patients.length !== 1 ? "s" : ""} in database
                {filteredPatients.length !== patients.length && ` (${filteredPatients.length} shown)`}
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search patients..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 w-full sm:w-64"
                />
              </div>
              
              {/* Filters */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="relative">
                    <Filter className="mr-2 h-4 w-4" />
                    Filter
                    {hasActiveFilters && (
                      <Badge variant="secondary" className="ml-2 h-5 px-1.5">
                        {filters.riskLevels.length + filters.assessmentTypes.length + filters.genders.length}
                      </Badge>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Risk Level</DropdownMenuLabel>
                  <DropdownMenuCheckboxItem
                    checked={filters.riskLevels.includes("high")}
                    onCheckedChange={() => toggleFilter("riskLevels", "high")}
                  >
                    High Risk
                  </DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem
                    checked={filters.riskLevels.includes("moderate")}
                    onCheckedChange={() => toggleFilter("riskLevels", "moderate")}
                  >
                    Moderate Risk
                  </DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem
                    checked={filters.riskLevels.includes("low")}
                    onCheckedChange={() => toggleFilter("riskLevels", "low")}
                  >
                    Low Risk
                  </DropdownMenuCheckboxItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>Assessment Type</DropdownMenuLabel>
                  <DropdownMenuCheckboxItem
                    checked={filters.assessmentTypes.includes("diabetes")}
                    onCheckedChange={() => toggleFilter("assessmentTypes", "diabetes")}
                  >
                    Diabetes Only
                  </DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem
                    checked={filters.assessmentTypes.includes("cardio")}
                    onCheckedChange={() => toggleFilter("assessmentTypes", "cardio")}
                  >
                    Cardio Only
                  </DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem
                    checked={filters.assessmentTypes.includes("both")}
                    onCheckedChange={() => toggleFilter("assessmentTypes", "both")}
                  >
                    Combined
                  </DropdownMenuCheckboxItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>Gender</DropdownMenuLabel>
                  <DropdownMenuCheckboxItem
                    checked={filters.genders.includes("male")}
                    onCheckedChange={() => toggleFilter("genders", "male")}
                  >
                    Male
                  </DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem
                    checked={filters.genders.includes("female")}
                    onCheckedChange={() => toggleFilter("genders", "female")}
                  >
                    Female
                  </DropdownMenuCheckboxItem>
                  {hasActiveFilters && (
                    <>
                      <DropdownMenuSeparator />
                      <Button variant="ghost" size="sm" className="w-full" onClick={clearFilters}>
                        <X className="mr-2 h-4 w-4" />
                        Clear Filters
                      </Button>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Sort */}
              <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date">Date</SelectItem>
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="diabetesRisk">Diabetes Risk</SelectItem>
                  <SelectItem value="cardioRisk">Cardio Risk</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                size="icon"
                onClick={() => setSortOrder(prev => prev === "asc" ? "desc" : "asc")}
              >
                {sortOrder === "asc" ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />}
              </Button>

              <ExportTools filteredPatients={filteredPatients} />

              {patients.length > 0 && (
                <Button variant="outline" size="sm" onClick={clearPatients}>
                  Clear All
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {patients.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
                <Users className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2">No Patients Yet</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Patient records will appear here after you enter patient data and run predictions.
              </p>
            </div>
          ) : filteredPatients.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-muted-foreground">No patients match your search or filters.</p>
              {hasActiveFilters && (
                <Button variant="link" onClick={clearFilters} className="mt-2">
                  Clear filters
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPatients.map((patient) => (
                <div
                  key={patient.id}
                  className="flex flex-col gap-4 p-4 rounded-xl border border-border bg-card hover:bg-muted/30 transition-colors cursor-pointer sm:flex-row sm:items-center sm:justify-between"
                  onClick={() => setSelectedPatient(patient)}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-medium flex-shrink-0">
                      {patient.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{patient.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {patient.age} yrs, {patient.gender} | {formatDate(patient.timestamp)}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <Badge variant="outline" className="capitalize text-xs">
                      {patient.predictionType}
                    </Badge>
                    <div className="flex items-center gap-2">
                      <Droplets className="h-3.5 w-3.5 text-chart-1" />
                      <span className="text-xs text-muted-foreground">Diabetes:</span>
                      <Badge variant={getRiskLevel(patient.diabetesRisk).variant} className="text-xs">
                        {patient.diabetesRisk}%
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Heart className="h-3.5 w-3.5 text-chart-5" />
                      <span className="text-xs text-muted-foreground">Cardio:</span>
                      <Badge variant={getRiskLevel(patient.cardioRisk).variant} className="text-xs">
                        {patient.cardioRisk}%
                      </Badge>
                    </div>
                    <div className="w-24 hidden sm:block">
                      <Progress 
                        value={Math.max(patient.diabetesRisk, patient.cardioRisk)} 
                        className="h-1.5"
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedPatient(patient)
                      }}
                      className="text-muted-foreground hover:text-primary"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation()
                        removePatient(patient.id)
                      }}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {selectedPatient && (
        <PatientDetail
          patient={selectedPatient}
          onClose={() => setSelectedPatient(null)}
        />
      )}
    </>
  )
}
