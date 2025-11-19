import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { AuthProvider } from "@/contexts/AuthContext"
import Header from "@/components/header" // ✅ Import your Header

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "BORROW - Share and Borrow Items",
  description: "A community platform for sharing and borrowing items",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          {/* ✅ Header visible globally (auto-hidden on login/signup/home) */}
          <Header />
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
