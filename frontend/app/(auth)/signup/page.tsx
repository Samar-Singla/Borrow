"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowRight, AlertCircle, Loader2 } from "lucide-react" // Added Loader2
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"
import { motion } from "framer-motion" // NEW: Import motion

export default function SignupPage() {
  // --- All your logic is 100% UNCHANGED ---
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()
  const { signup } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    // Basic validation (UNCHANGED)
    if (password.length < 6) {
      setError("Password must be at least 6 characters")
      setLoading(false)
      return
    }

    const result = await signup(name, email, password)

    if (result.success) {
      router.push("/explore")
    } else {
      setError(result.message || "Signup failed")
      setLoading(false)
    }
  }
  // --- End of unchanged logic ---

  return (
    // NEW: Dark gradient background
    <main className="min-h-screen bg-gray-950 text-white bg-gradient-to-br from-gray-950 via-gray-900 to-black flex items-center justify-center px-6 py-12 relative overflow-hidden">
      
      {/* NEW: Self-contained styles for floating blobs */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        .float { animation: float 8s ease-in-out infinite; }
      `}</style>
      
      {/* NEW: Floating background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full mix-blend-multiply filter blur-[100px] opacity-50 float" style={{ animationDelay: '0s' }} />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full mix-blend-multiply filter blur-[100px] opacity-50 float" style={{ animationDelay: '2s' }} />
      </div>

      {/* NEW: Glassy card with motion */}
      <motion.div 
        className="w-full max-w-md space-y-8 z-10 border border-white/10 bg-gray-900/60 backdrop-blur-lg rounded-2xl p-8 shadow-2xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="space-y-2">
          {/* NEW: Consistent logo */}
          <Link href="/" className="flex items-center gap-3 w-fit mb-8">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" fill="hsl(var(--primary-foreground))" fillOpacity="0.5"/>
                <path d="M2 7L12 12L22 7" stroke="hsl(var(--primary-foreground))" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 12V22" stroke="hsl(var(--primary-foreground))" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M22 17L12 12" stroke="hsl(var(--primary-foreground))" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 17L12 12" stroke="hsl(var(--primary-foreground))" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="text-xl font-black tracking-tight text-white">BORROW</span>
          </Link>
          <h1 className="text-4xl font-black text-white">Join BORROW</h1>
          <p className="text-gray-400">Start borrowing and lending with your community</p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Error (Dark theme) */}
          {error && (
            <div className="bg-destructive/20 border border-destructive/30 text-destructive rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {/* Inputs (Dark theme) */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-200">Full Name</label>
            <Input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-gray-800/50 border-white/20 placeholder:text-gray-500"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-200">Email</label>
            <Input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-gray-800/50 border-white/20 placeholder:text-gray-500"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-200">Password</label>
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-gray-800/50 border-white/20 placeholder:text-gray-500"
              required
              minLength={6}
            />
            <p className="text-xs text-gray-500">Must be at least 6 characters</p>
          </div>

          {/* Button (with motion) */}
          <motion.div
            whileHover={{ scale: 1.02 }} // Subtle hover
            whileTap={{ scale: 0.98 }}  // Subtle tap
            className="pt-4"
          >
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-primary-foreground font-semibold mt-2 
                         flex items-center justify-center gap-2
                         transition-all hover:shadow-lg hover:shadow-primary/30"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  Create Account <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </motion.div>
        </form>

        <div className="text-center text-sm text-gray-400">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </div>
      </motion.div>
    </main>
  )
}