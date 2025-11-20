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
      <main className="min-h-screen bg-[#020617] text-foreground pt-20">
        <section className="px-6 sm:px-8 py-10 sm:py-14 max-w-6xl mx-auto">
          <div className="mb-10 animate-pulse">
            <div className="h-12 w-1/3 rounded-lg bg-gray-800"></div>
            <div className="h-5 w-1/2 rounded-lg bg-gray-800 mt-4"></div>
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
    <main className="min-h-screen bg-[#020617] text-foreground pt-8">
      <section className="relative z-10 px-6 sm:px-8 py-10 max-w-7xl mx-auto">
        <motion.div 
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-12 gap-6 sm:gap-0 border-b border-slate-800 pb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div>
            <h1 className="text-4xl sm:text-5xl font-black leading-tight text-slate-50">My Items</h1>
            <p className="text-slate-400 mt-2 text-lg">
              Manage your shared collection
            </p>
          </div>
          <Link href="/my-items/add">
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button className="bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-bold px-8 py-6 text-lg rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all">
                <Plus className="w-5 h-5 mr-2" /> Add New Item
              </Button>
            </motion.div>
          </Link>
        </motion.div>

        {/* Empty State */}
        {items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col items-center justify-center text-center py-32 space-y-8 
                       border-2 border-dashed border-slate-800 bg-slate-900/30 rounded-3xl"
          >
            <div className="w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center ring-1 ring-white/10">
              <PackagePlus className="w-10 h-10 text-slate-500" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-slate-200">Your inventory is empty</h2>
              <p className="text-slate-400 max-w-md mx-auto">
                Start contributing to the community by listing an item you are willing to share.
              </p>
            </div>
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
                  className="group bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden 
                             hover:border-sky-500/30 hover:shadow-2xl hover:shadow-sky-900/10 transition-all duration-300 flex flex-col"
                >
                  <div className="relative w-full aspect-[4/3] bg-slate-950 overflow-hidden">
                    <Image
                      src={`http://localhost:8000${item.image}`}
                      alt={item.name}
                      fill
                      unoptimized={true}
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-4 right-4 flex gap-2">
                        <button
                            onClick={() => handleDelete(item.id)}
                            disabled={deletingId === item.id}
                            className="p-2 bg-slate-950/50 backdrop-blur-md border border-white/10 rounded-full text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50"
                        >
                             {deletingId === item.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                        </button>
                    </div>
                    <div className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-slate-950 to-transparent opacity-80" />
                    <div className="absolute bottom-4 left-5 right-5">
                        <h3 className="text-xl font-bold text-white truncate">{item.name}</h3>
                        <p className="text-sm text-slate-300 capitalize opacity-80">{item.category}</p>
                    </div>
                  </div>

                  <div className="flex-1 p-5 flex flex-col justify-between gap-4">
                    {item.description && (
                        <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed">{item.description}</p>
                    )}

                    <div className="pt-4 border-t border-slate-800/50">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => toggleStatus(item.id)}
                        disabled={togglingId === item.id}
                        className={`w-full py-3 rounded-xl text-sm font-bold transition-all shadow-lg flex items-center justify-center gap-2 ${
                          item.status === "available"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20"
                            : "bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700"
                        }`}
                      >
                        {togglingId === item.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <>
                            <span className={`w-2 h-2 rounded-full ${item.status === 'available' ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                            {item.status === "available" ? "Mark as Borrowed" : "Mark as Available"}
                            </>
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
