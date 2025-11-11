"use client"

import { useState, useEffect } from "react"
import { Calendar, Save, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { scheduleAPI } from "@/lib/api"

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

export default function ScheduleManager() {
  const [scheduleMode, setScheduleMode] = useState<"weekly" | "specific">("weekly")
  const [selectedDays, setSelectedDays] = useState<string[]>([])
  const [workingHoursStart, setWorkingHoursStart] = useState("09:00")
  const [workingHoursEnd, setWorkingHoursEnd] = useState("16:30")
  const [specificDate, setSpecificDate] = useState("")
  const [specificSlots, setSpecificSlots] = useState<string[]>([])
  const [saveMessage, setSaveMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [customTimeSlot, setCustomTimeSlot] = useState("")

  // Load schedule from database on mount
  useEffect(() => {
    loadSchedule()
  }, [])

  const loadSchedule = async () => {
    try {
      setIsLoading(true)
      const schedule = await scheduleAPI.getSchedule()
      
      if (schedule) {
        setScheduleMode(schedule.scheduleMode || 'weekly')
        setSelectedDays(schedule.weeklyDays || [])
        setWorkingHoursStart(schedule.workingHoursStart || '09:00')
        setWorkingHoursEnd(schedule.workingHoursEnd || '16:30')
        setSpecificDate(schedule.specificDate || '')
        setSpecificSlots(schedule.specificSlots || [])
      }
    } catch (error) {
      console.error("[ScheduleManager] Error loading schedule:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const toggleDay = (day: string) => {
    setSelectedDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]))
  }

  const toggleSlot = (slot: string) => {
    setSpecificSlots((prev) => (prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]))
  }

  const addCustomTimeSlot = () => {
    if (customTimeSlot && !specificSlots.includes(customTimeSlot)) {
      setSpecificSlots((prev) => [...prev, customTimeSlot].sort())
      setCustomTimeSlot("")
    }
  }

  const removeTimeSlot = (slot: string) => {
    setSpecificSlots((prev) => prev.filter((s) => s !== slot))
  }

  const handleSaveSchedule = async () => {
    try {
      const scheduleData = {
        scheduleMode,
        weeklyDays: selectedDays,
        workingHoursStart,
        workingHoursEnd,
        specificDate: specificDate || null,
        specificSlots,
      }

      await scheduleAPI.saveSchedule(scheduleData)
      
      setSaveMessage("Schedule saved successfully!")
      setTimeout(() => setSaveMessage(""), 3000)
    } catch (error) {
      console.error("[ScheduleManager] Error saving schedule:", error)
      setSaveMessage("Error saving schedule. Please try again.")
      setTimeout(() => setSaveMessage(""), 3000)
    }
  }

  // Generate time options for dropdowns (30-minute intervals from 00:00 to 23:30)
  const generateTimeOptions = () => {
    const times = []
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const timeStr = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
        times.push(timeStr)
      }
    }
    return times
  }

  const timeOptions = generateTimeOptions()

  if (isLoading) {
    return (
      <Card className="mb-6 border-teal-200 bg-teal-50">
        <CardContent className="py-12 text-center">
          <p className="text-gray-600">Loading schedule...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="mb-6 border-teal-200 bg-teal-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-teal-900">
          <Calendar size={20} />
          Doctor Availability Manager
        </CardTitle>
        <CardDescription>Set your weekly schedule or configure specific dates with flexible time slots</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Schedule Mode Selection */}
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              value="weekly"
              checked={scheduleMode === "weekly"}
              onChange={(e) => setScheduleMode(e.target.value as "weekly")}
              className="w-4 h-4"
            />
            <span className="text-gray-700 font-medium">Weekly Schedule</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              value="specific"
              checked={scheduleMode === "specific"}
              onChange={(e) => setScheduleMode(e.target.value as "specific")}
              className="w-4 h-4"
            />
            <span className="text-gray-700 font-medium">Specific Date</span>
          </label>
        </div>

        {/* Weekly Schedule Section */}
        {scheduleMode === "weekly" && (
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Available Days</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {DAYS_OF_WEEK.map((day) => (
                  <button
                    key={day}
                    onClick={() => toggleDay(day)}
                    className={`p-3 rounded-lg border-2 transition font-medium text-sm ${
                      selectedDays.includes(day)
                        ? "border-teal-600 bg-teal-600 text-white"
                        : "border-gray-300 bg-white text-gray-700 hover:border-teal-400"
                    }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Start Time</label>
                <select
                  value={workingHoursStart}
                  onChange={(e) => setWorkingHoursStart(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                >
                  {timeOptions.map((time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">End Time</label>
                <select
                  value={workingHoursEnd}
                  onChange={(e) => setWorkingHoursEnd(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                >
                  {timeOptions.map((time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg text-sm text-gray-700">
              <strong>Note:</strong> The system will automatically generate 30-minute time slots between your start and end times.
            </div>
          </div>
        )}

        {/* Specific Date Section */}
        {scheduleMode === "specific" && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Date</label>
              <input
                type="date"
                value={specificDate}
                onChange={(e) => setSpecificDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Available Time Slots</h3>
              
              {/* Add custom time slot */}
              <div className="flex gap-2 mb-3">
                <input
                  type="time"
                  value={customTimeSlot}
                  onChange={(e) => setCustomTimeSlot(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                />
                <Button
                  onClick={addCustomTimeSlot}
                  className="bg-teal-600 hover:bg-teal-700 text-white"
                >
                  <Plus size={18} />
                  Add Slot
                </Button>
              </div>

              {/* Display added slots */}
              {specificSlots.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                  {specificSlots.map((slot) => (
                    <div
                      key={slot}
                      className="flex items-center justify-between p-2 bg-teal-100 border-2 border-teal-600 rounded-lg"
                    >
                      <span className="font-medium text-sm text-teal-900">{slot}</span>
                      <button
                        onClick={() => removeTimeSlot(slot)}
                        className="text-red-600 hover:text-red-800 ml-2"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-gray-500 bg-gray-50 rounded-lg">
                  No time slots added yet. Use the form above to add slots.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Save Button */}
        <div className="flex items-center gap-3 pt-4 border-t border-teal-200">
          <Button
            onClick={handleSaveSchedule}
            className="bg-teal-600 hover:bg-teal-700 text-white flex items-center gap-2"
          >
            <Save size={18} />
            Save Schedule to Database
          </Button>
          {saveMessage && (
            <span
              className={`font-medium ${
                saveMessage.includes("Error") ? "text-red-700" : "text-teal-700"
              }`}
            >
              {saveMessage}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}