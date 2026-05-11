/**
 * Live gold-price WebSocket with exponential backoff reconnect.
 */
export class PriceSocket {
  constructor(onTick) {
    this.url = (import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws') + '/gold/price/'
    this.onTick = onTick
    this.ws = null
    this.attempts = 0
    this.shouldReconnect = true
  }

  connect() {
    try {
      this.ws = new WebSocket(this.url)
    } catch (e) {
      this._scheduleReconnect()
      return
    }

    this.ws.onopen = () => { this.attempts = 0 }
    this.ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data)
        if (msg.event === 'price.tick' && msg.data) this.onTick(msg.data)
      } catch (_) {}
    }
    this.ws.onclose = () => this._scheduleReconnect()
    this.ws.onerror = () => this.ws?.close()
  }

  _scheduleReconnect() {
    if (!this.shouldReconnect) return
    this.attempts += 1
    const backoff = Math.min(30000, 1000 * Math.pow(1.6, this.attempts))
    setTimeout(() => this.connect(), backoff)
  }

  disconnect() {
    this.shouldReconnect = false
    this.ws?.close()
  }
}
