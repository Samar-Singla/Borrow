"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

// Import animation libraries
import { motion } from "framer-motion"

// Import existing components & hooks
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Loader2, AlertCircle, Upload, Plus, PackagePlus } from "lucide-react" // Added icons
import { useAuth } from "@/contexts/AuthContext"
import { itemsService } from "@/lib/items" // itemsService logic is untouched
import { ProtectedRoute } from "@/components/ProtectedRoute"

//=================================================================
// 1. Sticky Header Component (Consistent with my-items page)
//=================================================================
function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-gray-950/70 backdrop-blur-lg border-b border-white/10">
      <nav className="max-w-7xl mx-auto px-6 sm:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            {/* Simple logo for "Borrow" */}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" fill="hsl(var(--primary-foreground))" fillOpacity="0.5"/>
              <path d="M2 7L12 12L22 7" stroke="hsl(var(--primary-foreground))" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 12V22" stroke="hsl(var(--primary-foreground))" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M22 17L12 12" stroke="hsl(var(--primary-foreground))" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 17L12 12" stroke="hsl(var(--primary-foreground))" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="text-xl font-black tracking-tight text-white">BORROW</span>
        </div>
        
        {/* Navigation */}
        <div className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link href="/explore" className="text-gray-400 transition-colors hover:text-primary">
            Explore
          </Link>
          <Link href="/my-items" className="text-gray-400 transition-colors hover:text-primary">
            My Items
          </Link>
          <Link href="/requests" className="text-gray-400 transition-colors hover:text-primary">
            Requests
          </Link>
        </div>

        {/* This button is already "Add Item", so it's highlighted */}
        {/* --- THIS BLOCK IS FIXED --- */}
        {/* The <Link> is now the parent, and `asChild` is removed. */}
        <Link href="/my-items/add">
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button className="bg-primary text-primary-foreground font-semibold flex items-center gap-2
                           transition-all hover:shadow-lg hover:shadow-primary/30">
              <Plus className="w-5 h-5" />
              <span className="hidden sm:inline">Add Item</span>
            </Button>
          </motion.div>
        </Link>
        {/* --- END OF FIX --- */}

      </nav>
    </header>
  )
}

//=================================================================
// 2. UPDATED: AddItemContent Component
//=================================================================
function AddItemContent() {
  // --- All your logic is 100% UNCHANGED ---
  const { user } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [file, setFile] = useState<File | null>(null)

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    condition: "",
  })

  const categories = ["Photography", "Outdoor", "Tech", "Audio", "Music", "Tools", "Sports", "Other"]
  const conditions = ["Like New", "Excellent", "Good", "Fair"]

  // Your handleSubmit logic for local-storage is 100% UNCHANGED
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!user) {
      setError("You must be logged in to add items")
      return
    }
    if (!formData.name || !formData.category || !formData.condition || !file) {
      setError("Please fill in all required fields and upload an image")
      return
    }
    setLoading(true)
    try {
      const formDataUpload = new FormData();
      formDataUpload.append('image', file); 
      const response = await fetch('http://localhost:8000/api/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('borrow_auth_token')}`
        },
        body: formDataUpload,
      });
      if (!response.ok) {
        throw new Error('Local file upload failed. Is your backend server running?');
      }
      const uploadResult = await response.json();
      const imageUrl = uploadResult.imageUrl; 
      const itemResponse = await itemsService.createItem({
        name: formData.name,
        description: formData.description,
        category: formData.category,
        condition: formData.condition,
        image: imageUrl, 
      })
      setLoading(false)
      if (itemResponse.success) {
        router.push("/my-items")
      } else {
        setError(itemResponse.message || "Failed to create item")
      }
    } catch (err: any) {
      setLoading(false);
      setError(err.message || "An unexpected error occurred");
    }
  }
  // --- End of unchanged logic ---

  // Main Return (Redesigned)
  return (
    // NEW: Dark gradient background
   <main className="min-h-screen bg-gradient-to-b from-[#0A192F] via-[#0F2850] to-[#0A192F] text-foreground">

      

      {/* NEW: Added pt-24 for the sticky header */}
      <section className="relative z-10 px-6 sm:px-8 py-12 md:py-16 pt-24 md:pt-32 max-w-2xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Link
            href="/my-items"
            className="flex items-center gap-2 text-gray-400 hover:text-primary mb-8 transition-colors w-fit"
          >
            <ArrowLeft className="w-4 h-4" /> Back to My Items
          </Link>

          <div className="mb-10">
            <h1 className="text-4xl md:text-5xl font-black text-balance-tight text-white">Add New Item</h1>
            <p className="text-gray-400 mt-2">Share something you'd like to lend to the community</p>
          </div>

          {/* NEW: Form is now a "glassy" card */}
          <form 
            onSubmit={handleSubmit} 
            className="border border-white/10 bg-gray-900/60 backdrop-blur-lg rounded-2xl p-6 md:p-8 space-y-6 shadow-xl"
          >
            {error && (
              <div className="bg-destructive/20 border border-destructive/30 text-destructive rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}

            {/* NEW: File uploader (Dark theme) */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-200">
                Item Image <span className="text-destructive">*</span>
              </label>
              <label 
                htmlFor="file-upload" 
                className={`flex flex-col items-center justify-center w-full h-40 border-2 border-white/20 border-dashed rounded-lg cursor-pointer 
                            bg-gray-800/50 hover:bg-gray-800/70 transition-colors
                            ${file ? 'border-primary/50' : 'hover:border-primary/40'}`}
              >
                {file ? (
                  <div className="text-center">
                    <PackagePlus className="w-10 h-10 text-primary mx-auto" />
                    <p className="text-sm font-semibold text-primary mt-2">{file.name}</p>
                    <p className="text-xs text-gray-400 mt-1">Click to change image</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                    <Upload className="w-8 h-8 mb-3 text-gray-500" />
                    <p className="mb-2 text-sm text-gray-400">
                      <span className="font-semibold text-primary">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-gray-500">PNG, JPG, or WEBP (MAX. 4MB)</p>
                  </div>
                )}
                <Input 
                  id="file-upload" 
                  type="file" 
                  className="hidden" 
                  accept="image/png, image/jpeg, image/webp"
                  onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
                  required
                />
              </label>
            </div>

            {/* NEW: Inputs (Dark theme) */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-200">
                Item Name <span className="text-destructive">*</span>
              </label>
              <Input
                placeholder="e.g., Vintage Film Camera"
                value={formData.name}
                // ✅ FIXED TYPO: e.g.target.value -> e.target.value
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="bg-gray-800/50 border-white/20 placeholder:text-gray-500"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-200">Description</label>
              <textarea
                placeholder="Describe your item, how it works, care instructions..."
                rows={4}
                value={formData.description}
                // ✅ FIXED TYPO: e.g.target.value -> e.target.value
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-gray-800/50 border-white/20 placeholder:text-gray-500 rounded-xl p-4 text-sm 
                           focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-200">
                  Category <span className="text-destructive">*</span>
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-gray-800/50 border-white/20 rounded-xl p-3 text-sm 
                             focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none"
                  required
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-200">
                  Condition <span className="text-destructive">*</span>
                </label>
                <select
                  value={formData.condition}
                  onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                  className="w-full bg-gray-800/50 border-white/20 rounded-xl p-3 text-sm 
                             focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none"
                  required
                >
                  <option value="">Select condition</option>
                  {conditions.map((cond) => (
                    <option key={cond} value={cond}>
                      {cond}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* NEW: Buttons (with framer-motion) */}
            <div className="flex gap-4 pt-6 border-t border-white/10">
              {/* Fixed: Link inside Button with asChild */}
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex-1 h-full">
                <Button 
                  asChild
                  type="button"
                  variant="outline" 
                  className="w-full h-full font-semibold bg-transparent border-white/20 hover:bg-white/10 hover:text-white"
                  disabled={loading}
                >
                  <Link href="/my-items">
                    Cancel
                  </Link>
                </Button>
              </motion.div>
              
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex-1">
                <Button 
                  type="submit"
                  className="w-full bg-primary text-primary-foreground font-semibold 
                             transition-all hover:shadow-lg hover:shadow-primary/30"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Creating...
                    </>
                  ) : (
                    "List Item"
                  )}
                </Button>
              </motion.div>
            </div>
          </form>
        </motion.div>
      </section>
    </main>
  )
}

// Your unchanged default export
export default function AddItemPage() {
  return (
    <ProtectedRoute>
      <AddItemContent />
    </ProtectedRoute>
  )
}