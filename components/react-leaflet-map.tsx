"use client"

import { useEffect, useRef, useState } from "react"
import { MapPin, Navigation, Clock, Star, Armchair as Wheelchair, Users } from "lucide-react"

interface Place {
  id: string
  name: { th: string; en: string }
  description: { th: string; en: string }
  category: string
  price: string
  rating: number
  openingHours: string
  isOpen: boolean
  accessibility: {
    wheelchair: boolean
    senior: boolean
  }
  coordinates: {
    lat: number
    lng: number
  }
  image: string
}

interface ReactLeafletMapProps {
  places: Place[]
  language: "th" | "en"
}

export default function ReactLeafletMap({ places, language }: ReactLeafletMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const leafletMapRef = useRef<any>(null)
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null)
  const [showRoute, setShowRoute] = useState(false)
  const [isMapLoaded, setIsMapLoaded] = useState(false)

  const mockPlaces: Place[] = [
    {
      id: "1",
      name: { th: "พิพิธภัณฑ์ไดโนเสาร์ภูเวียง", en: "Phu Wiang Dinosaur Museum" },
      description: { th: "พิพิธภัณฑ์ไดโนเสาร์ที่ใหญ่ที่สุดในเอเชียตะวันออกเฉียงใต้", en: "Largest dinosaur museum in Southeast Asia" },
      category: "History",
      price: "฿30",
      rating: 4.5,
      openingHours: "08:30-16:30",
      isOpen: true,
      accessibility: { wheelchair: true, senior: true },
      coordinates: { lat: 16.7394, lng: 102.3522 },
      image: "/dinosaur-museum.jpg",
    },
    {
      id: "2",
      name: { th: "วัดเนินสว่าง", en: "Wat Noen Sawang" },
      description: { th: "วัดที่สร้างจากขวดแก้วนับล้านใบ", en: "Temple built from millions of glass bottles" },
      category: "Culture",
      price: "ฟรี",
      rating: 4.3,
      openingHours: "06:00-18:00",
      isOpen: true,
      accessibility: { wheelchair: false, senior: true },
      coordinates: { lat: 16.4322, lng: 103.5056 },
      image: "/glass-bottle-temple.jpg",
    },
    {
      id: "3",
      name: { th: "อุทยานแห่งชาติภูเวียง", en: "Phu Wiang National Park" },
      description: { th: "อุทยานแห่งชาติที่มีซากดึกดำบรรพ์", en: "National park with prehistoric fossils" },
      category: "Nature",
      price: "฿40",
      rating: 4.4,
      openingHours: "06:00-18:00",
      isOpen: true,
      accessibility: { wheelchair: false, senior: false },
      coordinates: { lat: 16.75, lng: 102.3667 },
      image: "/national-park-thailand.jpg",
    },
    {
      id: "4",
      name: { th: "ตลาดโบราณกาฬสินธุ์", en: "Kalasin Traditional Market" },
      description: { th: "ตลาดท้องถิ่นที่มีอาหารและของฝากมากมาย", en: "Local market with food and souvenirs" },
      category: "Shopping",
      price: "฿50-200",
      rating: 4.2,
      openingHours: "05:00-14:00",
      isOpen: true,
      accessibility: { wheelchair: true, senior: true },
      coordinates: { lat: 16.4322, lng: 103.5056 },
      image: "/thai-traditional-market.jpg",
    },
    {
      id: "5",
      name: { th: "ร้านส้มตำป้าแดง", en: "Pa Daeng Som Tam" },
      description: { th: "ร้านส้มตำขึ้นชื่อของกาฬสินธุ์", en: "Famous som tam restaurant in Kalasin" },
      category: "Food",
      price: "฿30-80",
      rating: 4.6,
      openingHours: "10:00-20:00",
      isOpen: true,
      accessibility: { wheelchair: true, senior: true },
      coordinates: { lat: 16.4322, lng: 103.5056 },
      image: "/som-tam-papaya-salad.jpg",
    },
    {
      id: "6",
      name: { th: "หาดเทียมลำปาว", en: "Lam Pao Artificial Beach" },
      description: { th: "หาดเทียมที่สวยงามริมอ่างเก็บน้ำลำปาว", en: "Beautiful artificial beach at Lam Pao reservoir" },
      category: "Nature",
      price: "฿20",
      rating: 4.1,
      openingHours: "06:00-18:00",
      isOpen: true,
      accessibility: { wheelchair: false, senior: true },
      coordinates: { lat: 16.8, lng: 103.2 },
      image: "/artificial-beach-thailand.jpg",
    },
  ]

  const displayPlaces = Array.isArray(places) && places.length > 0 ? places : mockPlaces

  const getPlaceName = (place: Place) => {
    return place?.name?.[language] || place?.name?.en || place?.name?.th || "Unknown Place"
  }

  const getPlaceDescription = (place: Place) => {
    return (
      place?.description?.[language] || place?.description?.en || place?.description?.th || "No description available"
    )
  }

  const getCategoryColor = (category: string) => {
    const colors = {
      History: "bg-amber-100 text-amber-800",
      Culture: "bg-purple-100 text-purple-800",
      Nature: "bg-green-100 text-green-800",
      Shopping: "bg-blue-100 text-blue-800",
      Food: "bg-red-100 text-red-800",
    }
    return colors[category as keyof typeof colors] || "bg-gray-100 text-gray-800"
  }

  // Load Leaflet dynamically
  useEffect(() => {
    const loadLeaflet = async () => {
      if (typeof window === "undefined") return

      try {
        // Load Leaflet CSS
        if (!document.querySelector('link[href*="leaflet"]')) {
          const link = document.createElement("link")
          link.rel = "stylesheet"
          link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          document.head.appendChild(link)
        }

        // Load Leaflet JS
        if (!window.L) {
          await new Promise((resolve, reject) => {
            const script = document.createElement("script")
            script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
            script.onload = resolve
            script.onerror = reject
            document.head.appendChild(script)
          })
        }

        // Initialize map
        if (mapRef.current && window.L && !leafletMapRef.current) {
          const map = window.L.map(mapRef.current).setView([16.4322, 103.5056], 10)

          // Add OpenStreetMap tiles
          window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          }).addTo(map)

          leafletMapRef.current = map
          setIsMapLoaded(true)

          // Add markers for places
          displayPlaces.forEach((place, index) => {
            const marker = window.L.marker([place.coordinates.lat, place.coordinates.lng]).addTo(map)

            // Custom marker with number
            const customIcon = window.L.divIcon({
              html: `<div class="bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold border-2 border-white shadow-lg">${index + 1}</div>`,
              className: "custom-marker",
              iconSize: [32, 32],
              iconAnchor: [16, 16],
            })

            marker.setIcon(customIcon)

            // Add popup
            marker.bindPopup(`
              <div class="p-2">
                <h3 class="font-bold text-sm mb-1">${getPlaceName(place)}</h3>
                <p class="text-xs text-gray-600 mb-2">${getPlaceDescription(place)}</p>
                <div class="flex items-center gap-2 text-xs">
                  <span class="font-medium text-red-600">${place.price}</span>
                  <span class="text-yellow-500">★ ${place.rating}</span>
                </div>
              </div>
            `)

            marker.on("click", () => {
              setSelectedPlace(place)
            })
          })
        }
      } catch (error) {
        console.error("Failed to load Leaflet:", error)
      }
    }

    loadLeaflet()

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove()
        leafletMapRef.current = null
      }
    }
  }, [displayPlaces, language])

  // Add route visualization
  useEffect(() => {
    if (!leafletMapRef.current || !window.L || !showRoute) return

    // Remove existing route
    leafletMapRef.current.eachLayer((layer: any) => {
      if (layer instanceof window.L.Polyline) {
        leafletMapRef.current.removeLayer(layer)
      }
    })

    if (showRoute && displayPlaces.length > 1) {
      const coordinates = displayPlaces.map((place) => [place.coordinates.lat, place.coordinates.lng])
      const polyline = window.L.polyline(coordinates, { color: "red", weight: 3, opacity: 0.7 }).addTo(
        leafletMapRef.current,
      )
      leafletMapRef.current.fitBounds(polyline.getBounds(), { padding: [20, 20] })
    }
  }, [showRoute, displayPlaces])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {language === "th" ? "แผนที่สถานที่ท่องเที่ยว" : "Tourist Places Map"}
        </h2>
        <p className="text-gray-600">
          {language === "th" ? "สำรวจสถานที่น่าสนใจในจังหวัดกาฬสินธุ์" : "Explore interesting places in Kalasin Province"}
        </p>
      </div>

      {/* Map Controls */}
      <div className="flex flex-wrap gap-3 justify-center">
        <button
          onClick={() => setShowRoute(!showRoute)}
          className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
        >
          <Navigation className="w-4 h-4" />
          {language === "th" ? (showRoute ? "ซ่อนเส้นทาง" : "แสดงเส้นทาง") : showRoute ? "Hide Route" : "Show Route"}
        </button>

        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg border border-gray-200 text-sm">
          <MapPin className="w-4 h-4 text-red-500" />
          <span className="text-gray-700 font-medium">
            {language === "th" ? `${displayPlaces.length} สถานที่` : `${displayPlaces.length} Places`}
          </span>
        </div>
      </div>

      {/* Interactive Leaflet Map */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div ref={mapRef} className="w-full h-96 bg-gray-100" style={{ minHeight: "400px" }} />
        {!isMapLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500 mx-auto mb-2"></div>
              <p className="text-gray-600 text-sm">{language === "th" ? "กำลังโหลดแผนที่..." : "Loading map..."}</p>
            </div>
          </div>
        )}
      </div>

      {/* Places List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {displayPlaces.map((place, index) => (
          <div
            key={place.id}
            onClick={() => setSelectedPlace(place)}
            className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-all cursor-pointer border border-gray-100 hover:border-red-200"
          >
            <div className="flex items-start gap-3">
              <div className="flex items-center justify-center w-8 h-8 bg-red-500 text-white rounded-full text-sm font-bold flex-shrink-0">
                {index + 1}
              </div>
              <div className="flex-1">
                <img
                  src={place.image || "/placeholder.svg"}
                  alt={getPlaceName(place)}
                  className="w-full h-32 object-cover rounded mb-3"
                />
                <h4 className="font-bold text-gray-900 mb-1">{getPlaceName(place)}</h4>
                <p className="text-gray-600 text-sm mb-2 line-clamp-2">{getPlaceDescription(place)}</p>

                <div className="flex items-center gap-2 text-sm mb-2">
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  <span className="font-medium">{place.rating}</span>
                  <span className="text-gray-400">•</span>
                  <span className="font-bold text-red-600">{place.price}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className={`px-2 py-1 rounded-full text-xs ${getCategoryColor(place.category)}`}>
                    {place.category}
                  </span>
                  <div className="flex items-center gap-1">
                    {place.accessibility.wheelchair && <Wheelchair className="w-4 h-4 text-green-600" />}
                    {place.accessibility.senior && <Users className="w-4 h-4 text-blue-600" />}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Selected Place Details */}
      {selectedPlace && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-start gap-4">
            <img
              src={selectedPlace.image || "/placeholder.svg"}
              alt={getPlaceName(selectedPlace)}
              className="w-24 h-24 object-cover rounded-lg flex-shrink-0"
            />
            <div className="flex-1">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-bold text-xl text-gray-900">{getPlaceName(selectedPlace)}</h3>
                <button
                  onClick={() => setSelectedPlace(null)}
                  className="text-gray-400 hover:text-gray-600 text-xl font-bold"
                >
                  ×
                </button>
              </div>

              <p className="text-gray-600 mb-3">{getPlaceDescription(selectedPlace)}</p>

              <div className="flex flex-wrap items-center gap-4 text-sm mb-3">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  <span className="font-medium">{selectedPlace.rating}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span>{selectedPlace.openingHours}</span>
                </div>
                <span className="font-bold text-red-600">{selectedPlace.price}</span>
                <span className={`px-2 py-1 rounded-full text-xs ${getCategoryColor(selectedPlace.category)}`}>
                  {selectedPlace.category}
                </span>
              </div>

              {/* Accessibility Icons */}
              <div className="flex items-center gap-3">
                {selectedPlace.accessibility.wheelchair && (
                  <div className="flex items-center gap-1 text-green-600">
                    <Wheelchair className="w-4 h-4" />
                    <span className="text-xs">{language === "th" ? "รถเข็น" : "Wheelchair"}</span>
                  </div>
                )}
                {selectedPlace.accessibility.senior && (
                  <div className="flex items-center gap-1 text-blue-600">
                    <Users className="w-4 h-4" />
                    <span className="text-xs">{language === "th" ? "ผู้สูงอายุ" : "Senior"}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Info Notice */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <MapPin className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm">
            <p className="font-medium text-green-900 mb-1">
              {language === "th" ? "แผนที่ OpenStreetMap" : "OpenStreetMap Integration"}
            </p>
            <p className="text-green-700">
              {language === "th"
                ? "ใช้ Leaflet กับ OpenStreetMap ที่ฟรี 100% ไม่ต้อง API key หรือการตั้งค่าที่ซับซ้อน พร้อมฟีเจอร์แผนที่แบบโต้ตอบได้"
                : "Using Leaflet with OpenStreetMap - completely free, no API key required, with full interactive map features."}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
