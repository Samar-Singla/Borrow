"use client"

import { useState, useEffect } from "react"
import { Search, X, Star, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import Image from "next/image" // 👈 ADD THIS LINE
import { useAuth } from "@/contexts/AuthContext"
import { itemsService, type Item } from "@/lib/items"
import { requestsService, type BorrowRequest } from "@/lib/requests"
import { ProtectedRoute } from "@/components/ProtectedRoute"

function ExploreContent() {
  const { user, logout } = useAuth()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedItem, setSelectedItem] = useState<Item | null>(null)
  const [rating, setRating] = useState(0)
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [requesting, setRequesting] = useState(false)
  const [requestSuccess, setRequestSuccess] = useState(false)
  const [userRequests, setUserRequests] = useState<BorrowRequest[]>([])  // ✅ Add this line here


  const categories = ["all", "Photography", "Outdoor", "Tech", "Audio", "Music", "Tools", "Sports", "Other"]

useEffect(() => {
  loadItems();
  loadUserRequests();
}, []);

const loadUserRequests = async () => {
  if (!user) return;
  const response = await requestsService.getRequestsByRequesterId(user.id);
  if (response.success && response.requests) {
    setUserRequests(response.requests);
  }
};

  const loadItems = async () => {
    setLoading(true)
    const response = await itemsService.getAllItems()
    
    if (response.success && response.items) {
      // Filter out user's own items
      const otherUsersItems = response.items.filter(item => item.ownerId !== user?.id)
      setItems(otherUsersItems)
    }
    
    setLoading(false)
  }

  const filteredItems = items.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const handleRequest = async () => {
    if (!selectedItem || !user) return

    setRequesting(true)
    
    const response = await requestsService.createRequest({
      itemId: selectedItem.id,
      itemName: selectedItem.name,
      requesterId: user.id,
      requesterName: user.name,
      requesterEmail: user.email,
      ownerId: selectedItem.ownerId,
      ownerName: selectedItem.ownerName,
      ownerEmail: selectedItem.ownerEmail,
      rating: rating,
    })

    setRequesting(false)

    if (response.success) {
      setRequestSuccess(true)
      setTimeout(() => {
        setSelectedItem(null)
        setRating(0)
        setRequestSuccess(false)
      }, 2000)
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#020617] text-foreground pt-20">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="space-y-4 text-center">
            <Loader2 className="w-12 h-12 animate-spin mx-auto text-sky-400" />
            <p className="text-slate-400">Loading items...</p>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#020617] text-foreground pt-8">
      {/* Search & Filter */}
      <section className="px-8 py-8 max-w-7xl mx-auto">
        <div className="space-y-8">
          <div className="fade-in-up text-center max-w-2xl mx-auto">
            <h1 className="text-5xl font-black text-balance-tight mb-3 text-slate-50">Explore Items</h1>
            <p className="text-slate-400 text-lg">Find everything you need, shared by your community</p>
          </div>

          <div className="flex flex-col gap-6 fade-in-up max-w-4xl mx-auto" style={{ animationDelay: "0.1s" }}>
            <div className="relative group">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <Search className="w-5 h-5 text-slate-500 group-focus-within:text-sky-400 transition-colors" />
              </div>
              <Input
                placeholder="Search items... camera, tent, tools..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-800 hover:border-slate-700 focus:border-sky-500/50 focus:ring-4 focus:ring-sky-500/10 rounded-2xl py-6 pl-12 text-lg text-slate-100 placeholder:text-slate-600 transition-all"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-4 justify-center mask-linear">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all duration-300 ${
                    selectedCategory === cat
                      ? "bg-gradient-to-r from-sky-400 to-indigo-500 text-white shadow-lg shadow-indigo-500/25 scale-105"
                      : "bg-slate-900 border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200 hover:border-slate-700"
                  }`}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Items Grid */}
      <section className="px-8 pb-24 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredItems.map((item, idx) => (
            <div
              key={item.id}
              className="stagger-in bg-slate-900/40 border border-slate-800/60 rounded-3xl overflow-hidden hover:border-sky-500/30 hover:shadow-2xl hover:shadow-sky-900/10 transition-all duration-500 group flex flex-col"
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              <div className="aspect-[4/3] w-full relative overflow-hidden bg-slate-950">
                <Image
                  src={`http://localhost:8000${item.image}`}
                  alt={item.name}
                  fill={true}
                  unoptimized={true}
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-60" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                    <div className="flex flex-col items-start gap-1">
                        <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md backdrop-blur-md ${
                            item.status === "available"
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/20"
                                : "bg-slate-500/20 text-slate-300 border border-slate-500/20"
                            }`}
                        >
                            {item.status === "available" ? "Available" : "Borrowed"}
                        </span>
                    </div>
                    <div className="flex items-center gap-1 bg-slate-950/50 backdrop-blur-md px-2 py-1 rounded-lg border border-white/5">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span className="font-bold text-xs text-slate-200">{item.ownerRating.toFixed(1)}</span>
                    </div>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col gap-4">
                <div>
                  <div className="flex justify-between items-start gap-2 mb-1">
                     <h3 className="text-xl font-bold leading-tight text-slate-100 group-hover:text-sky-400 transition-colors">{item.name}</h3>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                     <span className="w-5 h-5 rounded-full bg-indigo-500/20 flex items-center justify-center text-xs text-indigo-300 font-bold">
                        {item.ownerName.charAt(0)}
                     </span>
                     <span>{item.ownerName}</span>
                     <span className="w-1 h-1 rounded-full bg-slate-700" />
                     <span className="truncate">{item.category}</span>
                  </div>
                  {item.description && (
                    <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="mt-auto pt-4 border-t border-slate-800/50 flex items-center justify-between">
                   <p className="text-xs font-medium text-slate-500 bg-slate-800/50 px-2 py-1 rounded-md">
                      {item.condition}
                   </p>
                   <Button
                        size="sm"
                        disabled={
                            item.status !== "available" ||
                            userRequests.some(r => r.itemId === item.id)
                        }
                        className={`font-semibold shadow-lg transition-all duration-300 ${
                            userRequests.some(r => r.itemId === item.id) 
                            ? "bg-slate-800 text-slate-400"
                            : "bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white shadow-indigo-500/20 hover:shadow-indigo-500/40 hover:-translate-y-0.5"
                        }`}
                        onClick={() => setSelectedItem(item)}
                    >
                        {userRequests.some(r => r.itemId === item.id) ? "Requested" : "Request Item"}
                    </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredItems.length === 0 && !loading && (
          <div className="text-center py-24 space-y-4">
            <p className="text-2xl font-bold text-slate-100">No items found</p>
            <p className="text-slate-400">Try adjusting your search or filters</p>
          </div>
        )}
      </section>

      {/* Request Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full space-y-6 p-8 fade-in-up shadow-xl">
            {requestSuccess ? (
              <div className="text-center py-8 space-y-4">
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
                  <svg className="w-8 h-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-2xl font-black text-slate-100">Request Sent!</h2>
                <p className="text-slate-400">The owner will review your request</p>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-3xl font-black mb-2 text-slate-100">Request Item</h2>
                    <p className="text-slate-400">{selectedItem.name}</p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedItem(null)
                      setRating(0)
                    }}
                    className="p-2 hover:bg-slate-800 text-slate-400 hover:text-slate-100 rounded-xl transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Item Preview */}
                  <div className="w-full h-40 rounded-2xl border border-slate-800 relative overflow-hidden">
                    <Image
                      src={`http://localhost:8000${selectedItem.image}`}
                      alt={selectedItem.name}
                      fill={true}
                      unoptimized={true}
                      className="object-cover"
                    />
                  </div>

                  {/* Owner Info */}
                  <div className="flex items-center gap-4 p-4 bg-slate-800 rounded-2xl border border-slate-700">
                    <div className="w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center text-xl text-indigo-300">
                      {selectedItem.ownerName.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-slate-100">{selectedItem.ownerName}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="w-4 h-4 fill-indigo-400 text-indigo-400" />
                        <span className="text-sm text-slate-400">
                          {selectedItem.ownerRating.toFixed(1)} ({selectedItem.ownerRatingCount} reviews)
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Rating System */}
                  <div className="space-y-3">
                    <p className="text-sm font-semibold text-slate-100">How urgently do you need this?</p>
                    <div className="flex gap-2 justify-center">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button key={star} onClick={() => setRating(star)} className="transition-transform hover:scale-110">
                          <Star
                            className={`w-8 h-8 ${star <= rating ? "fill-indigo-400 text-indigo-400" : "text-slate-600"}`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4">
                    <Button
                      variant="outline"
                      className="flex-1 border-slate-700 hover:bg-slate-800 bg-transparent text-slate-100"
                      onClick={() => {
                        setSelectedItem(null)
                        setRating(0)
                      }}
                      disabled={requesting}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleRequest}
                      className="flex-1 bg-indigo-500 text-indigo-50 font-semibold interactive-grow"
                      disabled={requesting}
                    >
                      {requesting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          Sending...
                        </>
                      ) : (
                        "Send Request"
                      )}
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  )
}

export default function ExplorePage() {
  return (
    <ProtectedRoute>
      <ExploreContent />
    </ProtectedRoute>
  )
}