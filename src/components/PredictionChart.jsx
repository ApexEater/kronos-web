import { useEffect, useRef, useMemo } from 'react'
import { createChart, ColorType, CrosshairMode } from 'lightweight-charts'

const TYPE_COLORS = {
  price: { line: '#3b82f6', area: 'rgba(59,130,246,0.08)', upper: 'rgba(59,130,246,0.15)' },
  return: { line: '#10b981', area: 'rgba(16,185,129,0.08)', upper: 'rgba(16,185,129,0.15)' },
  volatility: { line: '#f59e0b', area: 'rgba(245,158,11,0.08)', upper: 'rgba(245,158,11,0.15)' },
}

function toUnix(ts) {
  return Math.floor(new Date(ts).getTime() / 1000)
}

export default function PredictionChart({ title, unit, data, predictionType }) {
  const containerRef = useRef(null)
  const chartRef = useRef(null)

  const colors = TYPE_COLORS[predictionType] || TYPE_COLORS.price

  // Transform data for the chart
  const { historicalSeries, predictionSeries, bandData, stats } = useMemo(() => {
    if (!data) return { historicalSeries: [], predictionSeries: [], bandData: [], stats: null }

    let histSeries = []

    if (predictionType === 'price') {
      // For price, show close prices from historical candles
      histSeries = data.historical.map((p) => ({
        time: toUnix(p.timestamp),
        value: p.close,
      }))
    } else {
      // For return/volatility, we only have predicted values
      // Show the last few historical implied values as context
      const closes = data.historical.map((p) => p.close)
      if (predictionType === 'return') {
        for (let i = 1; i < closes.length; i++) {
          histSeries.push({
            time: toUnix(data.historical[i].timestamp),
            value: (closes[i] - closes[i - 1]) / closes[i - 1],
          })
        }
      } else {
        // Rolling volatility from historical data
        const window = 20
        for (let i = window; i < closes.length; i++) {
          const slice = closes.slice(i - window, i)
          const returns = []
          for (let j = 1; j < slice.length; j++) {
            returns.push(Math.log(slice[j] / slice[j - 1]))
          }
          const mean = returns.reduce((a, b) => a + b, 0) / returns.length
          const variance = returns.reduce((a, b) => a + (b - mean) ** 2, 0) / returns.length
          histSeries.push({
            time: toUnix(data.historical[i].timestamp),
            value: Math.sqrt(variance),
          })
        }
      }
    }

    // Build prediction line (connects to last historical point)
    const predSeries = []
    if (histSeries.length > 0) {
      predSeries.push(histSeries[histSeries.length - 1]) // bridge point
    }
    data.predictions.forEach((p) => {
      predSeries.push({ time: toUnix(p.timestamp), value: p.value })
    })

    // Confidence band
    const band = data.predictions.map((p) => ({
      time: toUnix(p.timestamp),
      upper: p.upper_bound,
      lower: p.lower_bound,
    }))

    // Compute stats
    const lastHist = histSeries.length > 0 ? histSeries[histSeries.length - 1].value : 0
    const lastPred = data.predictions[data.predictions.length - 1]?.value || 0
    const change = predictionType === 'price' ? ((lastPred - lastHist) / lastHist) * 100 : 0

    return {
      historicalSeries: histSeries,
      predictionSeries: predSeries,
      bandData: band,
      stats: { lastHist, lastPred, change, horizon: data.predictions.length },
    }
  }, [data, predictionType])

  useEffect(() => {
    if (!containerRef.current || historicalSeries.length === 0) return

    // Clear previous chart
    if (chartRef.current) {
      chartRef.current.remove()
      chartRef.current = null
    }

    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#94a3b8',
        fontFamily: "'Inter', system-ui, sans-serif",
      },
      grid: {
        vertLines: { color: 'rgba(51, 65, 85, 0.3)' },
        horzLines: { color: 'rgba(51, 65, 85, 0.3)' },
      },
      crosshair: { mode: CrosshairMode.Magnet },
      rightPriceScale: {
        borderColor: 'rgba(51, 65, 85, 0.5)',
      },
      timeScale: {
        borderColor: 'rgba(51, 65, 85, 0.5)',
        timeVisible: true,
      },
      width: containerRef.current.clientWidth,
      height: 320,
    })

    // Historical line
    const histLine = chart.addLineSeries({
      color: '#94a3b8',
      lineWidth: 1.5,
      crosshairMarkerVisible: true,
    })
    histLine.setData(historicalSeries)

    // Confidence band — upper boundary
    const upperBand = chart.addLineSeries({
      color: colors.upper,
      lineWidth: 1,
      lineStyle: 2,
      crosshairMarkerVisible: false,
    })
    upperBand.setData(bandData.map((d) => ({ time: d.time, value: d.upper })))

    // Confidence band — lower boundary
    const lowerBand = chart.addLineSeries({
      color: colors.upper,
      lineWidth: 1,
      lineStyle: 2,
      crosshairMarkerVisible: false,
    })
    lowerBand.setData(bandData.map((d) => ({ time: d.time, value: d.lower })))

    // Prediction line
    const predLine = chart.addLineSeries({
      color: colors.line,
      lineWidth: 2.5,
      crosshairMarkerVisible: true,
    })
    predLine.setData(predictionSeries)

    chart.timeScale().fitContent()

    chartRef.current = chart

    // Handle resize
    const ro = new ResizeObserver(() => {
      if (containerRef.current && chartRef.current) {
        chartRef.current.applyOptions({ width: containerRef.current.clientWidth })
      }
    })
    ro.observe(containerRef.current)

    return () => {
      ro.disconnect()
      if (chartRef.current) {
        chartRef.current.remove()
        chartRef.current = null
      }
    }
  }, [historicalSeries, predictionSeries, bandData, colors])

  const formatValue = (v) => {
    if (predictionType === 'price') return `$${v.toFixed(2)}`
    if (predictionType === 'return') return `${(v * 100).toFixed(3)}%`
    return v.toFixed(5)
  }

  return (
    <div className="bg-kronos-900 rounded-xl border border-kronos-800/50 overflow-hidden">
      {/* Chart header */}
      <div className="px-5 py-4 flex items-center justify-between border-b border-kronos-800/30">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.line }} />
          <h3 className="font-semibold text-gray-200">{title}</h3>
        </div>
        {stats && (
          <div className="flex items-center gap-4 text-sm">
            {predictionType === 'price' && (
              <>
                <span className="text-gray-400">
                  Current: <span className="text-gray-200">{formatValue(stats.lastHist)}</span>
                </span>
                <span className="text-gray-400">
                  Predicted: <span className="text-gray-200">{formatValue(stats.lastPred)}</span>
                </span>
                <span className={stats.change >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                  {stats.change >= 0 ? '+' : ''}{stats.change.toFixed(2)}%
                </span>
              </>
            )}
            <span className="text-gray-500">{stats.horizon} steps ahead</span>
          </div>
        )}
      </div>

      {/* Chart area */}
      <div className="px-3 py-2">
        <div ref={containerRef} />
      </div>

      {/* Legend */}
      <div className="px-5 py-3 border-t border-kronos-800/30 flex items-center gap-6 text-xs text-gray-500">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-0.5 bg-gray-400 rounded" />
          <span>Historical</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-0.5 rounded" style={{ backgroundColor: colors.line }} />
          <span>Prediction (mean)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-0.5 rounded border border-dashed" style={{ borderColor: colors.upper }} />
          <span>80% confidence band</span>
        </div>
      </div>
    </div>
  )
}
