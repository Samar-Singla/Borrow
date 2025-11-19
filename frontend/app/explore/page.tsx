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
     <main className="min-h-screen bg-gradient-to-b from-[#050B16] via-[#08152A] to-[#050B16] text-foreground">

        <div className="flex items-center justify-center min-h-[400px]">
          <div className="space-y-4 text-center">
            <Loader2 className="w-12 h-12 animate-spin mx-auto text-indigo-400" />
            <p className="text-slate-400">Loading items...</p>
          </div>
        </div>
      </main>
    )
  }

  return (
   <main className="min-h-screen bg-gradient-to-b from-[#0A192F] via-[#0F2850] to-[#0A192F] text-foreground">

   


      {/* Search & Filter */}
      <section className="px-8 py-12 max-w-7xl mx-auto">
        <div className="space-y-6">
          <div className="fade-in-up">
            <h1 className="text-5xl font-black text-balance-tight mb-2 text-slate-100">Explore Items</h1>
            <p className="text-slate-400">Find everything you need, shared by your community</p>
          </div>

          <div className="flex flex-col gap-6 fade-in-up" style={{ animationDelay: "0.1s" }}>
            <div className="flex items-center gap-3 group">
             <Search className="w-5 h-5 text-primary transition-colors group-focus-within:text-primary" />

<Input
  placeholder="Search items... camera, tent, tools..."
  value={searchTerm}
  onChange={(e) => setSearchTerm(e.target.value)}
  className="border-0 border-b-2 border-slate-800 bg-transparent px-3 py-4 text-lg text-slate-100 placeholder:text-slate-500 
             focus:border-primary focus:outline-none transition-colors rounded-sm"
/>

            </div>

            <div className="flex gap-3 overflow-x-auto pb-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-300 ${
                   selectedCategory === cat
  ? "bg-primary text-primary-foreground"
  : "border border-slate-700 hover:border-primary/60 text-slate-100"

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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, idx) => (
            <div
              key={item.id}
              className="stagger-in border border-slate-800 bg-slate-900 rounded-2xl hover-lift cursor-pointer transition-all duration-300 overflow-hidden shadow-sm hover:shadow-md group"
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              <div className="aspect-square w-full relative overflow-hidden">
                <Image
                  src={`http://localhost:8000${item.image}`}
                  alt={item.name}
                  fill={true}
                  unoptimized={true}
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <h3 className="text-lg font-black leading-tight text-slate-100">{item.name}</h3>
                  {item.description && (
                    <p className="text-sm text-slate-400 mt-2 line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-slate-100">{item.ownerName}</p>
                    
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-indigo-400 text-indigo-400" />
                    <span className="font-semibold text-slate-100">{item.ownerRating.toFixed(1)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
<div className="flex flex-col items-start gap-2">
  <span
    className={`text-xs font-semibold px-3 py-1 rounded-full ${
      item.status === "available"
        ? "bg-green-500/20 text-green-400"
        : "bg-slate-700 text-slate-400"
    }`}
  >
    {item.status === "available" ? "Available" : "Borrowed"}
  </span>
  <p className="text-xs text-slate-400 ml-1">{item.condition}</p>
</div>

<Button
  size="sm"
  disabled={
    item.status !== "available" ||
    userRequests.some(r => r.itemId === item.id)
  }
  className="bg-indigo-500 text-indigo-50 font-semibold interactive-grow disabled:opacity-50"
  onClick={() => setSelectedItem(item)}
>
  {userRequests.some(r => r.itemId === item.id) ? "Requested" : "Request"}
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