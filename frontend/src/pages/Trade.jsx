import LivePriceTicker from '@/components/LivePriceTicker'
import PriceChart from '@/components/PriceChart'
import BuySellPanel from '@/components/BuySellPanel'

export default function Trade() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.16em] text-subtle">Trade</p>
        <h1 className="font-display text-4xl text-text mt-1">
          Buy & sell <span className="italic">gold</span>
        </h1>
        <p className="text-muted mt-2">18-karat investment gold · 0.5% flat fee · instant settlement</p>
      </div>

      <div className="grid lg:grid-cols-[1fr_440px] gap-6">
        <div className="space-y-6">
          <LivePriceTicker />
          <PriceChart />
        </div>
        <BuySellPanel />
      </div>
    </div>
  )
}
