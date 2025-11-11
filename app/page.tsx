"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  CheckCircle, Star, Sparkles, Shield, Users, MapPin, Phone, ClockIcon, 
  Menu, X, Home, Award, Stethoscope, Heart, Calendar as CalendarIcon
} from "lucide-react"
import BookingModal from "@/components/booking-modal"
import LanguageSelector from "@/components/language-selector"
import NotificationCenter from "@/components/notification-center"
import ContactForm from "@/components/contact-form"
import { translations, type Language, getLanguageDir } from "@/lib/i18n"
import { appointmentAPI, scheduleAPI } from "@/lib/api"
import Link from "next/link"

export default function LandingPage() {
  const router = useRouter()
  const [language, setLanguage] = useState<Language>("fr")
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [appointments, setAppointments] = useState<any[]>([])
  const [notifications, setNotifications] = useState<
    Array<{
      id: string
      type: "success" | "info" | "warning"
      message: string
      timestamp: number
    }>
  >([])
  const [availableSlots, setAvailableSlots] = useState<{ [key: string]: string[] }>({})
  const [isLoadingSlots, setIsLoadingSlots] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const t = translations[language]
  const dir = getLanguageDir(language)

  useEffect(() => {
    localStorage.setItem("preferredLanguage", language)
    document.documentElement.dir = dir
  }, [language, dir])

  // Load available slots from API
  useEffect(() => {
    const loadAvailableSlots = async () => {
      try {
        setIsLoadingSlots(true)
        const slots = await scheduleAPI.getAvailableSlots()
        console.log("[Landing] Available slots loaded:", slots)
        setAvailableSlots(slots)
      } catch (error) {
        console.error("[Landing] Error loading available slots:", error)
      } finally {
        setIsLoadingSlots(false)
      }
    }

    loadAvailableSlots()
  }, [])

  const addNotification = (type: "success" | "info" | "warning", message: string) => {
    const id = Date.now().toString()
    setNotifications((prev) => [...prev, { id, type, message, timestamp: Date.now() }])
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id))
    }, 3000)
  }

  const addAppointment = async (appointment: any) => {
    try {
      const dbAppointments = await appointmentAPI.getAppointments()
      if (dbAppointments && Array.isArray(dbAppointments)) {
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
        setAppointments(mappedAppointments)
      }
      
      // Reload available slots after booking
      const slots = await scheduleAPI.getAvailableSlots()
      setAvailableSlots(slots)
      
      addNotification("success", `Appointment booked for ${appointment.patientName}!`)
    } catch (error) {
      console.error("[Landing] Error updating appointments after booking:", error)
    }
  }

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId)
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" })
      setMobileMenuOpen(false)
    }
  }

  const services = [
    { 
      name: t.services.acne, 
      description: "Advanced treatments for all acne types",
      icon: "✨"
    },
    { 
      name: t.services.antiaging, 
      description: "Botox, fillers, and skin rejuvenation",
      icon: "💫"
    },
    { 
      name: t.services.cancer, 
      description: "Comprehensive skin analysis and prevention",
      icon: "🔬"
    },
    { 
      name: t.services.eczema, 
      description: "Specialized care for chronic conditions",
      icon: "🩺"
    },
    { 
      name: t.services.hair, 
      description: "Solutions for all hair loss concerns",
      icon: "💆"
    },
    { 
      name: t.services.laser, 
      description: "Cutting-edge laser treatments",
      icon: "⚡"
    },
  ]

  const testimonials = [
    {
      name: "Hassan Rachid",
      role: "Patient",
      text:
        language === "fr"
          ? "Professionnelle, compétente et vraiment soucieuse de ses patients."
          : language === "ar"
            ? "محترفة وماهرة ومهتمة حقًا برفاهية مرضاها."
            : "Professional, knowledgeable, and genuinely cares about her patients.",
      rating: 5,
    },
    {
      name: "Layla Mourad",
      role: "Patient",
      text:
        language === "fr"
          ? "La meilleure dermatologue que j'ai jamais vue. Des résultats incroyables!"
          : language === "ar"
            ? "أفضل طبيبة جلدية رأيتها على الإطلاق. نتائج رائعة!"
            : "The best dermatologist I've ever seen. Incredible results!",
      rating: 5,
    },
  ]

  return (
    <div className={dir === "rtl" ? "rtl" : "ltr"}>
      <NotificationCenter notifications={notifications} />

      <BookingModal
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        onNotification={addNotification}
        appointments={appointments}
        addAppointment={addAppointment}
        availableSlots={availableSlots}
      />

      <main className="overflow-hidden">
        {/* Header with Modern Navigation */}
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 border-b shadow-sm">
          <div className="px-4 py-4 max-w-7xl mx-auto">
            <div className="flex justify-between items-center">
              {/* Logo */}
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-teal-600 to-blue-600 rounded-xl flex items-center justify-center">
                  <Heart className="text-white" size={24} />
                </div>
                <div>
                  <div className="text-xl font-bold bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent">
                    Dr. Fatima Bennani
                  </div>
                  <div className="text-xs text-gray-500">Dermatology Specialist</div>
                </div>
              </div>

              {/* Desktop Navigation */}
              <nav className="hidden lg:flex items-center gap-1">
                <Button
                  variant="ghost"
                  onClick={() => scrollToSection("home")}
                  className="flex items-center gap-2 hover:bg-teal-50 text-gray-700"
                >
                  <Home size={16} />
                  {t.nav.home || "Home"}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => scrollToSection("about")}
                  className="flex items-center gap-2 hover:bg-teal-50 text-gray-700"
                >
                  <Award size={16} />
                  {t.nav.about}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => scrollToSection("services")}
                  className="flex items-center gap-2 hover:bg-teal-50 text-gray-700"
                >
                  <Stethoscope size={16} />
                  {t.nav.services}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => scrollToSection("testimonials")}
                  className="flex items-center gap-2 hover:bg-teal-50 text-gray-700"
                >
                  <Star size={16} />
                  Testimonials
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => scrollToSection("contact")}
                  className="flex items-center gap-2 hover:bg-teal-50 text-gray-700"
                >
                  <Phone size={16} />
                  {t.nav.contact}
                </Button>
              </nav>

              {/* Right Side Actions */}
              <div className="flex items-center gap-3">
                <LanguageSelector currentLanguage={language} onLanguageChange={setLanguage} />
                
                <Button
                  onClick={() => setShowBookingModal(true)}
                  disabled={isLoadingSlots}
                  className="hidden md:flex bg-gradient-to-r from-teal-600 to-blue-600 hover:from-teal-700 hover:to-blue-700 text-white items-center gap-2"
                >
                  <CalendarIcon size={18} />
                  {isLoadingSlots ? "Loading..." : "Book Now"}
                </Button>

                {/* Mobile Menu Button */}
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
              </div>
            </div>

            {/* Mobile Navigation */}
            {mobileMenuOpen && (
              <div className="lg:hidden mt-4 pb-4 space-y-2 animate-in slide-in-from-top-5 duration-300">
                <Button
                  variant="ghost"
                  onClick={() => scrollToSection("home")}
                  className="w-full justify-start flex items-center gap-2 hover:bg-teal-50"
                >
                  <Home size={16} />
                  {t.nav.home || "Home"}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => scrollToSection("about")}
                  className="w-full justify-start flex items-center gap-2 hover:bg-teal-50"
                >
                  <Award size={16} />
                  {t.nav.about}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => scrollToSection("services")}
                  className="w-full justify-start flex items-center gap-2 hover:bg-teal-50"
                >
                  <Stethoscope size={16} />
                  {t.nav.services}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => scrollToSection("testimonials")}
                  className="w-full justify-start flex items-center gap-2 hover:bg-teal-50"
                >
                  <Star size={16} />
                  Testimonials
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => scrollToSection("contact")}
                  className="w-full justify-start flex items-center gap-2 hover:bg-teal-50"
                >
                  <Phone size={16} />
                  {t.nav.contact}
                </Button>
                <Button
                  onClick={() => setShowBookingModal(true)}
                  disabled={isLoadingSlots}
                  className="w-full bg-gradient-to-r from-teal-600 to-blue-600 hover:from-teal-700 hover:to-blue-700 text-white flex items-center justify-center gap-2 mt-4"
                >
                  <CalendarIcon size={18} />
                  {isLoadingSlots ? "Loading..." : "Book Appointment"}
                </Button>
              </div>
            )}
          </div>
        </header>

        {/* Hero Section */}
        <section id="home" className="relative px-4 pt-20 pb-24 md:pt-32 md:pb-40 bg-gradient-to-br from-teal-50 via-white to-blue-50">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-12 md:grid-cols-2 md:gap-16 items-center">
              <div className="space-y-8">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-teal-100 to-blue-100 rounded-full text-teal-700 font-semibold text-sm">
                    <Sparkles size={16} />
                    Board-Certified Dermatologist
                  </div>
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight text-pretty">
                    {t.hero.title}
                  </h1>
                  <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">{t.hero.subtitle}</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Button
                    onClick={() => setShowBookingModal(true)}
                    disabled={isLoadingSlots}
                    size="lg"
                    className="bg-gradient-to-r from-teal-600 to-blue-600 hover:from-teal-700 hover:to-blue-700 text-white h-14 text-lg px-8 shadow-lg hover:shadow-xl transition-all"
                  >
                    {isLoadingSlots ? "Loading..." : t.hero.cta}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="lg" 
                    onClick={() => scrollToSection("about")}
                    className="h-14 text-lg px-8 border-2 border-teal-200 hover:bg-teal-50"
                  >
                    {t.nav.about}
                  </Button>
                </div>

                <div className="flex gap-8 pt-4">
                  <div className="flex flex-col">
                    <span className="text-3xl font-bold bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent">15+</span>
                    <span className="text-sm text-muted-foreground">{t.hero.years}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-3xl font-bold bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent">5000+</span>
                    <span className="text-sm text-muted-foreground">{t.hero.patients}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-3xl font-bold bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent">98%</span>
                    <span className="text-sm text-muted-foreground">{t.hero.rating}</span>
                  </div>
                </div>
              </div>

              <div className="relative h-96 md:h-full min-h-96 rounded-3xl overflow-hidden bg-gradient-to-br from-teal-200 to-blue-200 shadow-2xl">
                <img
                  src="/professional-female-dermatologist-in-clinic.jpg"
                  alt="Dr. Fatima Bennani"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="px-4 py-16 md:py-24 bg-white">
          <div className="mx-auto max-w-4xl">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{t.about.title}</h2>
              <p className="text-lg text-muted-foreground">{t.about.subtitle}</p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-12">
              <Card className="border-0 bg-gradient-to-br from-teal-50 to-teal-100 hover:shadow-xl transition-shadow">
                <CardHeader className="text-center">
                  <Shield className="w-12 h-12 text-teal-600 mx-auto mb-2" />
                  <CardTitle className="text-lg">{t.about.certified}</CardTitle>
                </CardHeader>
              </Card>

              <Card className="border-0 bg-gradient-to-br from-blue-50 to-blue-100 hover:shadow-xl transition-shadow">
                <CardHeader className="text-center">
                  <Sparkles className="w-12 h-12 text-blue-600 mx-auto mb-2" />
                  <CardTitle className="text-lg">{t.about.technology}</CardTitle>
                </CardHeader>
              </Card>

              <Card className="border-0 bg-gradient-to-br from-indigo-50 to-indigo-100 hover:shadow-xl transition-shadow">
                <CardHeader className="text-center">
                  <Users className="w-12 h-12 text-indigo-600 mx-auto mb-2" />
                  <CardTitle className="text-lg">{t.about.care}</CardTitle>
                </CardHeader>
              </Card>
            </div>

            <div className="p-8 bg-gradient-to-r from-teal-50 to-blue-50 rounded-2xl shadow-lg">
              <p className="text-lg text-foreground leading-relaxed">{t.about.description}</p>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section id="services" className="px-4 py-16 md:py-24 bg-gradient-to-br from-teal-50 via-white to-blue-50">
          <div className="mx-auto max-w-6xl">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{t.services.title}</h2>
              <p className="text-lg text-muted-foreground">{t.services.subtitle}</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service, idx) => (
                <Card key={idx} className="border-0 hover:shadow-2xl transition-all duration-300 hover:scale-105 bg-white">
                  <CardHeader>
                    <div className="text-4xl mb-3">{service.icon}</div>
                    <CardTitle className="flex items-center gap-2 text-xl">
                      {service.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{service.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section id="testimonials" className="px-4 py-16 md:py-24 bg-white">
          <div className="mx-auto max-w-6xl">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{t.testimonials.title}</h2>
              <p className="text-lg text-muted-foreground">{t.testimonials.subtitle}</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {testimonials.map((testimonial, idx) => (
                <Card key={idx} className="border-0 bg-gradient-to-br from-teal-50 to-blue-50 hover:shadow-xl transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <CardTitle className="text-lg">{testimonial.name}</CardTitle>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {Array(testimonial.rating)
                        .fill(0)
                        .map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        ))}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground italic">"{testimonial.text}"</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Form Section */}
        <section id="contact">
          <ContactForm language={language} onNotification={addNotification} />
        </section>

        {/* CTA Section */}
        <section className="px-4 py-16 md:py-24 bg-gradient-to-r from-teal-600 to-blue-600 relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-white/10"></div>
          <div className="mx-auto max-w-3xl text-center relative z-10">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">{t.cta.title}</h2>
            <p className="text-lg text-teal-50 mb-8">{t.cta.subtitle}</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={() => setShowBookingModal(true)}
                disabled={isLoadingSlots}
                size="lg"
                className="bg-white text-teal-600 hover:bg-teal-50 h-14 px-8 text-lg shadow-xl hover:shadow-2xl transition-all"
              >
                {isLoadingSlots ? "Loading..." : t.cta.book}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => scrollToSection("contact")}
                className="border-2 border-white text-white hover:bg-white/10 h-14 px-8 text-lg"
              >
                {t.cta.contact}
              </Button>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-slate-900 text-white px-4 py-16 md:py-24">
          <div className="mx-auto max-w-6xl">
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-8">
              <div className="space-y-4">
                <h3 className="text-lg font-bold">{t.footer.address}</h3>
                <div className="flex items-center gap-2 text-slate-300">
                  <MapPin className="w-5 h-5" />
                  <span>Tanger, Maroc</span>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-bold">{t.footer.phone}</h3>
                <div className="flex items-center gap-2 text-slate-300">
                  <Phone className="w-5 h-5" />
                  <span>+212 539 94 22 98</span>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-bold">{t.footer.hours}</h3>
                <div className="flex items-center gap-2 text-slate-300">
                  <ClockIcon className="w-5 h-5" />
                  <span>Mon - Fri, 9AM - 6PM</span>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-bold">Quick Links</h3>
                <nav className="space-y-2 flex flex-col">
                  <button onClick={() => scrollToSection("about")} className="text-slate-300 hover:text-white transition text-left">
                    {t.nav.about}
                  </button>
                  <button onClick={() => scrollToSection("services")} className="text-slate-300 hover:text-white transition text-left">
                    {t.nav.services}
                  </button>
                  <button onClick={() => scrollToSection("contact")} className="text-slate-300 hover:text-white transition text-left">
                    {t.nav.contact}
                  </button>
                </nav>
              </div>
            </div>

            <div className="border-t border-slate-700 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-slate-400">© 2025 Dr. Fatima Bennani. {t.footer.rights}</p>
              <Link href="/admin">
                <Button className="bg-gradient-to-r from-teal-600 to-blue-600 hover:from-teal-700 hover:to-blue-700 text-white border-0">
                  {t.nav.admin}
                </Button>
              </Link>
            </div>
          </div>
        </footer>
      </main>
    </div>
  )
}