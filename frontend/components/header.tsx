"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { usePathname, useRouter } from "next/navigation"

export default function Header() {
  const pathname = usePathname()
  const router = useRouter()

  // Hide header on public pages
  if (pathname === "/" || pathname === "/login" || pathname === "/signup") {
    return null
  }

  const navItems = [
    { label: "Explore", href: "/explore" },
    { label: "My Items", href: "/my-items" },
    { label: "Requests", href: "/requests" },
  ]

  return (
    <header className="sticky top-0 z-50 bg-[#020617]/80 backdrop-blur-md border-b border-white/5">
      <nav className="flex items-center justify-between px-8 py-5 max-w-7xl mx-auto">
        {/* --- Logo Section --- */}
        <Link href="/explore" className="flex items-center gap-3 group">
          <div className="w-9 h-9 bg-gradient-to-br from-sky-400 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-sky-500/20 transition-transform group-hover:scale-105">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 2L2 7V17L12 22L22 17V7L12 2Z"
                fill="white"
                fillOpacity="0.9"
              />
              <path
                d="M2 7L12 12L22 7"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M12 12V22"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M22 17L12 12"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M2 17L12 12"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="text-xl font-black tracking-tight text-slate-100 group-hover:text-sky-400 transition-colors">BORROW</span>
        </Link>

        {/* --- Navigation + Logout --- */}
        <div className="flex items-center gap-4">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <Button
                variant="ghost"
                className={`text-sm font-semibold transition-all duration-300 hover:bg-white/5 hover:text-sky-400 ${
                  pathname === item.href 
                    ? "text-sky-400 bg-sky-500/10" 
                    : "text-slate-400"
                }`}
              >
                {item.label}
              </Button>
            </Link>
          ))}
          <Link href="/my-items/add">
            <Button
              variant="default"
              className="bg-gradient-to-r from-sky-400 to-indigo-500 text-white border-0 font-semibold shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 hover:scale-105 transition-all duration-300"
            >
              Add Item
            </Button>
          </Link>

          <Button
            variant="ghost"
            className="text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
            onClick={() => router.push("/")}
          >
            Logout
          </Button>
        </div>
      </nav>
    </header>
  )
}
