"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { X, Calendar, Clock, User, Mail, Phone, MapPin, CheckCircle, AlertCircle, Sparkles } from "lucide-react"
import StepIndicator from "./step-indicator"
import { appointmentAPI } from "@/lib/api"

interface BookingModalProps {
  isOpen: boolean
  onClose: () => void
  onNotification: (type: "success" | "info" | "warning", message: string) => void
  appointments: any[]
  addAppointment: (appointment: any) => void
  availableSlots: { [key: string]: string[] }
}

interface FormData {
  patientName: string
  email: string
  phone: string
  address: string
  reason: string
}

export default function BookingModal({
  isOpen,
  onClose,
  onNotification,
  appointments,
  addAppointment,
  availableSlots,
}: BookingModalProps) {
  const [step, setStep] = useState(1)
  const [selectedDate, setSelectedDate] = useState("")
  const [selectedTime, setSelectedTime] = useState("")
  const [showSuccess, setShowSuccess] = useState(false)
  const [errors, setErrors] = useState<{ [key: string]: string }>({})
  const [bookedSlots, setBookedSlots] = useState<{ [key: string]: boolean }>({})

  useEffect(() => {
    if (isOpen) {
      const fetchBookedSlots = async () => {
        try {
          const slots = await appointmentAPI.getBookedSlots()
          setBookedSlots(slots)
        } catch (error) {
          console.error("[BookingModal] Error fetching booked slots:", error)
          setBookedSlots({})
        }
      }
      fetchBookedSlots()
    }
  }, [isOpen])

  const [formData, setFormData] = useState<FormData>({
    patientName: "",
    email: "",
    phone: "",
    address: "",
    reason: "",
  })

  if (!isOpen) return null

  const availableDates = Object.keys(availableSlots)
    .filter((date) => {
      const dateObj = new Date(date)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      return dateObj >= today
    })
    .sort()

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const validatePhone = (phone: string) => {
    const phoneRegex = /^[\d\s\-+()]+$/
    return phoneRegex.test(phone) && phone.replace(/\D/g, "").length >= 10
  }

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {}

    if (!formData.patientName.trim()) {
      newErrors.patientName = "Full name is required"
    }
    if (!validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address"
    }
    if (!validatePhone(formData.phone)) {
      newErrors.phone = "Please enter a valid phone number"
    }
    if (!formData.address.trim()) {
      newErrors.address = "Address is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleDateSelect = (date: string) => {
    setSelectedDate(date)
    setSelectedTime("")
    setStep(2)
  }

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time)
    setStep(3)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: "",
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) {
      return
    }

    try {
      const appointmentData = {
        ...formData,
        date: selectedDate,
        time: selectedTime,
      }

      await appointmentAPI.createAppointment(appointmentData)
      const slots = await appointmentAPI.getBookedSlots()
      setBookedSlots(slots)

      onNotification("success", `New appointment: ${formData.patientName} - ${selectedDate} at ${selectedTime}`)
      setShowSuccess(true)
      
      setTimeout(() => {
        resetModal()
      }, 3000)
    } catch (error) {
      onNotification("warning", "Error booking appointment. Please try again.")
    }
  }

  const resetModal = () => {
    setShowSuccess(false)
    setStep(1)
    setSelectedDate("")
    setSelectedTime("")
    setFormData({
      patientName: "",
      email: "",
      phone: "",
      address: "",
      reason: "",
    })
    setErrors({})
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-black/60 via-teal-900/20 to-blue-900/40 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-teal-100/20 animate-in zoom-in-95 duration-300">
        {/* Header with Gradient */}
        <div className="sticky top-0 bg-gradient-to-r from-teal-600 via-teal-500 to-blue-600 px-8 py-8 flex justify-between items-start rounded-t-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-32 translate-x-32"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-teal-300/20 rounded-full blur-2xl translate-y-24 -translate-x-24"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                <Sparkles className="text-white" size={24} />
              </div>
              <h2 className="text-3xl font-bold text-white">Book Your Appointment</h2>
            </div>
            <p className="text-teal-50 text-base mt-2">Schedule your consultation in 3 easy steps</p>
          </div>
          <button 
            onClick={onClose} 
            className="relative z-10 text-white hover:bg-white/20 p-3 rounded-full transition-all duration-300 hover:rotate-90"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-8">
          {showSuccess ? (
            <div className="text-center py-16 animate-in zoom-in duration-500">
              <div className="w-32 h-32 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce shadow-lg shadow-green-500/50">
                <CheckCircle className="text-white" size={64} />
              </div>
              <h3 className="text-4xl font-bold bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent mb-3">
                Appointment Confirmed!
              </h3>
              <p className="text-gray-600 mb-6 text-lg">Your appointment has been successfully booked.</p>
              <div className="bg-gradient-to-r from-teal-50 to-blue-50 p-6 rounded-2xl mb-6 border border-teal-200">
                <p className="text-gray-700 mb-3 text-lg">
                  <span className="font-semibold text-teal-700">Date:</span>{" "}
                  {new Date(selectedDate).toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
                <p className="text-gray-700 text-lg">
                  <span className="font-semibold text-teal-700">Time:</span> {selectedTime}
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                <Mail size={16} />
                <p>Confirmation email sent to {formData.email}</p>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-10 px-4">
                <div className="flex items-center flex-1">
                  <StepIndicator step={1} currentStep={step} label="Date" />
                  <div className="flex-1 h-1 mx-4 bg-gray-200 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-500 ${step >= 2 ? "bg-gradient-to-r from-teal-500 to-blue-500 w-full" : "bg-gray-200 w-0"}`} />
                  </div>
                </div>
                <div className="flex items-center flex-1">
                  <StepIndicator step={2} currentStep={step} label="Time" />
                  <div className="flex-1 h-1 mx-4 bg-gray-200 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-500 ${step >= 3 ? "bg-gradient-to-r from-teal-500 to-blue-500 w-full" : "bg-gray-200 w-0"}`} />
                  </div>
                </div>
                <StepIndicator step={3} currentStep={step} label="Details" />
              </div>

              {step === 1 && (
                <div className="animate-in fade-in slide-in-from-right-5 duration-300">
                  <h3 className="text-2xl font-semibold bg-gradient-to-r from-teal-700 to-blue-700 bg-clip-text text-transparent mb-6 flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-teal-100 to-blue-100 rounded-lg">
                      <Calendar className="text-teal-600" size={24} />
                    </div>
                    Select Your Preferred Date
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {availableDates.map((date) => {
                      const dateObj = new Date(date)
                      const dayName = dateObj.toLocaleDateString("en-US", { weekday: "short" })
                      const monthDay = dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric" })

                      return (
                        <button
                          key={date}
                          onClick={() => handleDateSelect(date)}
                          className="group p-5 border-2 border-gray-200 rounded-2xl hover:border-transparent hover:shadow-lg transition-all duration-300 text-center relative overflow-hidden bg-white hover:scale-105"
                        >
                          <div className="absolute inset-0 bg-gradient-to-br from-teal-500 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                          <div className="relative z-10">
                            <div className="text-sm text-gray-500 font-medium group-hover:text-white transition-colors">{dayName}</div>
                            <div className="text-xl font-bold text-gray-900 group-hover:text-white transition-colors mt-1">{monthDay}</div>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="animate-in fade-in slide-in-from-right-5 duration-300">
                  <button onClick={() => setStep(1)} className="text-teal-600 hover:text-teal-700 mb-6 flex items-center text-sm font-semibold transition-colors">
                    ← Back to dates
                  </button>
                  <h3 className="text-2xl font-semibold bg-gradient-to-r from-teal-700 to-blue-700 bg-clip-text text-transparent mb-6 flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-teal-100 to-blue-100 rounded-lg">
                      <Clock className="text-teal-600" size={24} />
                    </div>
                    Choose Your Time Slot
                  </h3>
                  <div className="bg-gradient-to-r from-teal-50 to-blue-50 p-4 rounded-xl mb-6 border border-teal-200">
                    <p className="text-gray-700 font-medium">
                      <span className="text-teal-700">Selected Date:</span> {new Date(selectedDate).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {availableSlots[selectedDate]?.map((time) => {
                      const isBooked = bookedSlots[`${selectedDate}-${time}`]
                      return (
                        <button
                          key={time}
                          onClick={() => !isBooked && handleTimeSelect(time)}
                          disabled={isBooked}
                          className={`group p-4 border-2 rounded-xl transition-all duration-300 text-center font-semibold relative overflow-hidden ${
                            isBooked ? "border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed" : "border-gray-200 hover:border-transparent hover:shadow-lg bg-white hover:scale-105"
                          }`}
                        >
                          {!isBooked && <div className="absolute inset-0 bg-gradient-to-br from-teal-500 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>}
                          <div className="relative z-10">
                            <div className={`text-base ${isBooked ? "" : "group-hover:text-white transition-colors"}`}>{time}</div>
                            {isBooked && <div className="text-xs mt-1 text-red-500">Booked</div>}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="animate-in fade-in slide-in-from-right-5 duration-300">
                  <button onClick={() => setStep(2)} className="text-teal-600 hover:text-teal-700 mb-6 flex items-center text-sm font-semibold transition-colors">
                    ← Back to times
                  </button>
                  <h3 className="text-2xl font-semibold bg-gradient-to-r from-teal-700 to-blue-700 bg-clip-text text-transparent mb-6">Your Information</h3>
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-xl mb-8 border-l-4 border-blue-600">
                    <p className="text-gray-700 font-medium">
                      <span className="text-blue-700 font-semibold">Appointment:</span> {new Date(selectedDate).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} at {selectedTime}
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                        <User size={16} className="text-teal-600" />
                        Full Name
                      </label>
                      <input
                        type="text"
                        name="patientName"
                        value={formData.patientName}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 bg-white border-2 rounded-xl text-sm focus:ring-0 focus:border-teal-500 transition ${errors.patientName ? "border-red-500" : "border-gray-200"}`}
                        placeholder="John Doe"
                      />
                      {errors.patientName && (
                        <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                          <AlertCircle size={12} />
                          {errors.patientName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                        <Mail size={16} className="text-teal-600" />
                        Email
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 bg-white border-2 rounded-xl text-sm focus:ring-0 focus:border-teal-500 transition ${errors.email ? "border-red-500" : "border-gray-200"}`}
                        placeholder="john@example.com"
                      />
                      {errors.email && (
                        <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                          <AlertCircle size={12} />
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                        <Phone size={16} className="text-teal-600" />
                        Phone
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 bg-white border-2 rounded-xl text-sm focus:ring-0 focus:border-teal-500 transition ${errors.phone ? "border-red-500" : "border-gray-200"}`}
                        placeholder="555-0123"
                      />
                      {errors.phone && (
                        <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                          <AlertCircle size={12} />
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                        <MapPin size={16} className="text-teal-600" />
                        Address
                      </label>
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 bg-white border-2 rounded-xl text-sm focus:ring-0 focus:border-teal-500 transition ${errors.address ? "border-red-500" : "border-gray-200"}`}
                        placeholder="123 Main Street"
                      />
                      {errors.address && (
                        <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                          <AlertCircle size={12} />
                          {errors.address}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Reason for Visit (Optional)</label>
                      <textarea
                        name="reason"
                        value={formData.reason}
                        onChange={handleInputChange}
                        rows={3}
                        className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl text-sm focus:ring-0 focus:border-teal-500 transition"
                        placeholder="Brief description..."
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-gradient-to-r from-teal-600 to-blue-600 text-white font-semibold py-4 rounded-xl hover:from-teal-700 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02] duration-300"
                    >
                      Confirm Appointment
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}