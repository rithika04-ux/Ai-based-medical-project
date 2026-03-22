"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { usePatients } from "@/contexts/patient-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  ArrowLeft, 
  User, 
  Mail, 
  Phone, 
  Building2, 
  Stethoscope, 
  Users, 
  Calendar,
  Activity,
  Heart,
  Droplets,
  Save,
  Check,
  Award,
  Clock,
  FileText
} from "lucide-react"

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const { patients, todaySummary } = usePatients()
  const router = useRouter()
  const [saved, setSaved] = useState(false)
  
  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
    department: user?.role === "doctor" ? "Cardiology" : "Patient Management",
    specialization: user?.role === "doctor" ? "Internal Medicine" : "",
    employeeId: `EMP-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
  })

  const handleSave = () => {
    if (updateUser && user) {
      updateUser({ ...user, name: profileData.name, email: profileData.email })
    }
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (!user) {
    router.push("/login")
    return null
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  // Calculate statistics
  const totalAssessments = patients.length
  const highRiskPatients = patients.filter(p => p.diabetesRisk > 70 || p.cardioRisk > 70).length
  const todayAssessments = todaySummary.diabetes + todaySummary.cardio + todaySummary.combined
  const avgDiabetesRisk = patients.length > 0 
    ? Math.round(patients.reduce((sum, p) => sum + p.diabetesRisk, 0) / patients.length) 
    : 0
  const avgCardioRisk = patients.length > 0 
    ? Math.round(patients.reduce((sum, p) => sum + p.cardioRisk, 0) / patients.length) 
    : 0

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push("/dashboard")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Profile</h1>
          <p className="text-muted-foreground">View and manage your profile information</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile Card */}
        <Card className="lg:col-span-1">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center">
              <Avatar className="h-24 w-24 mb-4">
                <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <h2 className="text-xl font-semibold text-foreground">{user.name}</h2>
              <p className="text-sm text-muted-foreground">{user.email}</p>
              <Badge 
                variant="secondary" 
                className={`mt-2 ${user.role === "doctor" ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"}`}
              >
                {user.role === "doctor" ? (
                  <><Stethoscope className="mr-1 h-3 w-3" /> Doctor</>
                ) : (
                  <><Users className="mr-1 h-3 w-3" /> Hospital Staff</>
                )}
              </Badge>
              
              <div className="w-full mt-6 pt-6 border-t space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Employee ID</span>
                  <span className="font-medium text-foreground">{profileData.employeeId}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Department</span>
                  <span className="font-medium text-foreground">{profileData.department}</span>
                </div>
                {user.role === "doctor" && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Specialization</span>
                    <span className="font-medium text-foreground">{profileData.specialization}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Member Since</span>
                  <span className="font-medium text-foreground">March 2026</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="info" className="space-y-6">
            <TabsList>
              <TabsTrigger value="info" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Information
              </TabsTrigger>
              <TabsTrigger value="stats" className="flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Statistics
              </TabsTrigger>
              <TabsTrigger value="activity" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Activity
              </TabsTrigger>
            </TabsList>

            <TabsContent value="info" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                  <CardDescription>Update your personal details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input 
                          id="name" 
                          value={profileData.name}
                          onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                          className="pl-9"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input 
                          id="email" 
                          type="email"
                          value={profileData.email}
                          onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
                          className="pl-9"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input 
                          id="phone" 
                          placeholder="+1 (555) 000-0000"
                          value={profileData.phone}
                          onChange={(e) => setProfileData(prev => ({ ...prev, phone: e.target.value }))}
                          className="pl-9"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="department">Department</Label>
                      <div className="relative">
                        <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input 
                          id="department" 
                          value={profileData.department}
                          onChange={(e) => setProfileData(prev => ({ ...prev, department: e.target.value }))}
                          className="pl-9"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4">
                    <Button onClick={handleSave} className="min-w-[120px]">
                      {saved ? (
                        <>
                          <Check className="mr-2 h-4 w-4" />
                          Saved
                        </>
                      ) : (
                        <>
                          <Save className="mr-2 h-4 w-4" />
                          Save Changes
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="stats" className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                        <FileText className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Total Assessments</p>
                        <p className="text-2xl font-bold text-foreground">{totalAssessments}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
                        <Activity className="h-6 w-6 text-destructive" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">High-Risk Patients</p>
                        <p className="text-2xl font-bold text-foreground">{highRiskPatients}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-chart-1/10">
                        <Droplets className="h-6 w-6 text-chart-1" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Avg Diabetes Risk</p>
                        <p className="text-2xl font-bold text-foreground">{avgDiabetesRisk}%</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-chart-5/10">
                        <Heart className="h-6 w-6 text-chart-5" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Avg Cardio Risk</p>
                        <p className="text-2xl font-bold text-foreground">{avgCardioRisk}%</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-chart-4" />
                    Today&apos;s Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-chart-1/10">
                      <Droplets className="h-5 w-5 text-chart-1" />
                      <div>
                        <p className="text-xs text-muted-foreground">Diabetes</p>
                        <p className="text-lg font-semibold text-foreground">{todaySummary.diabetes}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-chart-5/10">
                      <Heart className="h-5 w-5 text-chart-5" />
                      <div>
                        <p className="text-xs text-muted-foreground">Cardio</p>
                        <p className="text-lg font-semibold text-foreground">{todaySummary.cardio}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/10">
                      <Activity className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Combined</p>
                        <p className="text-lg font-semibold text-foreground">{todaySummary.combined}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="activity" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Your recent actions in the system</CardDescription>
                </CardHeader>
                <CardContent>
                  {patients.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <Clock className="h-12 w-12 text-muted-foreground mb-3" />
                      <p className="text-sm text-muted-foreground">No recent activity</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {patients.slice(0, 5).map((patient) => (
                        <div key={patient.id} className="flex items-center gap-4 p-3 rounded-lg border">
                          <div className={`flex h-10 w-10 items-center justify-center rounded-full ${
                            patient.predictionType === "diabetes" 
                              ? "bg-chart-1/10 text-chart-1" 
                              : patient.predictionType === "cardio"
                              ? "bg-chart-5/10 text-chart-5"
                              : "bg-primary/10 text-primary"
                          }`}>
                            {patient.predictionType === "diabetes" ? (
                              <Droplets className="h-5 w-5" />
                            ) : patient.predictionType === "cardio" ? (
                              <Heart className="h-5 w-5" />
                            ) : (
                              <Activity className="h-5 w-5" />
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-foreground">Assessed {patient.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {patient.predictionType === "both" ? "Combined" : patient.predictionType} assessment
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium text-foreground">
                              {new Date(patient.timestamp).toLocaleDateString()}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(patient.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
