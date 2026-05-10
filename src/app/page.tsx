'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Heart,
  MessageSquare,
  Shield,
  LogIn,
  LogOut,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Send,
  Clock,
  CheckCircle2,
  XCircle,
  Trash2,
  Menu,
  X,
  ArrowUp,
  ArrowLeft,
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
  const [currentView, setCurrentView] = useState<'memorial' | 'admin' | 'tribute-form'>('memorial')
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
              Chizorma Amole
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
          {currentView === 'memorial' && (
            <motion.div
              key="memorial"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <MemorialView onShareTribute={() => setCurrentView('tribute-form')} />
            </motion.div>
          )}
          {currentView === 'tribute-form' && (
            <motion.div
              key="tribute-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <TributeFormPage onBack={() => setCurrentView('memorial')} />
            </motion.div>
          )}
          {currentView === 'admin' && (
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
            In Loving Memory of Chizorma Amole (Nee Okereafor) &middot; May 8, 1985 – April 28, 2026 &middot; Forever in Our Hearts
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
function MemorialView({ onShareTribute }: { onShareTribute: () => void }) {
  return (
    <div>
      <HeroSection onShareTribute={onShareTribute} />
      <AboutSection />
      <GallerySection />
      <TributesSection />
      <FamilyTributeSection />
    </div>
  )
}

// ==================== HERO SECTION ====================
function HeroSection({ onShareTribute }: { onShareTribute: () => void }) {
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
                alt="Chizorma Amole"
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
            Gone to be with God
          </p>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="font-serif text-5xl md:text-7xl font-bold text-white mb-2 tracking-tight"
        >
          Chizorma Amole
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
          className="mt-8"
        >
          <Button
            size="lg"
            className="bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/30 px-8 py-6 text-base font-semibold rounded-full"
            onClick={onShareTribute}
          >
            <MessageSquare className="h-5 w-5 mr-2" />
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
                alt="Chizorma Amole smiling"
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
                Biography
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-bold">
                Chizorma Amole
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
                With profound sadness, we announce the passing away of our beloved sister, Chizorma Amole, 
                who left us on the 28th of April, 2026, at the age of 40.
              </p>
              <p>
                Chizorma originated from Ngor-Okpala in Imo state, Nigeria, she was born on the 8th of May, 1985, 
                in the city of Lagos, Nigeria, as the first daughter to Mr. and Mrs. Aloysius Okereafor.
              </p>
              <p>
                From the beginning, Chizorma was a radiant light in our lives, constantly bringing joy and smiles 
                to everyone around her. Her warm and vibrant personality touched the hearts of many, leaving a 
                lasting impact wherever she went.
              </p>
              <p>
                Chizorma&apos;s educational journey began in Nigeria, where she attended Loral nursery and primary school 
                before proceeding to attend Command secondary school from 2002 to 2008. After her secondary education, 
                she earned a Bsc from Nnamdi Azikiwe University. She worked at Jumia, a multi International company 
                where she served as a Marketing and Sales manager. In 2014, she relocated to the United Kingdom where 
                she pursued and earned a Master&apos;s degree (MSc) in her chosen field. Chizorma then moved to the 
                United State of America in search of a greener pasture.
              </p>
              <p>
                Chizorma&apos;s greatest pride and joy was her family, and she cherished every moment spent with her 
                devoted husband Mr Sunday Amole. She was an intentional mother to two wonderful boys Jayden Ayomide 
                Amole and Joel Olalekan Amole, A devoted sister, a daughter and a friend who brought light and 
                laughter into our lives.
              </p>
              <p>
                Chizorma would always make you laugh even in your worst days. Her laughter was infectious, and her 
                kindness knew no bounds, leaving a lasting impression on all who had the privilege of knowing her. 
                She loved watching basketball and always in high spirits. She would always like to chat about 
                basketball game scores to everyone who desires.
              </p>
              <p>
                Though she is no longer with us, her memory remains forever in our hearts. As we gather to honor 
                Chizorma&apos;s life and legacy, let us celebrate the profound impact she made in our lives and the 
                countless memories that will forever be engraved in our hearts.
              </p>
              <p className="font-serif italic text-foreground/80">
                Chizorma, you will forever be missed, and we will forever cherish the memories we shared with you.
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

// ==================== TRIBUTE FORM PAGE ====================
function TributeFormPage({ onBack }: { onBack: () => void }) {
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !message.trim()) {
      toast.error('Please fill in your name and tribute')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/tribute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          message: message.trim(),
        }),
      })
      const data = await res.json()

      if (res.ok) {
        setSubmitted(true)
        toast.success('Your tribute has been submitted for review. Thank you for sharing your memory.')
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
    <section className="relative min-h-[calc(100vh-120px)] flex items-center justify-center overflow-hidden">
      {/* Faint background image */}
      <div className="absolute inset-0">
        <img
          src="/chizoma-bg-tribute.jpeg"
          alt="Chizorma Amole"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/30" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-xl mx-auto px-4 py-12">
        {/* Back button */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="mb-6 text-white hover:text-white hover:bg-white/20"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Memorial
          </Button>
        </motion.div>

        {submitted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="shadow-xl border-white/20 bg-black/50 backdrop-blur-md">
              <CardContent className="pt-8 pb-8 text-center space-y-4">
                <div className="w-16 h-16 bg-rose-500/20 rounded-full flex items-center justify-center mx-auto">
                  <Flower2 className="h-8 w-8 text-rose-300" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-white">Thank You</h3>
                <p className="text-white/80 max-w-sm mx-auto">
                  Your tribute has been submitted for review. It will appear on the memorial page once approved. 
                  Thank you for sharing your memory of Chizorma.
                </p>
                <Button onClick={onBack} variant="outline" className="mt-4 text-white border-white/30 hover:bg-white/10">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Return to Memorial
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="text-center mb-8">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <p className="text-rose-300 text-sm uppercase tracking-[0.2em] font-medium mb-2">
                  Share Your Memory
                </p>
              </motion.div>
              <motion.h2
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="font-serif text-3xl md:text-4xl font-bold mb-3 text-white"
              >
                Leave a Tribute
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-white/80 max-w-md mx-auto"
              >
                Share your cherished memories, kind words, or stories about Chizorma. 
                All tributes are reviewed before being published.
              </motion.p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="shadow-xl border-white/20 bg-black/50 backdrop-blur-md">
                <CardContent className="pt-6">
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                      <Label htmlFor="tribute-name" className="text-white">Your Name *</Label>
                      <Input
                        id="tribute-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your name"
                        required
                        maxLength={100}
                        className="bg-white/90 text-foreground"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="tribute-message" className="text-white">Your Tribute *</Label>
                      <Textarea
                        id="tribute-message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share your memory, kind words, or thoughts about Chizorma..."
                        rows={6}
                        required
                        maxLength={2000}
                        className="bg-white/90 text-foreground"
                      />
                      <p className="text-xs text-white/60 text-right">
                        {message.length}/2000
                      </p>
                    </div>

                    <Button type="submit" className="w-full bg-rose-500 hover:bg-rose-600 text-white" disabled={loading} size="lg">
                      {loading ? (
                        'Submitting...'
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Submit Tribute
                        </>
                      )}
                    </Button>

                    <p className="text-xs text-white/60 text-center">
                      Your tribute will be reviewed before being published. Thank you for sharing.
                    </p>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </div>
    </section>
  )
}

// ==================== GALLERY SECTION ====================
const galleryImages = [
  { src: '/gallery-1.jpeg', alt: 'Chizorma Amole' },
  { src: '/gallery-2.jpeg', alt: 'Chizorma Amole' },
  { src: '/gallery-3.jpeg', alt: 'Chizorma Amole' },
  { src: '/gallery-4.jpeg', alt: 'Chizorma Amole' },
  { src: '/chizorma-portrait-formal.jpeg', alt: 'Chizorma Amole' },
  { src: '/chizoma-portrait-smile.jpeg', alt: 'Chizorma Amole smiling' },
  { src: '/chizorma-family.jpeg', alt: 'Chizorma Amole with family' },
]

function GallerySection() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState(0)
  const touchStartX = useRef(0)
  const touchEndX = useRef(0)

  const goToPrev = () => {
    setDirection(-1)
    setCurrentIndex((prev) => (prev === 0 ? galleryImages.length - 1 : prev - 1))
  }

  const goToNext = () => {
    setDirection(1)
    setCurrentIndex((prev) => (prev === galleryImages.length - 1 ? 0 : prev + 1))
  }

  // Auto-slide every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setDirection(1)
      setCurrentIndex((prev) => (prev === galleryImages.length - 1 ? 0 : prev + 1))
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 600 : -600,
      opacity: 0,
      scale: 0.95,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? -600 : 600,
      opacity: 0,
      scale: 0.95,
    }),
  }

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
            Cherished Moments
          </p>
          <h2 className="font-serif text-3xl md:text-4xl font-bold mb-3">
            Photo Gallery
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            A collection of beautiful memories captured through the years.
          </p>
        </motion.div>

        <div className="relative">
          {/* Slider Container */}
          <div
            className="overflow-hidden relative rounded-2xl max-w-3xl mx-auto aspect-[4/3]"
            onTouchStart={(e) => { touchStartX.current = e.touches[0].clientX }}
            onTouchMove={(e) => { touchEndX.current = e.touches[0].clientX }}
            onTouchEnd={() => {
              const diff = touchStartX.current - touchEndX.current
              if (Math.abs(diff) > 50) {
                if (diff > 0) goToNext()
                else goToPrev()
              }
            }}
          >
            <AnimatePresence initial={false} custom={direction} mode="wait">
              <motion.div
                key={currentIndex}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.5, ease: 'easeInOut' }}
                className="absolute inset-0"
              >
                <img
                  src={galleryImages[currentIndex].src}
                  alt={galleryImages[currentIndex].alt}
                  className="w-full h-full object-cover rounded-2xl shadow-xl"
                />
              </motion.div>
            </AnimatePresence>

            {/* Subtle gradient overlay at bottom for text readability */}
            <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black/30 to-transparent rounded-b-2xl pointer-events-none" />
          </div>

          {/* Navigation Arrows */}
          <Button
            variant="outline"
            size="icon"
            onClick={goToPrev}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 md:-translate-x-8 rounded-full bg-white/90 shadow-lg border-rose-100 hover:bg-rose-50 z-10 h-11 w-11"
          >
            <ChevronLeft className="h-5 w-5 text-rose-500" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={goToNext}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 md:translate-x-8 rounded-full bg-white/90 shadow-lg border-rose-100 hover:bg-rose-50 z-10 h-11 w-11"
          >
            <ChevronRight className="h-5 w-5 text-rose-500" />
          </Button>

          {/* Dots Indicator */}
          <div className="flex items-center justify-center gap-2 mt-6">
            {galleryImages.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setDirection(index > currentIndex ? 1 : -1)
                  setCurrentIndex(index)
                }}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  index === currentIndex
                    ? 'bg-rose-500 w-6'
                    : 'bg-rose-200 hover:bg-rose-300 w-2.5'
                }`}
                aria-label={`Go to photo ${index + 1}`}
              />
            ))}
          </div>

          {/* Counter */}
          <p className="text-center text-xs text-muted-foreground/60 mt-3">
            {currentIndex + 1} of {galleryImages.length}
          </p>
        </div>
      </div>
    </section>
  )
}

// ==================== TRIBUTES SECTION ====================
function TributesSection() {
  const [tributes, setTributes] = useState<Tribute[]>([])
  const [loading, setLoading] = useState(true)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState(0)
  const touchStartX = useRef(0)
  const touchEndX = useRef(0)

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

  // Auto-slide every 5 seconds
  useEffect(() => {
    if (tributes.length <= 1) return
    const interval = setInterval(() => {
      setDirection(1)
      setCurrentIndex((prev) => (prev === tributes.length - 1 ? 0 : prev + 1))
    }, 5000)
    return () => clearInterval(interval)
  }, [tributes.length])

  const goToPrev = () => {
    setDirection(-1)
    setCurrentIndex((prev) => (prev === 0 ? tributes.length - 1 : prev - 1))
  }

  const goToNext = () => {
    setDirection(1)
    setCurrentIndex((prev) => (prev === tributes.length - 1 ? 0 : prev + 1))
  }

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 300 : -300,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? -300 : 300,
      opacity: 0,
    }),
  }

  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="max-w-4xl mx-auto px-4">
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
            Heartfelt words from those whose lives were touched by Chizorma.
          </p>
        </motion.div>

        {loading ? (
          <div className="max-w-lg mx-auto">
            <Card className="animate-pulse">
              <CardContent className="pt-8 pb-8">
                <div className="h-4 bg-muted rounded w-1/3 mb-4 mx-auto" />
                <div className="h-3 bg-muted rounded w-full mb-2" />
                <div className="h-3 bg-muted rounded w-5/6 mb-2" />
                <div className="h-3 bg-muted rounded w-4/6" />
              </CardContent>
            </Card>
          </div>
        ) : tributes.length === 0 ? (
          <div className="text-center py-12">
            <Heart className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">No tributes yet. Be the first to share a memory.</p>
          </div>
        ) : (
          <div className="relative">
            {/* Slider Container */}
            <div
              className="overflow-hidden relative max-w-xl mx-auto"
              onTouchStart={(e) => { touchStartX.current = e.touches[0].clientX }}
              onTouchMove={(e) => { touchEndX.current = e.touches[0].clientX }}
              onTouchEnd={() => {
                const diff = touchStartX.current - touchEndX.current
                if (Math.abs(diff) > 50) {
                  if (diff > 0) goToNext()
                  else goToPrev()
                }
              }}
            >
              <AnimatePresence initial={false} custom={direction} mode="wait">
                <motion.div
                  key={currentIndex}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.35, ease: 'easeInOut' }}
                  className="w-full"
                >
                  <Card className="border-rose-100 shadow-md bg-white/80 backdrop-blur-sm">
                    <CardContent className="pt-8 pb-8 px-8 text-center">
                      <Flower2 className="h-8 w-8 text-rose-300 mx-auto mb-5" />
                      <p className="text-base text-muted-foreground leading-relaxed mb-6 italic font-serif">
                        &ldquo;{tributes[currentIndex].message}&rdquo;
                      </p>
                      <Separator className="max-w-[60px] mx-auto bg-rose-200 mb-4" />
                      <p className="font-semibold text-foreground text-lg">
                        {tributes[currentIndex].name}
                      </p>
                      <p className="text-xs text-muted-foreground/60 mt-1">
                        {format(new Date(tributes[currentIndex].createdAt), 'MMMM d, yyyy')}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Navigation Arrows */}
            <Button
              variant="outline"
              size="icon"
              onClick={goToPrev}
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 md:-translate-x-6 rounded-full bg-white/90 shadow-lg border-rose-100 hover:bg-rose-50 z-10 h-10 w-10"
            >
              <ChevronLeft className="h-5 w-5 text-rose-500" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={goToNext}
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 md:translate-x-6 rounded-full bg-white/90 shadow-lg border-rose-100 hover:bg-rose-50 z-10 h-10 w-10"
            >
              <ChevronRight className="h-5 w-5 text-rose-500" />
            </Button>

            {/* Dots Indicator */}
            {tributes.length > 1 && (
              <div className="flex items-center justify-center gap-2 mt-6">
                {tributes.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setDirection(index > currentIndex ? 1 : -1)
                      setCurrentIndex(index)
                    }}
                    className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                      index === currentIndex
                        ? 'bg-rose-500 w-6'
                        : 'bg-rose-200 hover:bg-rose-300'
                    }`}
                    aria-label={`Go to tribute ${index + 1}`}
                  />
                ))}
              </div>
            )}

            {/* Counter */}
            <p className="text-center text-xs text-muted-foreground/60 mt-3">
              {currentIndex + 1} of {tributes.length}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

// ==================== FAMILY TRIBUTE SECTION ====================
function FamilyTributeSection() {
  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="max-w-5xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <p className="text-rose-500 text-sm uppercase tracking-[0.2em] font-medium mb-2">
            From the Family
          </p>
          <h2 className="font-serif text-3xl md:text-4xl font-bold mb-3">
            Tribute from the Family
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-5 gap-8 items-center">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="md:col-span-2 flex justify-center"
          >
            <div className="relative">
              <div className="w-64 h-80 md:w-72 md:h-96 rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src="/chizorma-family.jpeg"
                  alt="Chizorma Amole"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
              </div>
              {/* Decorative frame */}
              <div className="absolute -top-3 -left-3 w-14 h-14 border-t-2 border-l-2 border-rose-300/50 rounded-tl-2xl" />
              <div className="absolute -bottom-3 -right-3 w-14 h-14 border-b-2 border-r-2 border-rose-300/50 rounded-br-2xl" />
              {/* Floating flower */}
              <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-white rounded-full p-2 shadow-lg">
                <Flower2 className="h-5 w-5 text-rose-400" />
              </div>
            </div>
          </motion.div>

          {/* Text */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="md:col-span-3"
          >
            <Card className="border-rose-100/50 shadow-lg bg-white/70 backdrop-blur-sm">
              <CardContent className="pt-8 pb-8 px-6 md:px-8 space-y-5">
                <p className="text-muted-foreground leading-relaxed">
                  In loving memory of our beloved sister, today we remember a beautiful soul who left us far too soon. 
                  Words cannot fully express the sorrow of saying our final farewell to you. She fought with belief, 
                  courage, and strength to live, but God chose to give her wings.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Though her journey ended too early, the memories she created, the love she gave, and the peace she 
                  brought will remain forever in our hearts.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  My sister, Chizorma, was the bedrock of our family. She was the firstborn and always brought peace 
                  and togetherness, teaching us the importance of kindness.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Her journey was an inspiration to everyone who knew her, and she had the remarkable ability to uplift 
                  those around her. She had a unique gift for listening, offering encouragement, and carrying other 
                  people&apos;s burdens as though they were her own.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Chizorma will be greatly missed by her family, her husband, her children, and all who had the 
                  privilege to know her. We are grateful for the time we shared and the bond that death can never 
                  separate. Even while she is gone, we will not forget her voice in our head and she will always be 
                  our guiding light.
                </p>
                <Separator className="bg-rose-200/50" />
                <p className="text-muted-foreground leading-relaxed font-serif italic">
                  She was a leader, a role model, and my source of comfort.
                </p>
                <p className="text-rose-500 font-serif font-semibold text-lg">
                  Rest in peace and May your spirit continue to live in all of us who loved you.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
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
