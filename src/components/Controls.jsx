export default function Controls({
  interval,
  onIntervalChange,
  horizon,
  onHorizonChange,
  lookback,
  onLookbackChange,
  intervals,
}) {
  return (
    <div className="flex flex-wrap gap-4 items-end">
      {/* Interval selector */}
      <div>
        <label className="block text-xs text-gray-400 mb-1.5 font-medium">Interval</label>
        <div className="flex rounded-lg overflow-hidden border border-kronos-700/50">
          {intervals.map((iv) => (
            <button
              key={iv.value}
              onClick={() => onIntervalChange(iv.value)}
              className={`px-3 py-2 text-xs font-medium transition-all ${
                interval === iv.value
                  ? 'bg-kronos-600 text-white'
                  : 'bg-kronos-800/50 text-gray-400 hover:text-gray-200 hover:bg-kronos-800'
              }`}
            >
              {iv.label}
            </button>
          ))}
        </div>
      </div>

      {/* Horizon */}
      <div>
        <label className="block text-xs text-gray-400 mb-1.5 font-medium">
          Forecast Horizon
        </label>
        <input
          type="number"
          min={1}
          max={120}
          value={horizon}
          onChange={(e) => onHorizonChange(Math.max(1, Math.min(120, +e.target.value)))}
          className="w-20 bg-kronos-800/50 border border-kronos-700/50 rounded-lg px-3 py-2
                     text-gray-100 text-sm focus:outline-none focus:border-kronos-500
                     focus:ring-1 focus:ring-kronos-500/30"
        />
      </div>

      {/* Lookback */}
      <div>
        <label className="block text-xs text-gray-400 mb-1.5 font-medium">
          Lookback
        </label>
        <input
          type="number"
          min={32}
          max={512}
          step={32}
          value={lookback}
          onChange={(e) => onLookbackChange(Math.max(32, Math.min(512, +e.target.value)))}
          className="w-20 bg-kronos-800/50 border border-kronos-700/50 rounded-lg px-3 py-2
                     text-gray-100 text-sm focus:outline-none focus:border-kronos-500
                     focus:ring-1 focus:ring-kronos-500/30"
        />
      </div>
    </div>
  )
}
