"use client"

import { useState, useEffect } from "react"
import AdminDashboard from "@/components/admin-dashboard"
import NotificationCenter from "@/components/notification-center"
import { appointmentAPI } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Home, Menu, X, Calendar, MessageSquare, Settings, BarChart3, Bell } from "lucide-react"
import Link from "next/link"

export default function AdminPage() {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false)
  const [appointments, setAppointments] = useState<any[]>([])
  const [isLoadingAppointments, setIsLoadingAppointments] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [notifications, setNotifications] = useState<
    Array<{
      id: string
      type: "success" | "info" | "warning"
      message: string
      timestamp: number
    }>
  >([])

  // Auto-refresh appointments every 30 seconds
  useEffect(() => {
    if (isAdminLoggedIn) {
      fetchAppointmentsFromDB()
      
      const interval = setInterval(() => {
        console.log("[Admin] Auto-refreshing appointments...")
        fetchAppointmentsFromDB()
      }, 30000) // 30 seconds

      return () => clearInterval(interval)
    }
  }, [isAdminLoggedIn])

  const fetchAppointmentsFromDB = async () => {
    try {
      setIsLoadingAppointments(true)
      const dbAppointments = await appointmentAPI.getAppointments()
      if (dbAppointments && Array.isArray(dbAppointments) && dbAppointments.length > 0) {
        console.log("[Admin] Database appointments loaded:", dbAppointments)
        const mappedAppointments = dbAppointments.map((apt: any) => ({
          id: apt.id,
          patientName: apt.patientName,
          email: apt.email,
          phone: apt.phone,
          address: apt.address,
          date: apt.appointmentDate,
          time: apt.appointmentTime,
          reason: apt.reason,
          status: apt.status || "confirmed",
          createdAt: apt.createdAt,
        }))
        
        // Check for new appointments
        if (appointments.length > 0 && mappedAppointments.length > appointments.length) {
          const newCount = mappedAppointments.length - appointments.length
          addNotification("info", `${newCount} new appointment${newCount > 1 ? 's' : ''} received!`)
        }
        
        setAppointments(mappedAppointments)
      } else {
        console.log("[Admin] No appointments in database")
        setAppointments([])
      }
    } catch (error) {
      console.error("[Admin] Error loading appointments:", error)
      setAppointments([])
    } finally {
      setIsLoadingAppointments(false)
    }
  }

  const addNotification = (type: "success" | "info" | "warning", message: string) => {
    const id = Date.now().toString()
    setNotifications((prev) => [...prev, { id, type, message, timestamp: Date.now() }])
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id))
    }, 5000)
  }

  const updateAppointmentStatus = async (id: number, status: string) => {
    try {
      await appointmentAPI.updateAppointmentStatus(id, status)
      await fetchAppointmentsFromDB()
      const statusLabel = status.charAt(0).toUpperCase() + status.slice(1)
      addNotification("info", `Appointment status updated to ${statusLabel}`)
    } catch (error) {
      console.error("[Admin] Error updating appointment:", error)
      addNotification("warning", "Error updating appointment")
    }
  }

  const deleteAppointment = async (id: number) => {
    try {
      await appointmentAPI.deleteAppointment(id)
      await fetchAppointmentsFromDB()
      addNotification("warning", "Appointment deleted")
    } catch (error) {
      console.error("[Admin] Error deleting appointment:", error)
      addNotification("warning", "Error deleting appointment")
    }
  }

  const handleLogout = () => {
    setIsAdminLoggedIn(false)
    addNotification("info", "Logged out successfully")
  }

  if (!isAdminLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <NotificationCenter notifications={notifications} />
        <AdminDashboard
          appointments={appointments}
          updateAppointmentStatus={updateAppointmentStatus}
          deleteAppointment={deleteAppointment}
          isLoggedIn={isAdminLoggedIn}
          setIsLoggedIn={setIsAdminLoggedIn}
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <NotificationCenter notifications={notifications} />
      
      {/* Top Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Title */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-teal-600 to-blue-600 rounded-lg flex items-center justify-center">
                  <Calendar className="text-white" size={20} />
                </div>
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent">
                    Admin Dashboard
                  </h1>
                  <p className="text-xs text-gray-500">Dr. Fatima Bennani</p>
                </div>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-2">
              <Link href="/">
                <Button
                  variant="ghost"
                  className="flex items-center gap-2 hover:bg-teal-50 text-gray-700"
                >
                  <Home size={18} />
                  Home
                </Button>
              </Link>
              
              <Button
                variant="ghost"
                className="flex items-center gap-2 hover:bg-teal-50 text-gray-700"
              >
                <Calendar size={18} />
                Appointments
                {appointments.length > 0 && (
                  <span className="ml-1 px-2 py-0.5 bg-teal-100 text-teal-700 text-xs font-semibold rounded-full">
                    {appointments.length}
                  </span>
                )}
              </Button>

              <Button
                variant="ghost"
                className="flex items-center gap-2 hover:bg-teal-50 text-gray-700"
              >
                <MessageSquare size={18} />
                Messages
              </Button>

              <Button
                variant="ghost"
                className="flex items-center gap-2 hover:bg-teal-50 text-gray-700"
              >
                <BarChart3 size={18} />
                Analytics
              </Button>

              <Button
                variant="ghost"
                className="flex items-center gap-2 hover:bg-teal-50 text-gray-700"
              >
                <Settings size={18} />
                Settings
              </Button>

              <div className="ml-4 flex items-center gap-3 pl-4 border-l border-gray-200">
                <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <Bell size={20} className="text-gray-600" />
                  {notifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                      {notifications.length}
                    </span>
                  )}
                </button>

                <Button
                  onClick={handleLogout}
                  className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white"
                >
                  Logout
                </Button>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="md:hidden pb-4 space-y-2 animate-in slide-in-from-top-5 duration-300">
              <Link href="/" className="block">
                <Button
                  variant="ghost"
                  className="w-full justify-start flex items-center gap-2 hover:bg-teal-50"
                >
                  <Home size={18} />
                  Home
                </Button>
              </Link>
              
              <Button
                variant="ghost"
                className="w-full justify-start flex items-center gap-2 hover:bg-teal-50"
              >
                <Calendar size={18} />
                Appointments
                {appointments.length > 0 && (
                  <span className="ml-2 px-2 py-0.5 bg-teal-100 text-teal-700 text-xs font-semibold rounded-full">
                    {appointments.length}
                  </span>
                )}
              </Button>

              <Button
                variant="ghost"
                className="w-full justify-start flex items-center gap-2 hover:bg-teal-50"
              >
                <MessageSquare size={18} />
                Messages
              </Button>

              <Button
                variant="ghost"
                className="w-full justify-start flex items-center gap-2 hover:bg-teal-50"
              >
                <BarChart3 size={18} />
                Analytics
              </Button>

              <Button
                variant="ghost"
                className="w-full justify-start flex items-center gap-2 hover:bg-teal-50"
              >
                <Settings size={18} />
                Settings
              </Button>

              <Button
                onClick={handleLogout}
                className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white mt-4"
              >
                Logout
              </Button>
            </div>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <AdminDashboard
        appointments={appointments}
        updateAppointmentStatus={updateAppointmentStatus}
        deleteAppointment={deleteAppointment}
        isLoggedIn={isAdminLoggedIn}
        setIsLoggedIn={setIsAdminLoggedIn}
      />
    </div>
  )
}