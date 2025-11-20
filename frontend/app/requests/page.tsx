"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { CheckCircle, XCircle, Loader2, Clock, Package, Star } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { requestsService, type BorrowRequest } from "@/lib/requests"
import { ProtectedRoute } from "@/components/ProtectedRoute"

function RequestsContent() {
  const { user } = useAuth()
  const [incomingRequests, setIncomingRequests] = useState<BorrowRequest[]>([])
  const [outgoingRequests, setOutgoingRequests] = useState<BorrowRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState<string | null>(null)

  useEffect(() => {
    loadRequests()
  }, [user])

  const loadRequests = async () => {
    if (!user) return

    setLoading(true)

    // Load incoming requests (for items I own)
    const incomingResponse = await requestsService.getRequestsByOwnerId(user.id)
    if (incomingResponse.success && incomingResponse.requests) {
      setIncomingRequests(incomingResponse.requests)
    }

    // Load outgoing requests (items I requested)
    const outgoingResponse = await requestsService.getRequestsByRequesterId(user.id)
    if (outgoingResponse.success && outgoingResponse.requests) {
      setOutgoingRequests(outgoingResponse.requests)
    }

    setLoading(false)
  }

  const handleApprove = async (id: string) => {
    setProcessingId(id)
    const response = await requestsService.approveRequest(id)
    
    if (response.success) {
      setIncomingRequests(
        incomingRequests.map((r) => (r.id === id ? { ...r, status: "approved" as const } : r))
      )
    }
    
    setProcessingId(null)
  }

  const handleReject = async (id: string) => {
    if (!confirm("Are you sure you want to reject this request?")) return

    setProcessingId(id)
    const response = await requestsService.rejectRequest(id)
    
    if (response.success) {
      setIncomingRequests(incomingRequests.filter((r) => r.id !== id))
    }
    
    setProcessingId(null)
  }

  const handleCancelRequest = async (id: string) => {
    if (!confirm("Are you sure you want to cancel this request?")) return

    setProcessingId(id)
    const response = await requestsService.deleteRequest(id)
    
    if (response.success) {
      setOutgoingRequests(outgoingRequests.filter((r) => r.id !== id))
    }
    
    setProcessingId(null)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-primary/20 text-primary"
      case "approved":
        return "bg-accent/20 text-accent"
      case "rejected":
        return "bg-destructive/20 text-destructive"
      case "completed":
        return "bg-secondary/20 text-secondary"
      default:
        return "bg-muted/10 text-muted-foreground"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="w-4 h-4" />
      case "approved":
        return <CheckCircle className="w-4 h-4" />
      case "rejected":
        return <XCircle className="w-4 h-4" />
      case "completed":
        return <Package className="w-4 h-4" />
      default:
        return null
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#020617] text-foreground pt-20">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="space-y-4 text-center">
            <Loader2 className="w-12 h-12 animate-spin mx-auto text-sky-400" />
            <p className="text-slate-400">Loading requests...</p>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#020617] text-foreground pt-8">
      <section className="px-8 py-12 max-w-7xl mx-auto">
        <div className="fade-in-up mb-16 text-center">
          <h1 className="text-5xl font-black text-slate-50 mb-3">Requests</h1>
          <p className="text-slate-400 text-lg">Manage your community exchanges</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Incoming Requests */}
          <div className="space-y-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-3">
                Incoming
                {incomingRequests.length > 0 && (
                  <span className="px-2.5 py-0.5 bg-sky-500/20 text-sky-400 rounded-full text-xs font-bold border border-sky-500/20">
                    {incomingRequests.filter(r => r.status === "pending").length} NEW
                  </span>
                )}
              </h2>
            </div>

            {incomingRequests.length === 0 ? (
              <div className="border border-dashed border-slate-800 bg-slate-900/30 rounded-3xl p-16 text-center space-y-4">
                <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto ring-1 ring-white/5">
                  <Package className="w-8 h-8 text-slate-600" />
                </div>
                <div>
                    <p className="font-bold text-slate-300 text-lg">No incoming requests</p>
                    <p className="text-slate-500 mt-1">When someone wants your items, they'll show up here.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {incomingRequests.map((req, idx) => (
                  <div
                    key={req.id}
                    className="stagger-in border border-slate-800 bg-slate-900/60 backdrop-blur-sm rounded-2xl p-6 space-y-5 shadow-sm hover:border-sky-500/30 transition-colors"
                    style={{ animationDelay: `${idx * 0.05}s` }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-bold text-slate-100">{req.itemName}</h3>
                        <div className="flex items-center gap-2 mt-1">
                            <div className="w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center text-xs text-indigo-300 font-bold">
                                {req.requesterName.charAt(0)}
                            </div>
                            <span className="text-sm text-slate-400">{req.requesterName}</span>
                        </div>
                      </div>
                      <div
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${getStatusColor(req.status)}`}
                      >
                        {getStatusIcon(req.status)}
                        {req.status}
                      </div>
                    </div>

                    {/* Urgency / Context */}
                    {req.rating > 0 && (
                        <div className="bg-slate-950/50 rounded-xl p-3 flex items-center gap-3 border border-white/5">
                            <span className="text-xs font-bold text-slate-500 uppercase">Urgency</span>
                             <div className="flex gap-0.5">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <Star 
                                        key={i} 
                                        className={`w-3.5 h-3.5 ${i < req.rating ? "fill-amber-400 text-amber-400" : "text-slate-700"}`} 
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    {req.status === "pending" && (
                      <div className="grid grid-cols-2 gap-3 pt-2">
                        <Button
                          onClick={() => handleApprove(req.id)}
                          disabled={processingId === req.id}
                          className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 font-bold"
                        >
                          {processingId === req.id ? <Loader2 className="w-4 h-4 animate-spin" /> : "Approve"}
                        </Button>
                        <Button
                          onClick={() => handleReject(req.id)}
                          disabled={processingId === req.id}
                          className="bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 font-bold"
                        >
                          Reject
                        </Button>
                      </div>
                    )}

                    {req.status === "approved" && (
                       <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-3 flex items-start gap-3">
                          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                          <div>
                              <p className="text-sm font-bold text-emerald-400">Request Approved</p>
                              <p className="text-xs text-emerald-300/70 mt-0.5">Please coordinate the exchange via email: <span className="text-emerald-200 underline">{req.requesterEmail}</span></p>
                          </div>
                       </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Outgoing Requests */}
          <div className="space-y-8">
             <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-bold text-slate-100">Sent Requests</h2>
            </div>

            {outgoingRequests.length === 0 ? (
               <div className="border border-dashed border-slate-800 bg-slate-900/30 rounded-3xl p-16 text-center space-y-4">
                <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto ring-1 ring-white/5">
                  <Clock className="w-8 h-8 text-slate-600" />
                </div>
                <div>
                    <p className="font-bold text-slate-300 text-lg">No sent requests</p>
                    <p className="text-slate-500 mt-1">Items you request from others will appear here.</p>
                </div>
                <Link href="/explore">
                    <Button variant="link" className="text-sky-400 font-bold mt-2">Browse Items &rarr;</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {outgoingRequests.map((req, idx) => (
                  <div
                    key={req.id}
                     className="stagger-in border border-slate-800 bg-slate-900/60 backdrop-blur-sm rounded-2xl p-6 space-y-5 shadow-sm"
                     style={{ animationDelay: `${idx * 0.05}s` }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-bold text-slate-100">{req.itemName}</h3>
                        <p className="text-sm text-slate-500 mt-1">Owner: <span className="text-slate-300">{req.ownerName}</span></p>
                      </div>
                      <div
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${getStatusColor(req.status)}`}
                      >
                        {getStatusIcon(req.status)}
                        {req.status}
                      </div>
                    </div>

                    {req.status === "pending" && (
                        <div className="pt-2">
                            <Button
                                onClick={() => handleCancelRequest(req.id)}
                                disabled={processingId === req.id}
                                variant="ghost"
                                className="w-full text-slate-400 hover:text-red-400 hover:bg-red-500/10 h-auto py-2 text-xs font-semibold"
                            >
                                {processingId === req.id ? <Loader2 className="w-3 h-3 animate-spin mr-2" /> : null}
                                Cancel Request
                            </Button>
                        </div>
                    )}

                    {req.status === "approved" && (
                         <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-3 flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0 text-emerald-400">
                              <CheckCircle className="w-4 h-4" />
                          </div>
                          <div>
                              <p className="text-sm font-bold text-emerald-400">Approved!</p>
                              <p className="text-xs text-emerald-300/70 mt-1">
                                  Contact <span className="font-semibold text-emerald-200">{req.ownerName}</span> at <span className="underline">{req.ownerEmail}</span> to pick up your item.
                              </p>
                          </div>
                       </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
  }

export default function RequestsPage() {
  return (
    <ProtectedRoute>
      <RequestsContent />
    </ProtectedRoute>
  )
}