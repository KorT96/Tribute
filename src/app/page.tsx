'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Heart,
  MessageSquare,
  Shield,
  LogIn,
  LogOut,
  ChevronDown,
  Send,
  Clock,
  CheckCircle2,
  XCircle,
  Trash2,
  Menu,
  X,
  ArrowUp,
  Flower2,
  Sparkles,
  Sun,
  Moon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { format } from 'date-fns'

// ==================== TYPES ====================
interface Tribute {
  id: string
  name: string
  relationship: string | null
  message: string
  status: string
  createdAt: string
  updatedAt: string
}

interface TributeCounts {
  pending: number
  approved: number
  rejected: number
  total: number
}

interface AdminInfo {
  username: string
}

// ==================== MAIN APP ====================
export default function MemorialPage() {
  const [currentView, setCurrentView] = useState<'memorial' | 'admin'>('memorial')
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false)
  const [adminInfo, setAdminInfo] = useState<AdminInfo | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [showScrollTop, setShowScrollTop] = useState(false)

  // Check admin session on load
  useEffect(() => {
    let cancelled = false
    async function verify() {
      try {
        const res = await fetch('/api/admin/verify')
        if (res.ok && !cancelled) {
          const data = await res.json()
          setIsAdminLoggedIn(data.authenticated)
          setAdminInfo(data.admin)
        }
      } catch {
        // Not logged in
      }
    }
    verify()
    return () => { cancelled = true }
  }, [])

  // Scroll to top button
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 500)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleAdminLogin = async (username: string, password: string) => {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = await res.json()
      if (res.ok) {
        setIsAdminLoggedIn(true)
        setAdminInfo(data.admin)
        setCurrentView('admin')
        toast.success('Welcome, Admin')
      } else {
        toast.error(data.error || 'Login failed')
      }
    } catch {
      toast.error('Login failed')
    }
  }

  const handleAdminLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' })
    setIsAdminLoggedIn(false)
    setAdminInfo(null)
    setCurrentView('memorial')
    toast.success('Logged out successfully')
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flower2 className="h-6 w-6 text-rose-500" />
            <span className="font-serif text-lg font-semibold tracking-wide">
              Chizoma Amole
            </span>
            <span className="hidden sm:inline text-xs text-muted-foreground font-serif italic">
              (Nee Okereafor)
            </span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-3">
            <Button
              variant={currentView === 'memorial' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setCurrentView('memorial')}
            >
              <Heart className="h-4 w-4 mr-1" />
              Memorial
            </Button>
            {isAdminLoggedIn ? (
              <>
                <Button
                  variant={currentView === 'admin' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setCurrentView('admin')}
                >
                  <Shield className="h-4 w-4 mr-1" />
                  Admin Dashboard
                </Button>
                <Button variant="ghost" size="sm" onClick={handleAdminLogout}>
                  <LogOut className="h-4 w-4 mr-1" />
                  Logout
                </Button>
              </>
            ) : (
              <AdminLoginDialog onLogin={handleAdminLogin} />
            )}
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t overflow-hidden"
            >
              <div className="p-4 flex flex-col gap-2">
                <Button
                  variant={currentView === 'memorial' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => {
                    setCurrentView('memorial')
                    setMobileMenuOpen(false)
                  }}
                  className="justify-start"
                >
                  <Heart className="h-4 w-4 mr-2" />
                  Memorial
                </Button>
                {isAdminLoggedIn ? (
                  <>
                    <Button
                      variant={currentView === 'admin' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => {
                        setCurrentView('admin')
                        setMobileMenuOpen(false)
                      }}
                      className="justify-start"
                    >
                      <Shield className="h-4 w-4 mr-2" />
                      Admin Dashboard
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        handleAdminLogout()
                        setMobileMenuOpen(false)
                      }}
                      className="justify-start"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </Button>
                  </>
                ) : (
                  <div className="px-2">
                    <AdminLoginDialog onLogin={handleAdminLogin} onMobileClose={() => setMobileMenuOpen(false)} />
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Main Content */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          {currentView === 'memorial' ? (
            <motion.div
              key="memorial"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <MemorialView />
            </motion.div>
          ) : (
            <motion.div
              key="admin"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <AdminDashboard
                isLoggedIn={isAdminLoggedIn}
                onLogout={handleAdminLogout}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-muted/50 border-t mt-auto">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Flower2 className="h-4 w-4 text-rose-400" />
            <p className="text-sm text-muted-foreground font-serif italic">
              &ldquo;Those we love don&apos;t go away, they walk beside us every day.&rdquo;
            </p>
            <Flower2 className="h-4 w-4 text-rose-400" />
          </div>
          <p className="text-xs text-muted-foreground">
            In Loving Memory of Chizoma Amole (Nee Okereafor) &middot; May 8, 1985 – April 28, 2026 &middot; Forever in Our Hearts
          </p>
        </div>
      </footer>

      {/* Scroll to top */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="fixed bottom-6 right-6 z-50"
          >
            <Button
              size="icon"
              variant="secondary"
              className="rounded-full shadow-lg"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              <ArrowUp className="h-4 w-4" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ==================== ADMIN LOGIN DIALOG ====================
function AdminLoginDialog({ onLogin, onMobileClose }: { onLogin: (u: string, p: string) => void; onMobileClose?: () => void }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    await onLogin(username, password)
    setLoading(false)
    if (onMobileClose) onMobileClose()
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <LogIn className="h-4 w-4 mr-1" />
          Admin Login
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-rose-500" />
            Admin Login
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ==================== MEMORIAL VIEW ====================
function MemorialView() {
  return (
    <div>
      <HeroSection />
      <AboutSection />
      <TributeFormSection />
      <TributesSection />
    </div>
  )
}

// ==================== HERO SECTION ====================
function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0">
        <img
          src="/memorial-floral.png"
          alt="Memorial flowers"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-background" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 py-24 md:py-36 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <Flower2 className="h-12 w-12 text-rose-300 mx-auto mb-6" />
        </motion.div>

        {/* Portrait */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mb-8"
        >
          <div className="relative w-48 h-48 md:w-56 md:h-56 mx-auto">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-rose-300/30 via-amber-200/20 to-rose-400/30 blur-md" />
            <div className="relative w-full h-full rounded-full overflow-hidden border-4 border-white/30 shadow-2xl">
              <img
                src="/chizoma-portrait-formal.jpeg"
                alt="Chizoma Amole"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2">
              <Flower2 className="h-6 w-6 text-rose-300 drop-shadow-lg" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
        >
          <p className="text-rose-200 text-sm uppercase tracking-[0.3em] mb-4 font-medium">
            Celebrating the Life of
          </p>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="font-serif text-5xl md:text-7xl font-bold text-white mb-2 tracking-tight"
        >
          Chizoma Amole
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="text-white/60 font-serif italic text-lg mb-4"
        >
          (Nee Okereafor)
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          <Separator className="max-w-xs mx-auto bg-white/20 mb-6" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9 }}
          className="text-white/80 text-lg md:text-xl font-serif italic max-w-2xl mx-auto mb-6"
        >
          &ldquo;A beautiful soul who touched the lives of many. Her light will forever shine in our hearts.&rdquo;
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.0 }}
          className="flex items-center justify-center gap-4 text-white/70 text-sm"
        >
          <div className="flex items-center gap-1.5">
            <Sun className="h-4 w-4 text-rose-300" />
            <span>May 8, 1985</span>
          </div>
          <Separator className="w-8 bg-white/20" />
          <div className="flex items-center gap-1.5">
            <Moon className="h-4 w-4 text-rose-300" />
            <span>April 28, 2026</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.2 }}
          className="mt-6"
        >
          <Button
            variant="outline"
            className="text-white border-white/30 hover:bg-white/10"
            onClick={() => {
              document.getElementById('tribute-form')?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            Share a Tribute
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.5 }}
          className="mt-12"
        >
          <ChevronDown className="h-6 w-6 text-white/40 mx-auto animate-bounce" />
        </motion.div>
      </div>
    </section>
  )
}

// ==================== ABOUT SECTION ====================
function AboutSection() {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="max-w-5xl mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="relative w-full max-w-sm mx-auto aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl">
              <img
                src="/chizoma-portrait-smile.jpeg"
                alt="Chizoma Amole smiling"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
            </div>
            {/* Decorative frame */}
            <div className="absolute -top-3 -left-3 w-16 h-16 border-t-2 border-l-2 border-rose-300/40 rounded-tl-2xl" />
            <div className="absolute -bottom-3 -right-3 w-16 h-16 border-b-2 border-r-2 border-rose-300/40 rounded-br-2xl" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <div>
              <p className="text-rose-500 text-sm uppercase tracking-[0.2em] font-medium mb-2">
                Remembering
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-bold">
                Chizoma Amole
              </h2>
              <p className="text-muted-foreground font-serif italic text-sm mt-1">
                (Nee Okereafor)
              </p>
            </div>

            {/* Dates */}
            <div className="flex items-center gap-3 py-3 px-4 bg-muted/50 rounded-lg">
              <Sun className="h-4 w-4 text-rose-400 flex-shrink-0" />
              <span className="text-sm">May 8, 1985</span>
              <Separator orientation="vertical" className="h-4" />
              <Moon className="h-4 w-4 text-rose-400 flex-shrink-0" />
              <span className="text-sm">April 28, 2026</span>
            </div>

            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                Chizoma was a beacon of love, kindness, and grace. She lived her life with an open heart, 
                touching everyone she met with her warmth and compassion. Her smile could brighten the 
                darkest of days, and her laughter was a melody that will echo in our memories forever.
              </p>
              <p>
                She was a devoted wife, mother, daughter, sister, and friend — an inspiration to all who knew her. 
                Chizoma&apos;s spirit of generosity knew no bounds — she gave freely of her time, her love, 
                and her talents to anyone in need.
              </p>
              <p>
                Though she has left this world, her legacy of love endures in the hearts of her family and friends. 
                This memorial stands as a testament to the impact she made on all our lives, and as a place 
                where we can come together to remember, to grieve, and to celebrate the beautiful person she was.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Sparkles className="h-5 w-5 text-rose-400" />
              <p className="font-serif italic text-muted-foreground">
                Forever loved, forever missed, forever in our hearts.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

// ==================== TRIBUTE FORM SECTION ====================
function TributeFormSection() {
  const [name, setName] = useState('')
  const [relationship, setRelationship] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !message.trim()) {
      toast.error('Please fill in your name and message')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/tribute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          relationship: relationship.trim(),
          message: message.trim(),
        }),
      })
      const data = await res.json()

      if (res.ok) {
        toast.success('Your tribute has been submitted for review. Thank you for sharing your memory.')
        setName('')
        setRelationship('')
        setMessage('')
      } else {
        toast.error(data.error || 'Failed to submit tribute')
      }
    } catch {
      toast.error('Failed to submit tribute. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="tribute-form" className="py-16 md:py-24 bg-muted/30">
      <div className="max-w-2xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <p className="text-rose-500 text-sm uppercase tracking-[0.2em] font-medium mb-2">
            Share Your Memory
          </p>
          <h2 className="font-serif text-3xl md:text-4xl font-bold mb-3">
            Leave a Tribute
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Share your cherished memories, kind words, or stories about Chizoma. 
            All tributes are reviewed before being published.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Card className="shadow-lg border-rose-100">
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="tribute-name">Your Name *</Label>
                    <Input
                      id="tribute-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      required
                      maxLength={100}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tribute-relationship">Your Relationship</Label>
                    <Input
                      id="tribute-relationship"
                      value={relationship}
                      onChange={(e) => setRelationship(e.target.value)}
                      placeholder="e.g. Friend, Colleague, Neighbor"
                      maxLength={100}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tribute-message">Your Tribute *</Label>
                  <Textarea
                    id="tribute-message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your memory, kind words, or thoughts about Chizoma..."
                    rows={5}
                    required
                    maxLength={2000}
                  />
                  <p className="text-xs text-muted-foreground text-right">
                    {message.length}/2000
                  </p>
                </div>

                <Button type="submit" className="w-full" disabled={loading} size="lg">
                  {loading ? (
                    'Submitting...'
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Submit Tribute
                    </>
                  )}
                </Button>

                <p className="text-xs text-muted-foreground text-center">
                  Your tribute will be reviewed before being published. Thank you for sharing.
                </p>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  )
}

// ==================== TRIBUTES SECTION ====================
function TributesSection() {
  const [tributes, setTributes] = useState<Tribute[]>([])
  const [loading, setLoading] = useState(true)

  const fetchTributes = useCallback(async () => {
    try {
      const res = await fetch('/api/tribute')
      if (res.ok) {
        const data = await res.json()
        setTributes(data.tributes)
      }
    } catch {
      // Error fetching
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTributes()
  }, [fetchTributes])

  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="max-w-5xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <p className="text-rose-500 text-sm uppercase tracking-[0.2em] font-medium mb-2">
            Shared Memories
          </p>
          <h2 className="font-serif text-3xl md:text-4xl font-bold mb-3">
            Tributes &amp; Memories
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Heartfelt words from those whose lives were touched by Chizoma.
          </p>
        </motion.div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="pt-6">
                  <div className="h-4 bg-muted rounded w-1/2 mb-4" />
                  <div className="h-3 bg-muted rounded w-full mb-2" />
                  <div className="h-3 bg-muted rounded w-5/6 mb-2" />
                  <div className="h-3 bg-muted rounded w-4/6" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : tributes.length === 0 ? (
          <div className="text-center py-12">
            <Heart className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">No tributes yet. Be the first to share a memory.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {tributes.map((tribute, index) => (
              <motion.div
                key={tribute.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <Card className="h-full hover:shadow-md transition-shadow border-rose-50">
                  <CardContent className="pt-6 flex flex-col h-full">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-semibold text-foreground">{tribute.name}</p>
                        {tribute.relationship && (
                          <p className="text-xs text-rose-500 font-medium">
                            {tribute.relationship}
                          </p>
                        )}
                      </div>
                      <Flower2 className="h-4 w-4 text-rose-300 flex-shrink-0 mt-1" />
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                      &ldquo;{tribute.message}&rdquo;
                    </p>
                    <p className="text-xs text-muted-foreground/60 mt-4">
                      {format(new Date(tribute.createdAt), 'MMMM d, yyyy')}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

// ==================== ADMIN DASHBOARD ====================
function AdminDashboard({ isLoggedIn, onLogout }: { isLoggedIn: boolean; onLogout: () => void }) {
  const [tributes, setTributes] = useState<Tribute[]>([])
  const [counts, setCounts] = useState<TributeCounts>({ pending: 0, approved: 0, rejected: 0, total: 0 })
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('pending')

  const fetchTributes = useCallback(async (status?: string) => {
    setLoading(true)
    try {
      const url = status ? `/api/admin/tributes?status=${status}` : '/api/admin/tributes'
      const res = await fetch(url)
      if (res.ok) {
        const data = await res.json()
        setTributes(data.tributes)
        setCounts(data.counts)
      } else {
        toast.error('Failed to fetch tributes')
      }
    } catch {
      toast.error('Failed to fetch tributes')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (isLoggedIn) {
      fetchTributes('PENDING')
    }
  }, [isLoggedIn, fetchTributes])

  const handleStatusChange = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/admin/tribute/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (res.ok) {
        toast.success(`Tribute ${status.toLowerCase()}`)
        // Refresh current tab
        const statusMap: Record<string, string> = {
          pending: 'PENDING',
          approved: 'APPROVED',
          rejected: 'REJECTED',
          all: '',
        }
        fetchTributes(statusMap[activeTab] || undefined)
      } else {
        toast.error('Failed to update tribute')
      }
    } catch {
      toast.error('Failed to update tribute')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this tribute?')) return
    try {
      const res = await fetch(`/api/admin/tribute/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Tribute deleted')
        const statusMap: Record<string, string> = {
          pending: 'PENDING',
          approved: 'APPROVED',
          rejected: 'REJECTED',
          all: '',
        }
        fetchTributes(statusMap[activeTab] || undefined)
      } else {
        toast.error('Failed to delete tribute')
      }
    } catch {
      toast.error('Failed to delete tribute')
    }
  }

  const handleTabChange = (tab: string) => {
    setActiveTab(tab)
    const statusMap: Record<string, string> = {
      pending: 'PENDING',
      approved: 'APPROVED',
      rejected: 'REJECTED',
      all: '',
    }
    fetchTributes(statusMap[tab] || undefined)
  }

  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <Shield className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2">Admin Access Required</h2>
        <p className="text-muted-foreground">Please log in to access the admin dashboard.</p>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="h-6 w-6 text-rose-500" />
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage tribute submissions
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onLogout}>
          <LogOut className="h-4 w-4 mr-1" />
          Logout
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card className="border-amber-200 bg-amber-50/50">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-600" />
              <span className="text-sm text-amber-700 font-medium">Pending</span>
            </div>
            <p className="text-2xl font-bold text-amber-800 mt-1">{counts.pending}</p>
          </CardContent>
        </Card>
        <Card className="border-green-200 bg-green-50/50">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span className="text-sm text-green-700 font-medium">Approved</span>
            </div>
            <p className="text-2xl font-bold text-green-800 mt-1">{counts.approved}</p>
          </CardContent>
        </Card>
        <Card className="border-red-200 bg-red-50/50">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-red-600" />
              <span className="text-sm text-red-700 font-medium">Rejected</span>
            </div>
            <p className="text-2xl font-bold text-red-800 mt-1">{counts.rejected}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground font-medium">Total</span>
            </div>
            <p className="text-2xl font-bold mt-1">{counts.total}</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="mb-6">
          <TabsTrigger value="pending" className="gap-1">
            <Clock className="h-3.5 w-3.5" />
            Pending
            {counts.pending > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 flex items-center justify-center text-xs">
                {counts.pending}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="approved" className="gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Approved
          </TabsTrigger>
          <TabsTrigger value="rejected" className="gap-1">
            <XCircle className="h-3.5 w-3.5" />
            Rejected
          </TabsTrigger>
          <TabsTrigger value="all">All</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab}>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="pt-6">
                    <div className="h-4 bg-muted rounded w-1/3 mb-3" />
                    <div className="h-3 bg-muted rounded w-full mb-2" />
                    <div className="h-3 bg-muted rounded w-4/5" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : tributes.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <MessageSquare className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground">No tributes in this category.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
              {tributes.map((tribute) => (
                <Card key={tribute.id} className="hover:shadow-sm transition-shadow">
                  <CardContent className="pt-5">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold">{tribute.name}</p>
                          {tribute.relationship && (
                            <Badge variant="outline" className="text-xs">
                              {tribute.relationship}
                            </Badge>
                          )}
                          <StatusBadge status={tribute.status} />
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed mt-2">
                          {tribute.message}
                        </p>
                        <p className="text-xs text-muted-foreground/60 mt-2">
                          Submitted {format(new Date(tribute.createdAt), 'MMM d, yyyy \'at\' h:mm a')}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        {tribute.status === 'PENDING' && (
                          <>
                            <Button
                              size="sm"
                              variant="default"
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => handleStatusChange(tribute.id, 'APPROVED')}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleStatusChange(tribute.id, 'REJECTED')}
                            >
                              <XCircle className="h-3.5 w-3.5 mr-1" />
                              Reject
                            </Button>
                          </>
                        )}
                        {tribute.status === 'REJECTED' && (
                          <Button
                            size="sm"
                            variant="default"
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => handleStatusChange(tribute.id, 'APPROVED')}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                            Approve
                          </Button>
                        )}
                        {tribute.status === 'APPROVED' && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleStatusChange(tribute.id, 'REJECTED')}
                          >
                            <XCircle className="h-3.5 w-3.5 mr-1" />
                            Reject
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(tribute.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

// ==================== STATUS BADGE ====================
function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'APPROVED':
      return (
        <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-0">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Approved
        </Badge>
      )
    case 'REJECTED':
      return (
        <Badge className="bg-red-100 text-red-800 hover:bg-red-100 border-0">
          <XCircle className="h-3 w-3 mr-1" />
          Rejected
        </Badge>
      )
    case 'PENDING':
    default:
      return (
        <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 border-0">
          <Clock className="h-3 w-3 mr-1" />
          Pending
        </Badge>
      )
  }
}
