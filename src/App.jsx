import { useState, useCallback } from 'react'
import Header from './components/Header'
import TickerSearch from './components/TickerSearch'
import Controls from './components/Controls'
import PredictionChart from './components/PredictionChart'
import StatusBar from './components/StatusBar'
import { runPrediction } from './api'

const PREDICTION_TYPES = [
  { key: 'price', label: 'Price Forecast', unit: '$' },
  { key: 'return', label: 'Return Forecast', unit: '%' },
  { key: 'volatility', label: 'Volatility Forecast', unit: 'σ' },
]

const INTERVALS = [
  { value: '1m', label: '1 Min' },
  { value: '5m', label: '5 Min' },
  { value: '15m', label: '15 Min' },
  { value: '1h', label: '1 Hour' },
  { value: '1d', label: '1 Day' },
  { value: '1wk', label: '1 Week' },
]

export default function App() {
  const [ticker, setTicker] = useState(null)
  const [interval, setInterval_] = useState('1d')
  const [horizon, setHorizon] = useState(30)
  const [lookback, setLookback] = useState(256)
  const [results, setResults] = useState({})   // { price: data, return: data, ... }
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [activePredictions, setActivePredictions] = useState(['price'])

  const handlePredict = useCallback(async () => {
    if (!ticker) return
    setLoading(true)
    setError(null)

    try {
      const newResults = {}
      for (const pType of activePredictions) {
        const data = await runPrediction({
          ticker: ticker.symbol,
          interval,
          lookback,
          horizon,
          predictionType: pType,
          numRollouts: 20,
        })
        newResults[pType] = data
      }
      setResults(newResults)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [ticker, interval, lookback, horizon, activePredictions])

  const togglePredictionType = (key) => {
    setActivePredictions((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    )
  }

  return (
    <div className="min-h-screen bg-kronos-950 flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Top controls row */}
        <div className="bg-kronos-900 rounded-xl border border-kronos-800/50 p-5 space-y-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <TickerSearch value={ticker} onChange={setTicker} />
            </div>
            <Controls
              interval={interval}
              onIntervalChange={setInterval_}
              horizon={horizon}
              onHorizonChange={setHorizon}
              lookback={lookback}
              onLookbackChange={setLookback}
              intervals={INTERVALS}
            />
          </div>

          {/* Prediction type toggles */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm text-gray-400">Predictions:</span>
            {PREDICTION_TYPES.map((pt) => (
              <button
                key={pt.key}
                onClick={() => togglePredictionType(pt.key)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  activePredictions.includes(pt.key)
                    ? 'bg-kronos-600 text-white shadow-lg shadow-kronos-600/20'
                    : 'bg-kronos-800/50 text-gray-400 hover:text-gray-200 hover:bg-kronos-800'
                }`}
              >
                {pt.label}
              </button>
            ))}

            <div className="flex-1" />

            <button
              onClick={handlePredict}
              disabled={!ticker || loading}
              className="px-6 py-2 bg-kronos-600 hover:bg-kronos-500 disabled:bg-kronos-800
                         disabled:text-gray-500 text-white rounded-lg font-medium transition-all
                         shadow-lg shadow-kronos-600/20 disabled:shadow-none"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Running...
                </span>
              ) : (
                'Run Prediction'
              )}
            </button>
          </div>
        </div>

        {/* Error display */}
        {error && (
          <div className="bg-red-900/30 border border-red-800/50 rounded-xl px-5 py-4 text-red-300">
            {error}
          </div>
        )}

        {/* Charts */}
        {Object.keys(results).length > 0 ? (
          <div className="space-y-6">
            {PREDICTION_TYPES.filter((pt) => results[pt.key]).map((pt) => (
              <PredictionChart
                key={pt.key}
                title={pt.label}
                unit={pt.unit}
                data={results[pt.key]}
                predictionType={pt.key}
              />
            ))}
          </div>
        ) : (
          !loading && (
            <div className="flex-1 flex items-center justify-center py-24">
              <div className="text-center space-y-3">
                <div className="text-6xl opacity-20">📈</div>
                <h2 className="text-xl text-gray-400">Select a ticker and run a prediction</h2>
                <p className="text-gray-500 text-sm max-w-md">
                  Kronos uses a K-line foundation model pre-trained on 12B+ records
                  from 45 global exchanges to forecast prices, returns, and volatility.
                </p>
              </div>
            </div>
          )
        )}

        <StatusBar results={results} ticker={ticker} />
      </main>
    </div>
  )
}
