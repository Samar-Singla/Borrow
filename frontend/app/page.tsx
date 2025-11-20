"use client"

// 1. IMPORTS (All logic and hooks are UNCHANGED)
import { motion } from "framer-motion"
import { ArrowRight, Share2, Users, Zap } from "lucide-react"
import { useRouter } from "next/navigation"
import TextLoop from "./TextLoop"
import Link from "next/link"
import React from "react"


// 2. NEW: Import the CSS Module styles
import styles from './HomePage.module.css'

// 3. NEW: Import the 3JS Background Component
// THIS PATH IS NOW CORRECTED TO MATCH YOUR FILE
import ParticleBackground from './ParticleBackground' 
import ZoomScroll from "./ZoomScroll"
import TextLoopS from "./TextLoopS"

// 4. Animation variants (REMOVED AS REQUESTED)
// ...

export default function HomePage() {
  const router = useRouter() // Logic is 100% UNCHANGED

  return (
    // 5. UPDATED: Main background using CSS Module
    <main className={styles.pageWrapper}>
      
      {/* 6. UPDATED: Navigation with CSS Module classes */}
      <header className={styles.header}>
        <nav className={styles.nav}>
<div className={styles.logoContainer}>
  <div className={styles.logoBox}>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" fill="#ffffff" />
      <path d="M2 7L12 12L22 7" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M12 12V22" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M22 17L12 12" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M2 17L12 12" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  </div>
  <span className={styles.logoText}>BORROW</span>
</div>
          
          {/* Navigation Links (Logic UNCHANGED) */}
          <div className={styles.navLinks}>
             <Link href="/explore" className={styles.navLink}>
                Explore
             </Link>
             <Link href="/my-items" className={styles.navLink}>
                My Items
             </Link>
             <Link href="/requests" className={styles.navLink}>
                Requests
             </Link>
          </div>

          {/* 7. UPDATED: Replaced shadcn <Button> with standard <button> */}
          <div className={styles.navActions}>
            <button 
              className={`${styles.button} ${styles.buttonGhost}`} 
              onClick={() => router.push("/login")}
            >
              Sign In
            </button>
            
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <button
                className={`${styles.button} ${styles.buttonPrimary}`}
                onClick={() => router.push("/login")}
              >
                Get Started
              </button>
            </motion.div>
          </div>
        </nav>
      </header>
      <TextLoop/>
      {/* Hero Section */}
      <section className={`${styles.heroSection} ${styles.maxWidthContainer}`}>
        
        {/* 8. 3JS Particle Background (This will now render 'null' cleanly) */}
        <div className={styles.particleCanvas}>
          <ParticleBackground />
        </div>

        {/* Hero Content (Framer Motion UNCHANGED) */}
        <motion.div 
          className={styles.heroContent}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className={styles.heroText}>
            <div className={styles.heroChip}>
              <span>
                Share More, Own Less
              </span>
            </div>
            <h1 className={styles.heroTitle}>
              Borrow anything
              <br />
              <span className={styles.highlight}>instantly</span>
            </h1>
            <p className={styles.heroSubtitle}>
              Connect with your community. Get what you need. When you need it. No ownership. All freedom.
            </p>
          </div>

          {/* CTA Buttons (Framer Motion UNCHANGED, <Button> replaced) */}
          <div className={styles.heroActions}>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <button
                className={`${styles.button} ${styles.buttonPrimary} ${styles.buttonLarge}`}
                onClick={() => router.push("/login")}
              >
                Start Borrowing <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <button
                className={`${styles.button} ${styles.buttonOutline} ${styles.buttonLarge}`}
                onClick={() => router.push("/login")}
              >
                List Your Items
              </button>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Divider */}
      <div className={`${styles.dividerContainer} ${styles.maxWidthContainer}`}>
        <div className={styles.divider} />
      </div>

      {/* Stats Section */}
 {/* Stats Section - Infinite Loop Scroll */}
<section className={`${styles.section} ${styles.statsLoopSection}`}>
  <div className={styles.statsLoopWrapper}>
    <div className={styles.statsLoopTrack}>
      {[
        { number: "280K+", label: "Active Sharers" },
        { number: "47K", label: "Items Available" },
        { number: "2.4M", label: "Hours Saved" },
        { number: "99%", label: "Trust Score" },
        // duplicate them to make seamless looping
        { number: "280K+", label: "Active Sharers" },
        { number: "47K", label: "Items Available" },
        { number: "2.4M", label: "Hours Saved" },
        { number: "99%", label: "Trust Score" },
      ].map((stat, idx) => (
        <div key={idx} className={`${styles.card} ${styles.statCard} ${styles.statsLoopItem}`}>
          <div className={styles.statNumber}>{stat.number}</div>
          <p className={styles.statLabel}>{stat.label}</p>
        </div>
      ))}
    </div>
  </div>
</section>

      {/* How It Works */}
      <section className={`${styles.section} ${styles.maxWidthContainer}`}>
        <div>
          <motion.div 
            className={styles.sectionTitleContainer}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className={styles.sectionTitle}>How it works</h2>
            <div className={styles.sectionDivider} />
          </motion.div>

          <motion.div 
            className={styles.featuresGrid}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            transition={{ staggerChildren: 0.1 }} // Stagger effect
          >
            {[
              { step: "01", title: "Browse", icon: <Share2 className="w-6 h-6" />, desc: "Explore items from your community" },
              { step: "02", title: "Request", icon: <Zap className="w-6 h-6" />, desc: "Send a request instantly" },
              { step: "03", "title": "Enjoy", icon: <Users className="w-6 h-6" />, desc: "Use and build community" },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                // Individual item animation (variants prop removed)
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }} // Stagger handled by parent
                viewport={{ once: true }}
                className={`${styles.card} ${styles.featureCard}`}
              >
                <div className={styles.featureIconContainer}>
                  {item.icon}
                </div>
                <p className={styles.featureStepNumber}>
                  {item.step}
                </p>
                <h3 className={styles.featureTitle}>{item.title}</h3>
                <p className={styles.featureDescription}>{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
     <TextLoopS/>
      {/* Why Borrow */}
      <section className={`${styles.section} ${styles.maxWidthContainer}`}>
        <div>
          <motion.h2 
            className={styles.sectionTitle}
            style={{ marginBottom: '4rem' }} // Replaces space-y-16
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.5 }}
          >
            Why borrow?
          </motion.h2>

          <motion.div 
            className={styles.featuresGrid}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            transition={{ staggerChildren: 0.1 }} // Stagger effect
          >
            {[
              { title: "Save Money", desc: "Get what you need without buying" },
              { title: "Save Space", desc: "Reduce clutter. Live minimal." },
              { title: "Save Planet", desc: "Reduce consumption sustainably." },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                // Individual item animation (variants prop removed)
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }} // Stagger handled by parent
                viewport={{ once: true }}
                className={`${styles.card} ${styles.featureCard}`}
              >
                <div className={styles.featureIconContainer}>
                  {/* Using index + 1 for the number */ }
                  <span style={{ fontWeight: 700 }}>{idx + 1}</span>
                </div>
                <h3 className={styles.featureTitle}>{feature.title}</h3>
                <p className={styles.featureDescription}>{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Final CTA */}
      <section className={`${styles.section} ${styles.maxWidthContainer}`}>
        <motion.div 
          className={styles.ctaBox}
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5 }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h2 className={styles.ctaTitle}>
              Ready to share?
            </h2>
            <p className={styles.ctaDescription}>
              Join a community reshaping how we live. Less stuff. More connections. More freedom.
            </p>
            <div className={styles.ctaButtonContainer}>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                style={{ width: 'fit-content' }}
              >
                <button
                  className={`${styles.button} ${styles.buttonPrimary} ${styles.buttonLarge}`}
                  onClick={() => router.push("/login")}
                >
                  Start Now <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          
          {/* Brand Column */}
          <div className={styles.footerBrand}>
            <div className={styles.logoContainer}>
              <div className={styles.logoBox} style={{ width: '2rem', height: '2rem' }}>
                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" fill="white" fillOpacity="0.9"/>
                  <path d="M2 7L12 12L22 7" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M12 12V22" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M22 17L12 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M2 17L12 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <span className={styles.logoText} style={{ fontSize: '1.25rem' }}>BORROW</span>
            </div>
            <p className={styles.footerBrandDesc}>
              The world's most trusted community sharing platform. 
              Borrow what you need, lend what you don't.
            </p>
          </div>

          {/* Product Column */}
          <div className={styles.footerColumn}>
            <h4 className={styles.footerColTitle}>Product</h4>
            <div className={styles.footerLinks}>
              <Link href="/explore" className={styles.footerLink}>Explore</Link>
              <Link href="/how-it-works" className={styles.footerLink}>How it Works</Link>
              <Link href="/pricing" className={styles.footerLink}>Pricing</Link>
              <Link href="/trust" className={styles.footerLink}>Trust & Safety</Link>
            </div>
          </div>

          {/* Company Column */}
          <div className={styles.footerColumn}>
            <h4 className={styles.footerColTitle}>Company</h4>
            <div className={styles.footerLinks}>
              <Link href="/about" className={styles.footerLink}>About Us</Link>
              <Link href="/careers" className={styles.footerLink}>Careers</Link>
              <Link href="/blog" className={styles.footerLink}>Blog</Link>
              <Link href="/contact" className={styles.footerLink}>Contact</Link>
            </div>
          </div>

          {/* Newsletter Column */}
          <div className={styles.footerColumn}>
            <h4 className={styles.footerColTitle}>Stay Updated</h4>
            <div className={styles.footerLinks}>
              <p style={{ fontSize: '0.9rem', color: 'var(--muted-foreground)', lineHeight: 1.5 }}>
                Join 28,000+ sharers getting weekly updates.
              </p>
              <div className={styles.newsletterForm}>
                <input 
                  type="email" 
                  placeholder="Enter email" 
                  className={styles.footerInput}
                />
                <button className={styles.footerButton}>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Footer Bottom */}
        <div className={styles.footerBottom}>
          <p className={styles.footerCopyright}>© 2025 Borrow Inc. All rights reserved.</p>
          <div className={styles.footerSocials}>
             <a href="#" className={styles.socialIcon} aria-label="Twitter">
               <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-12.7 12.5 4.1 1.2 8.3-2.3 8.3-2.3s-5.1-1.5-5.8-6.3c1.8 1.1 3.6.7 3.6.7-4.3-1.2-4.9-7.9-4.9-7.9s1.5 1 3.5 1.1c-2.9-2.5-1.2-8.2-1.2-8.2z"/></svg>
             </a>
             <a href="#" className={styles.socialIcon} aria-label="Instagram">
               <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
             </a>
             <a href="#" className={styles.socialIcon} aria-label="LinkedIn">
               <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
             </a>
          </div>
        </div>
      </footer>
    </main>
  )
}