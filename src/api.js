/**
 * API client for the Kronos backend.
 *
 * In development, Vite proxies /api to localhost:8000.
 * In production, set VITE_API_URL to your backend's URL.
 */

const BASE_URL = import.meta.env.VITE_API_URL || ''

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || 'Request failed')
  }
  return res.json()
}

export async function searchTickers(query) {
  return request(`/api/market/search?q=${encodeURIComponent(query)}`)
}

export async function fetchKline(ticker, interval = '1d', lookback = 256) {
  return request(
    `/api/market/kline?ticker=${ticker}&interval=${interval}&lookback=${lookback}`
  )
}

export async function runPrediction({
  ticker,
  interval = '1d',
  lookback = 256,
  horizon = 30,
  predictionType = 'price',
  numRollouts = 20,
}) {
  return request('/api/predict/', {
    method: 'POST',
    body: JSON.stringify({
      ticker,
      interval,
      lookback,
      horizon,
      prediction_type: predictionType,
      num_rollouts: numRollouts,
    }),
  })
}

export async function healthCheck() {
  return request('/api/health')
}
