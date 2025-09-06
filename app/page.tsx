"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import {
  Search,
  Filter,
  MapPin,
  Globe,
  Clock,
  Star,
  DollarSign,
  Plus,
  Armchair as Wheelchair,
  Users,
  Map,
  Calendar,
  Trash2,
  ArrowUp,
  ArrowDown,
  Copy,
  Download,
  Share2,
  Navigation,
  Route,
} from "lucide-react"

import SimpleLocationMap from "@/components/simple-location-map"

declare global {
  interface Window {
    google: any
    initMap: () => void
  }
}

interface GooglePlace {
  place_id: string
  name: string
  photos?: Array<{
    getUrl: (options: { maxWidth: number; maxHeight: number }) => string
  }>
  geometry: {
    location: {
      lat: () => number
      lng: () => number
    }
  }
  rating?: number
  price_level?: number
  opening_hours?: {
    isOpen: () => boolean
  }
}

const samplePlaces = [
  {
    id: 1,
    name: { th: "พิพิธภัณฑ์ไดโนเสาร์ภูเวียง", en: "Phu Wiang Dinosaur Museum" },
    description: {
      th: "พิพิธภัณฑ์ไดโนเสาร์ที่ใหญ่ที่สุดในเอเชียตะวันออกเฉียงใต้",
      en: "The largest dinosaur museum in Southeast Asia",
    },
    category: "history",
    price: 100,
    openingHours: "08:30-16:30",
    isOpen: true,
    accessibility: { wheelchair: true, senior: true },
    tags: { th: ["ไดโนเสาร์", "พิพิธภัณฑ์", "การศึกษา"], en: ["Dinosaur", "Museum", "Educational"] },
    image: "/dinosaur-museum.jpg",
  },
  {
    id: 2,
    name: { th: "วัดเจดีย์แก้ว", en: "Wat Chedi Kaew" },
    description: {
      th: "วัดที่สร้างจากขวดแก้วกว่า 1.5 ล้านใบ",
      en: "Temple built from over 1.5 million glass bottles",
    },
    category: "culture",
    price: 0,
    openingHours: "06:00-18:00",
    isOpen: true,
    accessibility: { wheelchair: false, senior: true },
    tags: { th: ["วัด", "ศิลปะ", "รีไซเคิล"], en: ["Temple", "Art", "Recycling"] },
    image: "/glass-bottle-temple.jpg",
  },
  {
    id: 3,
    name: { th: "อุทยานแห่งชาติภูเวียง", en: "Phu Wiang National Park" },
    description: {
      th: "อุทยานแห่งชาติที่มีซากดึกดำบรรพ์และธรรมชาติสวยงาม",
      en: "National park with fossils and beautiful nature",
    },
    category: "nature",
    price: 40,
    openingHours: "06:00-18:00",
    isOpen: true,
    accessibility: { wheelchair: false, senior: false },
    tags: { th: ["ธรรมชาติ", "เดินป่า", "ซากดึกดำบรรพ์"], en: ["Nature", "Hiking", "Fossils"] },
    image: "/national-park-thailand.jpg",
  },
  {
    id: 4,
    name: { th: "ตลาดโบราณกาฬสินธุ์", en: "Kalasin Traditional Market" },
    description: {
      th: "ตลาดท้องถิ่นที่มีอาหารและของฝากมากมาย",
      en: "Local market with various food and souvenirs",
    },
    category: "shopping",
    price: 0,
    openingHours: "05:00-14:00",
    isOpen: false,
    accessibility: { wheelchair: true, senior: true },
    tags: { th: ["ตลาด", "อาหาร", "ของฝาก"], en: ["Market", "Food", "Souvenirs"] },
    image: "/thai-traditional-market.jpg",
  },
  {
    id: 5,
    name: { th: "ร้านส้มตำป้าแดง", en: "Pa Daeng Som Tam Restaurant" },
    description: {
      th: "ร้านส้มตำขึ้นชื่อของกาฬสินธุ์",
      en: "Famous som tam restaurant in Kalasin",
    },
    category: "food",
    price: 150,
    openingHours: "10:00-20:00",
    isOpen: true,
    accessibility: { wheelchair: true, senior: true },
    tags: { th: ["ส้มตำ", "อาหารอีสาน", "ร้านดัง"], en: ["Som Tam", "Isaan Food", "Popular"] },
    image: "/som-tam-papaya-salad.jpg",
  },
  {
    id: 6,
    name: { th: "หาดทรายแก้วกาฬสินธุ์", en: "Sai Kaew Beach Kalasin" },
    description: {
      th: "หาดเทียมที่สวยงามในใจกลางเมือง",
      en: "Beautiful artificial beach in the city center",
    },
    category: "nature",
    price: 20,
    openingHours: "06:00-22:00",
    isOpen: true,
    accessibility: { wheelchair: true, senior: true },
    tags: { th: ["หาด", "พักผ่อน", "ครอบครัว"], en: ["Beach", "Relaxation", "Family"] },
    image: "/artificial-beach-thailand.jpg",
  },
]

export default function KalasinTravelAssistant() {
  const [language, setLanguage] = useState<"th" | "en">("th")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [budgetRange, setBudgetRange] = useState([0, 5000])
  const [accessibilityFriendly, setAccessibilityFriendly] = useState(false)
  const [openNow, setOpenNow] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [tripPlaces, setTripPlaces] = useState<number[]>([])
  const [activeTab, setActiveTab] = useState<"places" | "itinerary">("places")
  const mapRef = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<any>(null)
  const [directionsService, setDirectionsService] = useState<any>(null)
  const [directionsRenderer, setDirectionsRenderer] = useState<any>(null)
  const [placesService, setPlacesService] = useState<any>(null)
  const [isMapLoaded, setIsMapLoaded] = useState(false)
  const [accessibilityFilters, setAccessibilityFilters] = useState({ wheelchair: false, senior: false })
  const [openNowFilter, setOpenNowFilter] = useState(false)

  const { toast } = useToast()
  const [places, setPlaces] = useState(samplePlaces)

  const handlePlacesLoaded = (newPlaces: any[]) => {
    setPlaces((prev) => [...prev.slice(0, 6), ...newPlaces])
  }

  const content = {
    th: {
      title: "AI Travel Assistant – กาฬสินธุ์",
      subtitle: "ผู้ช่วยท่องเที่ยวอัจฉริยะ แนะนำที่เที่ยว ร้านอาหาร และเส้นทางในจังหวัดกาฬสินธุ์",
      cta: "เริ่มวางแผนการเดินทาง",
      search: "ค้นหาสถานที่หรือกิจกรรม...",
      filters: "ตัวกรอง",
      categories: "หมวดหมู่",
      budget: "งบประมาณ (บาท)",
      accessibility: "เหมาะสำหรับผู้สูงอายุ/ผู้พิการ",
      openNow: "เปิดอยู่ตอนนี้",
      places: "สถานที่",
      itinerary: "กำหนดการเดินทาง",
      map: "แผนที่",
      myTrip: "ทริปของฉัน",
      timeSlot: "ช่วงเวลา",
      morning: "เช้า (09:00-12:00)",
      afternoon: "บ่าย (13:00-17:00)",
      evening: "เย็น (18:00-21:00)",
      noPlaces: "ยังไม่มีสถานที่ในทริป",
      addPlaces: "เพิ่มสถานที่จากรายการด้านซ้าย",
      copyToClipboard: "คัดลอกแผนการเดินทาง",
      exportToPdf: "ส่งออกเป็น PDF",
      shareTrip: "แชร์ทริป",
      copied: "คัดลอกแล้ว!",
      exportSuccess: "ส่งออกสำเร็จ!",
      categoryList: {
        history: "ประวัติศาสตร์",
        nature: "ธรรมชาติ",
        culture: "วัฒนธรรม",
        shopping: "ช้อปปิ้ง",
        food: "อาหาร",
      },
      features: {
        smart: "แนะนำสถานที่อัจฉริยะ",
        route: "วางแผนเส้นทาง",
        local: "ข้อมูลท้องถิ่น",
      },
    },
    en: {
      title: "AI Travel Assistant – Kalasin",
      subtitle: "Smart travel companion for discovering attractions, restaurants, and routes in Kalasin Province",
      cta: "Start Planning",
      search: "Search places or activities...",
      filters: "Filters",
      categories: "Categories",
      budget: "Budget (THB)",
      accessibility: "Senior/Wheelchair Friendly",
      openNow: "Open Now",
      places: "Places",
      itinerary: "Itinerary",
      map: "Map",
      myTrip: "My Trip",
      timeSlot: "Time Slot",
      morning: "Morning (09:00-12:00)",
      afternoon: "Afternoon (13:00-17:00)",
      evening: "Evening (18:00-21:00)",
      noPlaces: "No places in your trip yet",
      addPlaces: "Add places from the list on the left",
      copyToClipboard: "Copy Itinerary",
      exportToPdf: "Export to PDF",
      shareTrip: "Share Trip",
      copied: "Copied to clipboard!",
      exportSuccess: "Export successful!",
      categoryList: {
        history: "History",
        nature: "Nature",
        culture: "Culture",
        shopping: "Shopping",
        food: "Food",
      },
      features: {
        smart: "Smart Recommendations",
        route: "Route Planning",
        local: "Local Insights",
      },
    },
  }

  const currentContent = content[language]

  const categories = Object.entries(currentContent.categoryList)

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category],
    )
  }

  const filteredPlaces = places.filter((place) => {
    const matchesSearch =
      !searchQuery ||
      place.name.th.toLowerCase().includes(searchQuery.toLowerCase()) ||
      place.name.en.toLowerCase().includes(searchQuery.toLowerCase()) ||
      place.description.th.toLowerCase().includes(searchQuery.toLowerCase()) ||
      place.description.en.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(place.category)
    const matchesBudget = place.price >= budgetRange[0] && place.price <= budgetRange[1]
    const matchesAccessibility =
      !accessibilityFriendly || (place.accessibility.wheelchair && place.accessibility.senior)
    const matchesOpenNow = !openNow || place.isOpen

    return matchesSearch && matchesCategory && matchesBudget && matchesAccessibility && matchesOpenNow
  })

  const toggleTripPlace = (placeId: number) => {
    setTripPlaces((prev) => (prev.includes(placeId) ? prev.filter((id) => id !== placeId) : [...prev, placeId]))
  }

  const removeTripPlace = (placeId: number) => {
    setTripPlaces((prev) => prev.filter((id) => id !== placeId))
  }

  const movePlaceUp = (placeId: number) => {
    setTripPlaces((prev) => {
      const index = prev.indexOf(placeId)
      if (index > 0) {
        const newOrder = [...prev]
        ;[newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]]
        return newOrder
      }
      return prev
    })
  }

  const movePlaceDown = (placeId: number) => {
    setTripPlaces((prev) => {
      const index = prev.indexOf(placeId)
      if (index < prev.length - 1) {
        const newOrder = [...prev]
        ;[newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]]
        return newOrder
      }
      return prev
    })
  }

  const tripPlacesData = places.filter((place) => tripPlaces.includes(place.id))

  const copyToClipboard = async () => {
    if (tripPlacesData.length === 0) {
      toast({
        title: language === "th" ? "ไม่มีข้อมูลทริป" : "No trip data",
        description: language === "th" ? "กรุณาเพิ่มสถานที่ในทริปก่อน" : "Please add places to your trip first",
        variant: "destructive",
      })
      return
    }

    const tripText = generateTripText()

    try {
      await navigator.clipboard.writeText(tripText)
      toast({
        title: currentContent.copied,
        description: language === "th" ? "คัดลอกแผนการเดินทางแล้ว" : "Trip itinerary copied to clipboard",
      })
    } catch (err) {
      toast({
        title: language === "th" ? "เกิดข้อผิดพลาด" : "Error",
        description: language === "th" ? "ไม่สามารถคัดลอกได้" : "Failed to copy to clipboard",
        variant: "destructive",
      })
    }
  }

  const generateTripText = () => {
    const header =
      language === "th"
        ? `🌟 แผนการเดินทางกาฬสินธุ์ 🌟\n${currentContent.subtitle}\n\n`
        : `🌟 Kalasin Travel Itinerary 🌟\n${currentContent.subtitle}\n\n`

    let itinerary = ""
    const morningPlaces = tripPlacesData.slice(0, Math.ceil(tripPlacesData.length / 3))
    const afternoonPlaces = tripPlacesData.slice(
      Math.ceil(tripPlacesData.length / 3),
      Math.ceil((tripPlacesData.length * 2) / 3),
    )
    const eveningPlaces = tripPlacesData.slice(Math.ceil((tripPlacesData.length * 2) / 3))

    if (morningPlaces.length > 0) {
      itinerary += `🌅 ${currentContent.morning}\n`
      morningPlaces.forEach((place, index) => {
        itinerary += `${index + 1}. ${place.name[language]}\n`
        itinerary += `   ${place.description[language]}\n`
        itinerary += `   ${language === "th" ? "เวลาเปิด" : "Hours"}: ${place.openingHours}\n`
        itinerary += `   ${language === "th" ? "ราคา" : "Price"}: ${place.price === 0 ? (language === "th" ? "ฟรี" : "Free") : `฿${place.price}`}\n\n`
      })
    }

    if (afternoonPlaces.length > 0) {
      itinerary += `☀️ ${currentContent.afternoon}\n`
      afternoonPlaces.forEach((place, index) => {
        itinerary += `${index + 1}. ${place.name[language]}\n`
        itinerary += `   ${place.description[language]}\n`
        itinerary += `   ${language === "th" ? "เวลาเปิด" : "Hours"}: ${place.openingHours}\n`
        itinerary += `   ${language === "th" ? "ราคา" : "Price"}: ${place.price === 0 ? (language === "th" ? "ฟรี" : "Free") : `฿${place.price}`}\n\n`
      })
    }

    if (eveningPlaces.length > 0) {
      itinerary += `🌆 ${currentContent.evening}\n`
      eveningPlaces.forEach((place, index) => {
        itinerary += `${index + 1}. ${place.name[language]}\n`
        itinerary += `   ${place.description[language]}\n`
        itinerary += `   ${language === "th" ? "เวลาเปิด" : "Hours"}: ${place.openingHours}\n`
        itinerary += `   ${language === "th" ? "ราคา" : "Price"}: ${place.price === 0 ? (language === "th" ? "ฟรี" : "Free") : `฿${place.price}`}\n\n`
      })
    }

    const totalCost = tripPlacesData.reduce((sum, place) => sum + place.price, 0)
    const footerText =
      language === "th"
        ? `💰 ค่าใช้จ่ายรวม: ฿${totalCost}\n📱 สร้างโดย Kalasin AI Travel Assistant`
        : `💰 Total Cost: ฿${totalCost}\n📱 Created by Kalasin AI Travel Assistant`

    return header + itinerary + footerText
  }

  const exportToPdf = () => {
    if (tripPlacesData.length === 0) {
      toast({
        title: language === "th" ? "ไม่มีข้อมูลทริป" : "No trip data",
        description: language === "th" ? "กรุณาเพิ่มสถานที่ในทริปก่อน" : "Please add places to your trip first",
        variant: "destructive",
      })
      return
    }

    // Create a simple HTML content for PDF export
    const tripText = generateTripText()
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>${language === "th" ? "แผนการเดินทางกาฬสินธุ์" : "Kalasin Travel Itinerary"}</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
            h1 { color: #059669; text-align: center; }
            .section { margin: 20px 0; }
            .place { margin: 10px 0; padding: 10px; border-left: 3px solid #10b981; }
          </style>
        </head>
        <body>
          <pre style="white-space: pre-wrap; font-family: Arial, sans-serif;">${tripText}</pre>
        </body>
      </html>
    `

    // Create blob and download
    const blob = new Blob([htmlContent], { type: "text/html" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `kalasin-itinerary-${new Date().toISOString().split("T")[0]}.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: currentContent.exportSuccess,
      description: language === "th" ? "ดาวน์โหลดไฟล์แผนการเดินทางแล้ว" : "Itinerary file downloaded successfully",
    })
  }

  const exportToHTML = () => {
    const tripPlacesData = places.filter((place) => tripPlaces.includes(place.id))
    const totalCost = tripPlacesData.reduce((sum, place) => sum + place.price, 0)

    const htmlContent = `
<!DOCTYPE html>
<html lang="${language}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${language === "th" ? "แผนการเที่ยวกาฬสินธุ์" : "Kalasin Travel Itinerary"}</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .place { margin-bottom: 20px; padding: 15px; border: 1px solid #ddd; border-radius: 8px; }
        .summary { background: #f5f5f5; padding: 15px; border-radius: 8px; margin-top: 20px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>${language === "th" ? "แผนการเที่ยวกาฬสินธุ์" : "Kalasin Travel Itinerary"}</h1>
        <p>${language === "th" ? "สร้างโดย Kalasin AI Travel Assistant" : "Created by Kalasin AI Travel Assistant"}</p>
    </div>
    
    ${tripPlacesData
      .map(
        (place, index) => `
        <div class="place">
            <h3>${index + 1}. ${place.name[language]}</h3>
            <p>${place.description[language]}</p>
            <p><strong>${language === "th" ? "ราคา" : "Price"}:</strong> ฿${place.price}</p>
            <p><strong>${language === "th" ? "เวลาเปิด" : "Opening Hours"}:</strong> ${place.openingHours}</p>
        </div>
    `,
      )
      .join("")}
    
    <div class="summary">
        <h3>${language === "th" ? "สรุปการเดินทาง" : "Trip Summary"}</h3>
        <p><strong>${language === "th" ? "จำนวนสถานที่" : "Total Places"}:</strong> ${tripPlacesData.length}</p>
        <p><strong>${language === "th" ? "ค่าใช้จ่ายรวม" : "Total Cost"}:</strong> ฿${totalCost}</p>
    </div>
</body>
</html>`

    try {
      const blob = new Blob([htmlContent], { type: "text/html" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `kalasin-itinerary-${new Date().toISOString().split("T")[0]}.html`
      a.style.display = "none"

      document.body.appendChild(a)
      a.click()

      // Use setTimeout to ensure the click event is processed before removal
      setTimeout(() => {
        try {
          if (document.body.contains(a)) {
            document.body.removeChild(a)
          }
        } catch (error) {
          console.error("Error removing download link:", error)
        }
        URL.revokeObjectURL(url)
      }, 100)
    } catch (error) {
      console.error("Error creating download:", error)
      toast({
        title: language === "th" ? "ไม่สามารถดาวน์โหลดได้" : "Cannot download",
        description: language === "th" ? "กรุณาลองใหม่อีกครั้ง" : "Please try again",
      })
    }
  }

  const shareTrip = async () => {
    if (tripPlacesData.length === 0) {
      toast({
        title: language === "th" ? "ไม่มีข้อมูลทริป" : "No trip data",
        description: language === "th" ? "กรุณาเพิ่มสถานที่ในทริปก่อน" : "Please add places to your trip first",
        variant: "destructive",
      })
      return
    }

    const tripText = generateTripText()

    if (navigator.share) {
      try {
        await navigator.share({
          title: language === "th" ? "แผนการเดินทางกาฬสินธุ์" : "Kalasin Travel Itinerary",
          text: tripText,
        })
      } catch (err) {
        // Fallback to clipboard if share fails
        copyToClipboard()
      }
    } else {
      // Fallback to clipboard for browsers that don't support Web Share API
      copyToClipboard()
    }
  }

  useEffect(() => {
    // All Maps functionality moved to server-side API routes for security
  }, [])

  // const loadGoogleMaps, initializeMap, loadRealPlaces, showRouteOnMap functions removed

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
            <span className="text-lg sm:text-xl font-bold text-foreground">Kalasin AI</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLanguage(language === "th" ? "en" : "th")}
            className="gap-1 sm:gap-2 text-xs sm:text-sm px-2 sm:px-3"
          >
            <Globe className="h-3 w-3 sm:h-4 sm:w-4" />
            {language === "th" ? "EN" : "ไทย"}
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-8 sm:py-12 lg:py-16">
        <div className="text-center max-w-4xl mx-auto mb-8 sm:mb-12 lg:mb-16">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-balance mb-4 sm:mb-6 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent leading-tight">
            {currentContent.title}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground text-pretty mb-6 sm:mb-8 leading-relaxed px-2">
            {currentContent.subtitle}
          </p>
          <Button
            size="lg"
            className="text-base sm:text-lg px-6 sm:px-8 py-4 sm:py-6 rounded-2xl shadow-lg hover:shadow-xl transition-all w-full sm:w-auto"
          >
            {currentContent.cta}
          </Button>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-12 lg:mb-16">
          <Card className="p-4 sm:p-6 text-center hover:shadow-lg transition-all rounded-2xl border-0 bg-card/50 backdrop-blur-sm">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-3 sm:mb-4">
              <Star className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-1 sm:mb-2">{currentContent.features.smart}</h3>
            <p className="text-sm text-muted-foreground">
              {language === "th"
                ? "ระบบ AI แนะนำสถานที่ตามความชอบของคุณ"
                : "AI-powered recommendations based on your preferences"}
            </p>
          </Card>

          <Card className="p-4 sm:p-6 text-center hover:shadow-lg transition-all rounded-2xl border-0 bg-card/50 backdrop-blur-sm">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-3 sm:mb-4">
              <MapPin className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-1 sm:mb-2">{currentContent.features.route}</h3>
            <p className="text-sm text-muted-foreground">
              {language === "th"
                ? "วางแผนเส้นทางที่เหมาะสมและประหยัดเวลา"
                : "Optimize your routes for time and convenience"}
            </p>
          </Card>

          <Card className="p-4 sm:p-6 text-center hover:shadow-lg transition-all rounded-2xl border-0 bg-card/50 backdrop-blur-sm">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-3 sm:mb-4">
              <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-1 sm:mb-2">{currentContent.features.local}</h3>
            <p className="text-sm text-muted-foreground">
              {language === "th" ? "ข้อมูลท้องถิ่นและเวลาเปิด-ปิดแบบเรียลไทม์" : "Real-time local information and opening hours"}
            </p>
          </Card>
        </div>

        {/* Search and Filter Section */}
        <div className="max-w-7xl mx-auto mb-16">
          <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center">
            {language === "th" ? "สำรวจกาฬสินธุ์" : "Explore Kalasin"}
          </h2>

          {/* Tab Navigation */}
          <div className="flex justify-center mb-6">
            <div className="bg-muted/50 backdrop-blur-sm rounded-2xl p-1 flex">
              <Button
                variant={activeTab === "places" ? "default" : "ghost"}
                onClick={() => setActiveTab("places")}
                className="rounded-xl gap-2"
              >
                <Search className="h-4 w-4" />
                {currentContent.places}
              </Button>
              <Button
                variant={activeTab === "itinerary" ? "default" : "ghost"}
                onClick={() => setActiveTab("itinerary")}
                className="rounded-xl gap-2"
              >
                <Calendar className="h-4 w-4" />
                {currentContent.itinerary}
                {tripPlaces.length > 0 && (
                  <Badge variant="secondary" className="ml-1 rounded-full">
                    {tripPlaces.length}
                  </Badge>
                )}
              </Button>
            </div>
          </div>

          {activeTab === "places" && (
            <>
              {/* Search Section */}
              <div className="space-y-4 sm:space-y-6">
                <div className="text-center">
                  <h2 className="text-2xl sm:text-3xl font-bold mb-2 sm:mb-4">{currentContent.searchTitle}</h2>
                  <p className="text-muted-foreground text-sm sm:text-base px-2">{currentContent.searchSubtitle}</p>
                </div>

                {/* Search Bar */}
                <div className="relative max-w-2xl mx-auto">
                  <Search className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
                  <Input
                    placeholder={currentContent.searchPlaceholder}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 sm:pl-12 pr-4 py-3 sm:py-4 text-base rounded-2xl border-0 bg-card/50 backdrop-blur-sm focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                {/* Filter Toggle */}
                <div className="flex justify-center">
                  <Button
                    variant="outline"
                    onClick={() => setShowFilters(!showFilters)}
                    className="gap-2 rounded-xl text-sm sm:text-base px-4 sm:px-6"
                  >
                    <Filter className="h-4 w-4" />
                    {currentContent.filters}
                  </Button>
                </div>

                {/* Filter Panel */}
                {showFilters && (
                  <Card className="p-4 sm:p-6 rounded-2xl border-0 bg-card/50 backdrop-blur-sm mb-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                      {/* Categories */}
                      <div className="space-y-3 sm:col-span-2 lg:col-span-1">
                        <Label className="text-sm font-semibold">{currentContent.categories}</Label>
                        <div className="flex flex-wrap gap-2">
                          {categories.map(([key, label]) => (
                            <Badge
                              key={key}
                              variant={selectedCategories.includes(key) ? "default" : "outline"}
                              className="cursor-pointer rounded-xl px-2 sm:px-3 py-1 hover:bg-primary/10 transition-colors text-xs sm:text-sm"
                              onClick={() => toggleCategory(key)}
                            >
                              {label}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {/* Budget Slider */}
                      <div className="space-y-3">
                        <Label className="text-sm font-semibold flex items-center gap-2">
                          <DollarSign className="h-4 w-4" />
                          {currentContent.budget}
                        </Label>
                        <div className="px-2">
                          <Slider
                            value={budgetRange}
                            onValueChange={setBudgetRange}
                            max={10000}
                            min={0}
                            step={100}
                            className="w-full"
                          />
                          <div className="flex justify-between text-xs text-muted-foreground mt-2">
                            <span>฿{budgetRange[0]}</span>
                            <span>฿{budgetRange[1]}</span>
                          </div>
                        </div>
                      </div>

                      {/* Accessibility */}
                      <div className="space-y-3">
                        <Label className="text-sm font-semibold">{currentContent.accessibility}</Label>
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <Switch
                              id="wheelchair"
                              checked={accessibilityFilters.wheelchair}
                              onCheckedChange={(checked) =>
                                setAccessibilityFilters((prev) => ({ ...prev, wheelchair: checked }))
                              }
                            />
                            <Label htmlFor="wheelchair" className="text-sm flex items-center gap-2">
                              <Wheelchair className="h-4 w-4" />
                              {language === "th" ? "รถเข็น" : "Wheelchair"}
                            </Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              id="senior"
                              checked={accessibilityFilters.senior}
                              onCheckedChange={(checked) =>
                                setAccessibilityFilters((prev) => ({ ...prev, senior: checked }))
                              }
                            />
                            <Label htmlFor="senior" className="text-sm flex items-center gap-2">
                              <Users className="h-4 w-4" />
                              {language === "th" ? "ผู้สูงอายุ" : "Senior Friendly"}
                            </Label>
                          </div>
                        </div>
                      </div>

                      {/* Open Now */}
                      <div className="space-y-3">
                        <Label className="text-sm font-semibold">{currentContent.openNow}</Label>
                        <div className="flex items-center space-x-2">
                          <Switch id="open-now" checked={openNowFilter} onCheckedChange={setOpenNowFilter} />
                          <Label htmlFor="open-now" className="text-sm flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            {language === "th" ? "เปิดตอนนี้" : "Open Now"}
                          </Label>
                        </div>
                      </div>
                    </div>
                  </Card>
                )}

                {/* Places Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {filteredPlaces.map((place) => (
                    <Card
                      key={place.id}
                      className="overflow-hidden rounded-2xl border-0 bg-card/50 backdrop-blur-sm hover:shadow-lg transition-all"
                    >
                      <div className="aspect-video relative">
                        <img
                          src={place.image || "/placeholder.svg"}
                          alt={place.name[language]}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-2 right-2 flex gap-2">
                          {place.accessibility.wheelchair && (
                            <div className="bg-background/80 backdrop-blur-sm rounded-full p-2">
                              <Wheelchair className="h-4 w-4 text-primary" />
                            </div>
                          )}
                          {place.accessibility.senior && (
                            <div className="bg-background/80 backdrop-blur-sm rounded-full p-2">
                              <Users className="h-4 w-4 text-primary" />
                            </div>
                          )}
                        </div>
                        <div className="absolute top-2 left-2">
                          <Badge variant={place.isOpen ? "default" : "secondary"} className="rounded-xl">
                            {place.isOpen ? (language === "th" ? "เปิด" : "Open") : language === "th" ? "ปิด" : "Closed"}
                          </Badge>
                        </div>
                      </div>

                      <div className="p-4 sm:p-6">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-lg mb-1">{place.name[language]}</h3>
                            <p className="text-sm text-muted-foreground">{place.description[language]}</p>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold text-primary">
                              {place.price === 0 ? (language === "th" ? "ฟรี" : "Free") : `฿${place.price}`}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                          <Clock className="h-4 w-4" />
                          <span>{place.openingHours}</span>
                        </div>

                        <div className="flex flex-wrap gap-2 mb-4">
                          {place.tags[language].map((tag, index) => (
                            <Badge key={index} variant="outline" className="text-xs rounded-lg">
                              {tag}
                            </Badge>
                          ))}
                        </div>

                        <Button
                          onClick={() => toggleTripPlace(place.id)}
                          variant={tripPlaces.includes(place.id) ? "default" : "outline"}
                          className="w-full rounded-xl gap-2"
                        >
                          <Plus className="h-4 w-4" />
                          {tripPlaces.includes(place.id)
                            ? language === "th"
                              ? "เพิ่มแล้ว"
                              : "Added to Trip"
                            : language === "th"
                              ? "เพิ่มในทริป"
                              : "Add to Trip"}
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>

                {/* No Results Message */}
                {filteredPlaces.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">
                      {language === "th"
                        ? "ไม่พบสถานที่ที่ตรงกับเงื่อนไขการค้นหา"
                        : "No places found matching your search criteria"}
                    </p>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Itinerary Tab Content */}
          {activeTab === "itinerary" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
              {/* Map Section */}
              <Card className="rounded-2xl border-0 bg-card/50 backdrop-blur-sm overflow-hidden">
                <div className="p-4 sm:p-6 border-b">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <Map className="h-5 w-5 text-primary" />
                      {currentContent.map}
                    </h3>
                    {tripPlaces.length >= 2 && (
                      <Button onClick={() => {}} size="sm" className="bg-primary hover:bg-primary/90 w-full sm:w-auto">
                        <Route className="h-4 w-4 mr-2" />
                        {language === "th" ? "แสดงเส้นทาง" : "Show Route"}
                      </Button>
                    )}
                  </div>
                </div>
                <div className="h-64 sm:h-80 lg:h-96">
                  {!isMapLoaded && (
                    <div className="h-full bg-muted/30 flex items-center justify-center">
                      <div className="text-center">
                        <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4 animate-pulse" />
                        <p className="text-muted-foreground">
                          {language === "th" ? "กำลังโหลดแผนที่..." : "Loading map..."}
                        </p>
                      </div>
                    </div>
                  )}
                  <div ref={mapRef} className="w-full h-full" />
                </div>
                <div className="p-4 bg-muted/20">
                  <div className="flex items-start gap-3 text-sm text-muted-foreground">
                    <Navigation className="h-4 w-4 mt-0.5 text-primary" />
                    <div>
                      <p className="font-medium text-foreground mb-1">
                        {language === "th" ? "วิธีใช้แผนที่:" : "How to use the map:"}
                      </p>
                      <ul className="space-y-1 text-xs">
                        <li>
                          • {language === "th" ? "เพิ่มสถานที่ในทริปเพื่อดูตำแหน่ง" : "Add places to trip to see locations"}
                        </li>
                        <li>
                          •{" "}
                          {language === "th"
                            ? "คลิก 'แสดงเส้นทาง' เพื่อดูการเดินทาง"
                            : "Click 'Show Route' to see travel path"}
                        </li>
                        <li>
                          • {language === "th" ? "ตัวเลขบนแผนที่แสดงลำดับการเที่ยว" : "Numbers on map show visit order"}
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Itinerary Timeline */}
              <Card className="rounded-2xl border-0 bg-card/50 backdrop-blur-sm">
                <div className="p-6 border-b flex items-center justify-between">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary" />
                    {currentContent.myTrip}
                  </h3>
                  {tripPlacesData.length > 0 && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={copyToClipboard}
                        className="gap-2 rounded-xl bg-transparent"
                      >
                        <Copy className="h-4 w-4" />
                        {currentContent.copyToClipboard}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={exportToPdf}
                        className="gap-2 rounded-xl bg-transparent"
                      >
                        <Download className="h-4 w-4" />
                        {currentContent.exportToPdf}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={shareTrip}
                        className="gap-2 rounded-xl bg-transparent"
                      >
                        <Share2 className="h-4 w-4" />
                        {currentContent.shareTrip}
                      </Button>
                    </div>
                  )}
                </div>
                <div className="p-6">
                  {tripPlacesData.length === 0 ? (
                    <div className="text-center py-12">
                      <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground mb-2">{currentContent.noPlaces}</p>
                      <p className="text-sm text-muted-foreground">{currentContent.addPlaces}</p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Morning Section */}
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                          <h4 className="font-semibold text-sm">{currentContent.morning}</h4>
                        </div>
                        <div className="space-y-3 ml-5">
                          {tripPlacesData.slice(0, Math.ceil(tripPlacesData.length / 3)).map((place, index) => (
                            <div key={place.id} className="flex items-center gap-3 p-3 bg-background/50 rounded-xl">
                              <img
                                src={place.image || "/placeholder.svg"}
                                alt={place.name[language]}
                                className="w-12 h-12 rounded-lg object-cover"
                              />
                              <div className="flex-1">
                                <h5 className="font-medium text-sm">{place.name[language]}</h5>
                                <p className="text-xs text-muted-foreground">
                                  {place.price === 0 ? (language === "th" ? "ฟรี" : "Free") : `฿${place.price}`}
                                </p>
                              </div>
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => movePlaceUp(place.id)}
                                  disabled={tripPlaces.indexOf(place.id) === 0}
                                  className="h-8 w-8 p-0"
                                >
                                  <ArrowUp className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => movePlaceDown(place.id)}
                                  disabled={tripPlaces.indexOf(place.id) === tripPlaces.length - 1}
                                  className="h-8 w-8 p-0"
                                >
                                  <ArrowDown className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => removeTripPlace(place.id)}
                                  className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Afternoon Section */}
                      {tripPlacesData.length > 1 && (
                        <>
                          <Separator />
                          <div>
                            <div className="flex items-center gap-2 mb-3">
                              <div className="w-3 h-3 bg-orange-400 rounded-full"></div>
                              <h4 className="font-semibold text-sm">{currentContent.afternoon}</h4>
                            </div>
                            <div className="space-y-3 ml-5">
                              {tripPlacesData
                                .slice(Math.ceil(tripPlacesData.length / 3), Math.ceil((tripPlacesData.length * 2) / 3))
                                .map((place) => (
                                  <div
                                    key={place.id}
                                    className="flex items-center gap-3 p-3 bg-background/50 rounded-xl"
                                  >
                                    <img
                                      src={place.image || "/placeholder.svg"}
                                      alt={place.name[language]}
                                      className="w-12 h-12 rounded-lg object-cover"
                                    />
                                    <div className="flex-1">
                                      <h5 className="font-medium text-sm">{place.name[language]}</h5>
                                      <p className="text-xs text-muted-foreground">
                                        {place.price === 0 ? (language === "th" ? "ฟรี" : "Free") : `฿${place.price}`}
                                      </p>
                                    </div>
                                    <div className="flex gap-1">
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => movePlaceUp(place.id)}
                                        disabled={tripPlaces.indexOf(place.id) === 0}
                                        className="h-8 w-8 p-0"
                                      >
                                        <ArrowUp className="h-3 w-3" />
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => movePlaceDown(place.id)}
                                        disabled={tripPlaces.indexOf(place.id) === tripPlaces.length - 1}
                                        className="h-8 w-8 p-0"
                                      >
                                        <ArrowDown className="h-3 w-3" />
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => removeTripPlace(place.id)}
                                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  </div>
                                ))}
                            </div>
                          </div>
                        </>
                      )}

                      {/* Evening Section */}
                      {tripPlacesData.length > 2 && (
                        <>
                          <Separator />
                          <div>
                            <div className="flex items-center gap-2 mb-3">
                              <div className="w-3 h-3 bg-purple-400 rounded-full"></div>
                              <h4 className="font-semibold text-sm">{currentContent.evening}</h4>
                            </div>
                            <div className="space-y-3 ml-5">
                              {tripPlacesData.slice(Math.ceil((tripPlacesData.length * 2) / 3)).map((place) => (
                                <div key={place.id} className="flex items-center gap-3 p-3 bg-background/50 rounded-xl">
                                  <img
                                    src={place.image || "/placeholder.svg"}
                                    alt={place.name[language]}
                                    className="w-12 h-12 rounded-lg object-cover"
                                  />
                                  <div className="flex-1">
                                    <h5 className="font-medium text-sm">{place.name[language]}</h5>
                                    <p className="text-xs text-muted-foreground">
                                      {place.price === 0 ? (language === "th" ? "ฟรี" : "Free") : `฿${place.price}`}
                                    </p>
                                  </div>
                                  <div className="flex gap-1">
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => movePlaceUp(place.id)}
                                      disabled={tripPlaces.indexOf(place.id) === 0}
                                      className="h-8 w-8 p-0"
                                    >
                                      <ArrowUp className="h-3 w-3" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => movePlaceDown(place.id)}
                                      disabled={tripPlaces.indexOf(place.id) === tripPlaces.length - 1}
                                      className="h-8 w-8 p-0"
                                    >
                                      <ArrowDown className="h-3 w-3" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => removeTripPlace(place.id)}
                                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </Button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </>
                      )}

                      <Separator />
                      <div className="bg-primary/5 rounded-xl p-4">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">
                            {language === "th" ? "จำนวนสถานที่" : "Total Places"}: {tripPlacesData.length}
                          </span>
                          <span className="font-medium text-primary">
                            {language === "th" ? "ค่าใช้จ่ายรวม" : "Total Cost"}: ฿
                            {tripPlacesData.reduce((sum, place) => sum + place.price, 0)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )}
        </div>
      </main>
      {/* Map Section */}
      {activeTab === "places" && (
        <section className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                {language === "th" ? "แผนที่และเส้นทาง" : "Map & Routes"}
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                {language === "th"
                  ? "ดูตำแหน่งสถานที่ท่องเที่ยวและวางแผนเส้นทางการเดินทาง"
                  : "View attraction locations and plan your travel routes"}
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              {/* Map Section */}
              <SimpleLocationMap places={tripPlaces.length > 0 ? tripPlaces : places} language={language} />
            </div>
          </div>

          {/* Map Attribution */}
          <div className="mt-4 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-full text-xs text-gray-600">
              <MapPin className="w-3 h-3" />
              <span>
                {language === "th"
                  ? "ใช้แผนที่ทางเลือกแทน Google Maps • ไม่ต้องตั้งค่า API"
                  : "Using alternative map instead of Google Maps • No API setup required"}
              </span>
            </div>
          </div>
        </section>
      )}

      <footer className="bg-gradient-to-r from-primary/5 to-accent/5 border-t">
        <div className="container mx-auto px-4 py-6 sm:py-8">
          <div className="flex flex-col items-center justify-center gap-3 sm:gap-4 text-center">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              <span className="font-semibold text-foreground text-sm sm:text-base">Kalasin AI Travel Assistant</span>
            </div>

            <div className="flex flex-col items-center gap-2 text-xs sm:text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <span>© 2024</span>
                <span className="font-semibold text-primary">GenAIus</span>
                <span>|</span>
                <span>{language === "th" ? "สงวนลิขสิทธิ์" : "All Rights Reserved"}</span>
              </div>

              <div className="text-center">
                <span className="text-xs">
                  {language === "th"
                    ? "ขับเคลื่อนโดย Google Maps API • ข้อมูลสถานที่และเส้นทางอาจมีการเปลี่ยนแปลง"
                    : "Powered by Google Maps API • Place and route information may vary"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
