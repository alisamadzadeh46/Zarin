import Logo from './Logo'

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="grid md:grid-cols-4 gap-10">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-4 text-sm text-muted leading-7 max-w-md">
              The simplest way to buy, hold, and sell physical gold online.
              Trade 18-karat investment-grade gold with a 0.5% flat fee, settled instantly.
            </p>
          </div>
          <div>
            <h4 className="text-text font-medium mb-3 text-sm">Product</h4>
            <ul className="space-y-2 text-sm text-muted">
              <li><a href="#" className="hover:text-text transition-colors">Buy gold</a></li>
              <li><a href="#" className="hover:text-text transition-colors">Sell gold</a></li>
              <li><a href="#" className="hover:text-text transition-colors">Physical delivery</a></li>
              <li><a href="#" className="hover:text-text transition-colors">Gift gold</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-text font-medium mb-3 text-sm">Support</h4>
            <ul className="space-y-2 text-sm text-muted">
              <li>support@zarrin.gold</li>
              <li>+1 (800) 000-0000</li>
              <li><a href="#" className="hover:text-text transition-colors">Status</a></li>
              <li><a href="#" className="hover:text-text transition-colors">Docs</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-6 border-t border-border flex flex-wrap items-center justify-between gap-4 text-xs text-subtle">
          <p>© {new Date().getFullYear()} Zarrin. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-text transition-colors">Privacy</a>
            <a href="#" className="hover:text-text transition-colors">Terms</a>
            <a href="#" className="hover:text-text transition-colors">Compliance</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
