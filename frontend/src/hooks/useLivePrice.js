import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import { PriceSocket } from '@/services/websocket'
import { goldAPI } from '@/services/api'

/**
 * Live gold price.
 * 1) Fetches the latest tick via REST immediately so UI has data on first render.
 * 2) Polls REST every 10 s as a fallback when WebSocket is silent.
 * 3) Overrides with WebSocket pushes when they arrive (real-time).
 */
export function useLivePrice() {
  const [tick, setTick] = useState(null)
  const prevRef = useRef(null)
  const [direction, setDirection] = useState('flat')

  // Initial + polled REST fallback (in case WS is down or Celery is slow)
  const { data: restData } = useQuery({
    queryKey: ['gold-latest'],
    queryFn: () => goldAPI.latest().then((r) => r.data),
    refetchInterval: 10_000,
  })

  // Seed state from REST when WS hasn't delivered yet
  useEffect(() => {
    if (!restData) return
    const rest = {
      id:  restData.id,
      p18: Number(restData.price_per_gram_18k),
      p24: Number(restData.price_per_gram_24k),
      ts:  restData.created_at,
    }
    setTick((cur) => {
      // Only overwrite if we don't have a newer WS tick already
      if (!cur || new Date(rest.ts) > new Date(cur.ts)) return rest
      return cur
    })
  }, [restData])

  // Live WebSocket stream
  useEffect(() => {
    const sock = new PriceSocket((data) => {
      setTick((cur) => {
        if (cur) {
          prevRef.current = cur
          setDirection(data.p18 > cur.p18 ? 'up' : data.p18 < cur.p18 ? 'down' : 'flat')
        }
        return data
      })
    })
    sock.connect()
    return () => sock.disconnect()
  }, [])

  return { tick, prevTick: prevRef.current, direction }
}
