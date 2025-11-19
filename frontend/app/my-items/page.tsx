"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Plus, Trash2, Loader2, PackagePlus } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { itemsService, type Item } from "@/lib/items"
import { ProtectedRoute } from "@/components/ProtectedRoute"

//=================================================================
// Skeleton Card (Loading Placeholder)
//=================================================================
function SkeletonCard() {
  return (
    <div className="bg-gray-900/60 backdrop-blur-lg border border-white/10 rounded-2xl overflow-hidden animate-pulse">
      <div className="relative w-full h-48 bg-gray-700/50"></div>
      <div className="p-5">
        <div className="h-5 w-1/4 rounded-lg bg-gray-700/50"></div>
        <div className="h-6 w-3/4 rounded-lg bg-gray-700/50 mt-3"></div>
        <div className="h-4 w-full rounded-lg bg-gray-700/50 mt-2"></div>
        <div className="flex items-center justify-between pt-4 mt-4 border-t border-white/10">
          <div className="h-10 flex-1 rounded-lg bg-gray-700/50 mr-2"></div>
          <div className="h-10 w-10 rounded-lg bg-gray-700/50"></div>
        </div>
      </div>
    </div>
  )
}

//=================================================================
// My Items Page Content
//=================================================================
function MyItemsContent() {
  const { user } = useAuth()
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  useEffect(() => {
    loadItems()
  }, [user])

  const loadItems = async () => {
    if (!user) return
    setLoading(true)
    const response = await itemsService.getItemsByUserId(user.id)
    if (response.success && response.items) setItems(response.items)
    setLoading(false)
  }

  const toggleStatus = async (id: string) => {
    setTogglingId(id)
    const response = await itemsService.toggleItemStatus(id)
    if (response.success) {
      setItems(items.map((item) =>
        item.id === id
          ? { ...item, status: item.status === "available" ? "borrowed" : "available" }
          : item
      ))
    }
    setTogglingId(null)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this item?")) return
    setDeletingId(id)
    const response = await itemsService.deleteItem(id)
    if (response.success) {
      setItems(items.filter((item) => item.id !== id))
    }
    setDeletingId(null)
  }

  //=================================================================
  // Loading Skeleton State
  //=================================================================
  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-[#0A192F] via-[#0F2850] to-[#0A192F] text-foreground">
        <section className="px-6 sm:px-8 py-10 sm:py-14 max-w-6xl mx-auto pt-24 md:pt-32">
          <div className="mb-10 animate-pulse">
            <div className="h-12 w-1/3 rounded-lg bg-gray-700/50"></div>
            <div className="h-5 w-1/2 rounded-lg bg-gray-700/50 mt-4"></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        </section>
      </main>
    )
  }

  //=================================================================
  // Main Content
  //=================================================================
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#0A192F] via-[#0F2850] to-[#0A192F] text-foreground">
      <section className="relative z-10 px-6 sm:px-8 py-10 sm:py-14 max-w-6xl mx-auto pt-24 md:pt-32">
        <motion.div 
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-10 gap-6 sm:gap-0"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div>
            <h1 className="text-4xl sm:text-5xl font-black leading-tight text-white">My Items</h1>
            <p className="text-gray-400 mt-2 text-sm sm:text-base">
              Manage your shared and borrowed items easily
            </p>
          </div>
        </motion.div>

        {/* Empty State */}
        {items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col items-center justify-center text-center py-24 space-y-6 
                       border-2 border-dashed border-white/20 bg-gray-900/50 backdrop-blur-sm rounded-2xl shadow-sm"
          >
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center ring-8 ring-primary/5">
              <PackagePlus className="w-12 h-12 text-primary" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-white">No items yet</h2>
              <p className="text-gray-400 text-sm sm:text-base">
                Start sharing by adding your first item
              </p>
            </div>
            <Link href="/my-items/add">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button className="bg-primary text-primary-foreground font-semibold px-6 py-2.5
                               transition-all hover:shadow-lg hover:shadow-primary/30">
                  Add Your First Item
                </Button>
              </motion.div>
            </Link>
          </motion.div>
        ) : (
          /* Item Grid */
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            <AnimatePresence>
              {items.map((item, idx) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -50, transition: { duration: 0.2 } }}
                  transition={{ delay: idx * 0.05, duration: 0.4 }}
                  className="bg-gray-900/60 backdrop-blur-lg border border-white/10 rounded-2xl overflow-hidden 
                             shadow-sm hover:shadow-xl hover:border-primary/50 transition-all duration-300 flex flex-col 
                             hover:-translate-y-1 hover:shadow-primary/10"
                >
                  <div className="relative w-full h-48 bg-gray-800">
                    <Image
                      src={`http://localhost:8000${item.image}`}
                      alt={item.name}
                      fill
                      unoptimized={true}
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1 p-5 flex flex-col justify-between">
                    <div className="space-y-1 mb-3">
                      <h3 className="text-lg font-bold text-white">{item.name}</h3>
                      <p className="text-sm text-gray-400 capitalize">{item.category}</p>
                      {item.description && (
                        <p className="text-sm text-gray-400 line-clamp-3 mt-2">{item.description}</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-white/10">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => toggleStatus(item.id)}
                        disabled={togglingId === item.id}
                        className={`flex-1 mr-2 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer disabled:opacity-50 ${
                          item.status === "available"
                            ? "bg-accent/20 text-accent hover:bg-accent/30 hover:brightness-125"
                            : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                        }`}
                      >
                        {togglingId === item.id ? (
                          <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                        ) : (
                          item.status === "available" ? "Available" : "Borrowed"
                        )}
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                        className="p-2 hover:bg-destructive/10 rounded-lg text-gray-500 hover:text-destructive cursor-pointer disabled:opacity-50
                                   transition-colors"
                      >
                        {deletingId === item.id ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <Trash2 className="w-5 h-5" />
                        )}
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>
    </main>
  )
}

//=================================================================
// Default Export (Protected Route Wrapper)
//=================================================================
export default function MyItemsPage() {
  return (
    <ProtectedRoute>
      <MyItemsContent />
    </ProtectedRoute>
  )
}
