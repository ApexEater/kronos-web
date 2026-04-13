export default function StatusBar({ results, ticker }) {
  const hasResults = Object.keys(results).length > 0
  if (!hasResults) return null

  const firstResult = results[Object.keys(results)[0]]
  const isDemo = firstResult?.metadata?.model_mode === 'demo'

  return (
    <div className="bg-kronos-900 rounded-xl border border-kronos-800/50 px-5 py-3 flex items-center justify-between text-sm">
      <div className="flex items-center gap-4 text-gray-400">
        <span>
          <span className="text-gray-500">Ticker:</span>{' '}
          <span className="text-gray-200 font-medium">{ticker?.symbol}</span>
        </span>
        <span>
          <span className="text-gray-500">Rollouts:</span>{' '}
          <span className="text-gray-300">{firstResult?.metadata?.num_rollouts}</span>
        </span>
        <span>
          <span className="text-gray-500">Lookback:</span>{' '}
          <span className="text-gray-300">{firstResult?.metadata?.lookback}</span>
        </span>
      </div>
      {isDemo && (
        <span className="px-2.5 py-1 rounded-md bg-amber-900/30 text-amber-400 text-xs font-medium">
          Demo Mode — Statistical Predictions
        </span>
      )}
    </div>
  )
}
