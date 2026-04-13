import { useState, useEffect, useRef } from 'react'
import { searchTickers } from '../api'

export default function TickerSearch({ value, onChange }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [open, setOpen] = useState(false)
  const [searching, setSearching] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (query.length < 1) {
      setResults([])
      return
    }
    const timeout = setTimeout(async () => {
      setSearching(true)
      try {
        const data = await searchTickers(query)
        setResults(data)
        setOpen(true)
      } catch {
        setResults([])
      } finally {
        setSearching(false)
      }
    }, 200)
    return () => clearTimeout(timeout)
  }, [query])

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const select = (ticker) => {
    onChange(ticker)
    setQuery(ticker.symbol)
    setOpen(false)
  }

  return (
    <div ref={ref} className="relative">
      <label className="block text-xs text-gray-400 mb-1.5 font-medium">Ticker</label>
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            if (!e.target.value) onChange(null)
          }}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="Search ticker or company name..."
          className="w-full bg-kronos-800/50 border border-kronos-700/50 rounded-lg px-4 py-2.5
                     text-gray-100 placeholder-gray-500 focus:outline-none focus:border-kronos-500
                     focus:ring-1 focus:ring-kronos-500/30 transition-all"
        />
        {searching && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <svg className="animate-spin h-4 w-4 text-gray-500" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
        )}
        {value && !searching && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <span className="text-xs px-2 py-0.5 rounded bg-kronos-600/20 text-kronos-500 font-medium">
              {value.exchange}
            </span>
          </div>
        )}
      </div>

      {open && results.length > 0 && (
        <div className="absolute z-50 mt-1 w-full bg-kronos-800 border border-kronos-700/50 rounded-lg shadow-xl overflow-hidden">
          {results.map((t) => (
            <button
              key={t.symbol}
              onClick={() => select(t)}
              className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-kronos-700/50 transition-colors text-left"
            >
              <span className="font-mono font-semibold text-kronos-500 w-16">{t.symbol}</span>
              <span className="text-gray-300 text-sm truncate flex-1">{t.name}</span>
              <span className="text-xs text-gray-500">{t.exchange}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
