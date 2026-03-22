"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

export type UserRole = "staff" | "doctor"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  department?: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  signup: (data: SignupData) => Promise<{ success: boolean; error?: string }>
  logout: () => void
}

interface SignupData {
  email: string
  password: string
  name: string
  role: UserRole
  department?: string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const storedUser = localStorage.getItem("healthai_user")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const users = JSON.parse(localStorage.getItem("healthai_users") || "[]")
    const foundUser = users.find((u: User & { password: string }) => u.email === email && u.password === password)
    
    if (foundUser) {
      const { password: _, ...userWithoutPassword } = foundUser
      setUser(userWithoutPassword)
      localStorage.setItem("healthai_user", JSON.stringify(userWithoutPassword))
      return { success: true }
    }
    return { success: false, error: "Invalid email or password" }
  }

  const signup = async (data: SignupData): Promise<{ success: boolean; error?: string }> => {
    const users = JSON.parse(localStorage.getItem("healthai_users") || "[]")
    
    if (users.some((u: User) => u.email === data.email)) {
      return { success: false, error: "Email already exists" }
    }

    const newUser = {
      id: crypto.randomUUID(),
      email: data.email,
      password: data.password,
      name: data.name,
      role: data.role,
      department: data.department,
    }

    users.push(newUser)
    localStorage.setItem("healthai_users", JSON.stringify(users))

    const { password: _, ...userWithoutPassword } = newUser
    setUser(userWithoutPassword)
    localStorage.setItem("healthai_user", JSON.stringify(userWithoutPassword))
    
    return { success: true }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("healthai_user")
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
