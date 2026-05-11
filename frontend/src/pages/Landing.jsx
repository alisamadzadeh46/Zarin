import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowRight, ShieldCheck, Zap, BadgeCheck, Globe, Coins,
  TrendingUp, Lock, Clock,
} from 'lucide-react'

import LivePriceTicker from '@/components/LivePriceTicker'
import { cn } from '@/utils/format'

export default function Landing() {
  return (
    <>
      {/* ───── HERO ───────────────────────────────────────── */}
      <section className="relative overflow-hidden grid-bg">
        <div className="absolute inset-0 spotlight pointer-events-none" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 pt-16 sm:pt-24 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium bg-accent/10 text-accent border border-accent/20 mb-6">
              <BadgeCheck className="w-3.5 h-3.5" />
              <span>Now serving 100,000+ investors worldwide</span>
            </div>

            <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-[88px] leading-[0.95] tracking-tight text-text">
              Trade gold,
              <br />
              <span className="italic gold-text">simply.</span>
            </h1>

            <p className="mt-6 text-lg text-muted leading-relaxed max-w-2xl">
              Buy, hold, and sell physical 18-karat gold from your phone. Real-time pricing,
              instant settlement, vault-backed delivery. No spread games. No hidden fees.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link to="/register" className="btn-primary !py-3.5 !px-6 text-base">
                Start trading <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/login" className="btn-secondary !py-3.5 !px-6 text-base">
                Sign in
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-accent" /> Insured custody
              </span>
              <span className="inline-flex items-center gap-2">
                <Zap className="w-4 h-4 text-accent" /> Instant settlement
              </span>
              <span className="inline-flex items-center gap-2">
                <Coins className="w-4 h-4 text-accent" /> 0.5% flat fee
              </span>
            </div>
          </motion.div>

          {/* Floating live ticker */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="mt-16 sm:mt-20 grid lg:grid-cols-[1fr_440px] gap-8 items-end"
          >
            <div className="hidden lg:block" />
            <LivePriceTicker />
          </motion.div>
        </div>
      </section>

      {/* ───── STATS STRIP ────────────────────────────────── */}
      <section className="border-y border-border bg-elevated/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { value: '$2.4B+',  label: 'Volume traded' },
            { value: '100K+',   label: 'Active investors' },
            { value: '0.5%',    label: 'Flat trading fee' },
            { value: '99.99%',  label: 'Uptime SLA' },
          ].map((s, i) => (
            <motion.div key={s.label}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="text-center md:text-left"
            >
              <p className="font-display text-4xl tabular text-text">{s.value}</p>
              <p className="text-sm text-muted mt-1">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ───── FEATURES — ASYMMETRIC GRID ─────────────────── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-24">
        <div className="max-w-2xl mb-12">
          <p className="text-[11px] uppercase tracking-[0.18em] text-accent mb-3">Why Zarrin</p>
          <h2 className="font-display text-4xl sm:text-5xl text-text">
            Built for <span className="italic">serious</span> investors.
          </h2>
          <p className="mt-4 text-lg text-muted">
            Every feature is designed around three values: transparency, instant access, and trust.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Feature
            className="md:row-span-2 md:col-span-1"
            icon={ShieldCheck}
            title="Vault-backed gold"
            body="Every milligram you own is matched 1:1 by physical 18-karat gold stored in audited, fully insured vaults across three jurisdictions."
            big
          />
          <Feature
            icon={Zap}
            title="Instant settlement"
            body="Orders settle the moment they're placed. No T+2. No clearing windows."
          />
          <Feature
            icon={Globe}
            title="Open 24/7"
            body="Markets close. We don't. Buy and sell anytime, weekends and holidays included."
          />
          <Feature
            className="md:col-span-2"
            icon={TrendingUp}
            title="True real-time prices"
            body="Streaming bids straight from the LBMA and major liquidity providers, refreshed every 30 seconds with no synthetic spread added."
          />
        </div>
      </section>

      {/* ───── PULL-QUOTE ─────────────────────────────────── */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-20 text-center">
        <p className="font-display text-3xl sm:text-4xl md:text-5xl leading-tight text-text">
          “The cleanest way to own gold I’ve seen.
          <span className="italic gold-text"> Felt like email — but for bullion.</span>”
        </p>
        <p className="mt-6 text-sm text-muted">
          — Anonymous, $4M portfolio
        </p>
      </section>

      {/* ───── FINAL CTA ──────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-24">
        <div className="card p-10 sm:p-14 text-center relative overflow-hidden">
          <div className="absolute inset-0 spotlight" />
          <div className="relative">
            <h2 className="font-display text-4xl sm:text-5xl text-text">
              Open an account in <span className="italic">two minutes.</span>
            </h2>
            <p className="mt-4 text-muted max-w-xl mx-auto">
              Email, password, done. Start with as little as $10 of gold.
            </p>
            <Link to="/register" className="mt-8 btn-primary !py-3.5 !px-7 text-base inline-flex">
              Create your account <ArrowRight className="w-4 h-4" />
            </Link>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-subtle">
              <span className="inline-flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> Bank-grade security</span>
              <span className="inline-flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> 2 min onboarding</span>
              <span className="inline-flex items-center gap-1.5"><BadgeCheck className="w-3.5 h-3.5" /> No credit card</span>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function Feature({ icon: Icon, title, body, big, className }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'card p-6 sm:p-7 hover:border-accent/40 transition-colors',
        big && 'flex flex-col justify-between min-h-[280px]',
        className
      )}
    >
      <div className={cn(
        'inline-flex items-center justify-center rounded-xl bg-accent/10 text-accent',
        big ? 'w-12 h-12' : 'w-10 h-10'
      )}>
        <Icon className={big ? 'w-6 h-6' : 'w-5 h-5'} />
      </div>
      <div className={cn(big ? 'mt-auto pt-8' : 'mt-4')}>
        <h3 className={cn('font-display text-text', big ? 'text-3xl' : 'text-xl')}>{title}</h3>
        <p className={cn('text-muted leading-relaxed', big ? 'text-base mt-3' : 'text-sm mt-2')}>{body}</p>
      </div>
    </motion.div>
  )
}
