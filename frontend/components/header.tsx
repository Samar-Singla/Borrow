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
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      <nav className="flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        {/* --- Logo Section --- */}
        <Link href="/explore" className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#2563eb] rounded-lg flex items-center justify-center">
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
                fillOpacity="0.5"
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
          <span className="text-xl font-black tracking-tight">BORROW</span>
        </Link>

        {/* --- Navigation + Logout --- */}
        <div className="flex items-center gap-4">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <Button
                variant={pathname === item.href ? "default" : "ghost"}
                className="text-sm font-medium"
              >
                {item.label}
              </Button>
            </Link>
          ))}
          <Link href="/my-items/add">
  <Button
    variant={pathname === "/my-items/add" ? "default" : "ghost"}
    className="text-sm font-medium"
  >
    Add Item
  </Button>
</Link>

          <Button
            variant="ghost"
            className="text-sm font-medium"
            onClick={() => router.push("/")}
          >
            Logout
          </Button>
        </div>
      </nav>
    </header>
  )
}
