import { useState, useMemo } from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import './App.css'

interface DataPoint {
  year: number
  totalValue: number
  principal: number
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
}

function addCommas(value: string): string {
  if (!value) return value
  const [integer, decimal] = value.split('.')
  const formatted = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return decimal !== undefined ? `${formatted}.${decimal}` : formatted
}

function stripCommas(value: string): string {
  return value.replace(/,/g, '')
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  const gain = payload[1]?.value ?? 0
  const year = label as number
  const perYear = year > 0 ? gain / year : 0
  const perMonth = perYear / 12
  return (
    <div className="tooltip">
      <p className="tooltip-year">Year {label}</p>
      <p className="tooltip-total">
        <span className="dot dot-total" />
        Total Value: <strong>{formatCurrency(payload[0]?.value + payload[1]?.value)}</strong>
      </p>
      <p className="tooltip-gain">
        <span className="dot dot-gain" />
        Gains: <strong>{formatCurrency(gain)}</strong>
      </p>
      {year > 0 && (
        <>
          <p className="tooltip-subvalue">{formatCurrency(perYear)} / yr</p>
          <p className="tooltip-subvalue">{formatCurrency(perMonth)} / mo</p>
        </>
      )}
    </div>
  )
}

export default function App() {
  const [inputMode, setInputMode] = useState<'detailed' | 'simple'>('simple')
  const [pricePerUnit, setPricePerUnit] = useState<string>('100')
  const [holdings, setHoldings] = useState<string>('1000')
  const [totalInvestment, setTotalInvestment] = useState<string>('100000')
  const [startGrowthRate, setStartGrowthRate] = useState<string>('8')
  const [endGrowthRate, setEndGrowthRate] = useState<string>('8')
  const [years, setYears] = useState<string>('20')

  const { data, finalValue, totalGain, gainPerYear, gainPerMonth, cagr, principal, doublingYear, triplingYear, quadruplingYear, fiveXYear, sixXYear, sevenXYear, eightXYear, nineXYear, tenXYear } = useMemo(() => {
    const price = parseFloat(pricePerUnit) || 0
    const units = parseFloat(holdings) || 0
    const startRate = parseFloat(startGrowthRate) || 0
    const endRate = parseFloat(endGrowthRate) || 0
    const numYears = Math.min(Math.max(Math.round(parseFloat(years) || 0), 1), 100)
    const principal = inputMode === 'simple'
      ? (parseFloat(totalInvestment) || 0)
      : price * units

    const points: DataPoint[] = []
    let currentValue = principal
    points.push({ year: 0, totalValue: principal, principal })
    for (let y = 1; y <= numYears; y++) {
      const rate = numYears > 1
        ? startRate + (endRate - startRate) * (y - 1) / (numYears - 1)
        : startRate
      currentValue = currentValue * (1 + rate / 100)
      points.push({ year: y, totalValue: currentValue, principal })
    }

    const final = points[points.length - 1]?.totalValue ?? principal
    const gain = final - principal
    const gainPerYear = numYears > 0 ? gain / numYears : 0
    const effectiveCagr = principal > 0 && numYears > 0
      ? (Math.pow(final / principal, 1 / numYears) - 1) * 100
      : 0

    const toExact = (multiplier: number) => {
      const target = principal * multiplier
      for (let y = 1; y < points.length; y++) {
        if (points[y - 1].totalValue < target && points[y].totalValue >= target) {
          const fraction = (target - points[y - 1].totalValue) / (points[y].totalValue - points[y - 1].totalValue)
          return (y - 1) + fraction
        }
      }
      return null
    }
    const doublingYear = toExact(2)
    const triplingYear = toExact(3)
    const quadruplingYear = toExact(4)
    const fiveXYear = toExact(5)
    const sixXYear = toExact(6)
    const sevenXYear = toExact(7)
    const eightXYear = toExact(8)
    const nineXYear = toExact(9)
    const tenXYear = toExact(10)
    return {
      data: points,
      finalValue: final,
      totalGain: gain,
      gainPerYear,
      gainPerMonth: gainPerYear / 12,
      cagr: effectiveCagr,
      principal,
      doublingYear,
      triplingYear,
      quadruplingYear,
      fiveXYear,
      sixXYear,
      sevenXYear,
      eightXYear,
      nineXYear,
      tenXYear,
    }
  }, [inputMode, pricePerUnit, holdings, totalInvestment, startGrowthRate, endGrowthRate, years])

  const chartData = data.map(d => ({
    year: d.year,
    principal: d.principal,
    gain: Math.max(0, d.totalValue - d.principal),
  }))

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <h1 className="logo">
            <span className="logo-accent">simpl</span>CAGR
          </h1>
          <p className="subtitle">Compound Annual Growth Rate Calculator</p>
        </div>
      </header>

      <main className="main">
        <section className="inputs-section">
          <div className="mode-toggle">
            <button
              className={`mode-btn${inputMode === 'simple' ? ' mode-btn-active' : ''}`}
              onClick={() => setInputMode('simple')}
            >
              Total Investment
            </button>
            <button
              className={`mode-btn${inputMode === 'detailed' ? ' mode-btn-active' : ''}`}
              onClick={() => setInputMode('detailed')}
            >
              Unit Price &amp; Holdings
            </button>
          </div>

          <div className={`inputs-grid${inputMode === 'detailed' ? ' inputs-grid-5' : ''}`}>
            {inputMode === 'detailed' ? (
              <>
                <div className="input-group">
                  <label htmlFor="price">Price per Unit</label>
                  <div className="input-wrap">
                    <span className="prefix">$</span>
                    <input
                      id="price"
                      type="text"
                      inputMode="decimal"
                      value={addCommas(pricePerUnit)}
                      onChange={e => setPricePerUnit(stripCommas(e.target.value))}
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label htmlFor="holdings">Current Holdings</label>
                  <div className="input-wrap">
                    <span className="prefix">#</span>
                    <input
                      id="holdings"
                      type="text"
                      inputMode="numeric"
                      value={addCommas(holdings)}
                      onChange={e => setHoldings(stripCommas(e.target.value))}
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="input-group">
                <label htmlFor="totalInvestment">Current Total Investment</label>
                <div className="input-wrap">
                  <span className="prefix">$</span>
                  <input
                    id="totalInvestment"
                    type="text"
                    inputMode="numeric"
                    value={addCommas(totalInvestment)}
                    onChange={e => setTotalInvestment(stripCommas(e.target.value))}
                  />
                </div>
              </div>
            )}

            <div className="input-group">
              <label htmlFor="startGrowth">Starting Growth Rate</label>
              <div className="input-wrap">
                <input
                  id="startGrowth"
                  type="number"
                  min="0"
                  max="1000"
                  step="0.1"
                  value={startGrowthRate}
                  onChange={e => setStartGrowthRate(e.target.value)}
                />
                <span className="suffix">%</span>
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="endGrowth">Ending Growth Rate</label>
              <div className="input-wrap">
                <input
                  id="endGrowth"
                  type="number"
                  min="0"
                  max="1000"
                  step="0.1"
                  value={endGrowthRate}
                  onChange={e => setEndGrowthRate(e.target.value)}
                />
                <span className="suffix">%</span>
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="years">Number of Years</label>
              <div className="input-wrap">
                <input
                  id="years"
                  type="number"
                  min="1"
                  max="100"
                  step="1"
                  value={years}
                  onChange={e => setYears(e.target.value)}
                />
                <span className="suffix">yrs</span>
              </div>
            </div>
          </div>

          <div className="stats-row">
            <div className="stat-card stat-principal">
              <span className="stat-label">Starting Value</span>
              <span className="stat-value">{formatCurrency(principal)}</span>
            </div>
            <div className="stat-card stat-final">
              <span className="stat-label">Final Value</span>
              <span className="stat-value">{formatCurrency(finalValue)}</span>
            </div>
            <div className="stat-card stat-gain">
              <span className="stat-label">Total Gain</span>
              <span className="stat-value gain-value">{formatCurrency(totalGain)}</span>
              <span className="stat-subvalue">{formatCurrency(gainPerYear)} / yr</span>
              <span className="stat-subvalue">{formatCurrency(gainPerMonth)} / mo</span>
            </div>
            <div className="stat-card stat-cagr">
              <span className="stat-label">Eff. CAGR</span>
              <span className="stat-value">{cagr.toFixed(2)}%</span>
              <span className="stat-subvalue">{startGrowthRate}% → {endGrowthRate}%</span>
            </div>
          </div>
        </section>

        <section className="chart-section">
          <div className="chart-header">
            <h2>Growth Projection</h2>
            <span className="chart-subtitle">
              Over {years} year{parseInt(years) !== 1 ? 's' : ''} at {startGrowthRate === endGrowthRate ? `${startGrowthRate}%` : `${startGrowthRate}% → ${endGrowthRate}%`} annual growth
            </span>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={420}>
              <AreaChart data={chartData} margin={{ top: 28, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="principalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.15} />
                  </linearGradient>
                  <linearGradient id="gainGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#a78bfa" stopOpacity={0.3} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis
                  dataKey="year"
                  type="number"
                  domain={[0, 'dataMax']}
                  ticks={chartData.map(d => d.year)}
                  stroke="#475569"
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  tickLine={false}
                  axisLine={{ stroke: '#1e293b' }}
                  label={{ value: 'Year', position: 'insideBottomRight', offset: -10, fill: '#64748b', fontSize: 12 }}
                />
                <YAxis
                  stroke="#475569"
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => formatCurrency(Math.round(v))}
                  width={80}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="principal"
                  stackId="1"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fill="url(#principalGrad)"
                  name="Principal"
                />
                <Area
                  type="monotone"
                  dataKey="gain"
                  stackId="1"
                  stroke="#22d3ee"
                  strokeWidth={2}
                  fill="url(#gainGrad)"
                  name="Gain"
                />
                {doublingYear !== null && (
                  <ReferenceLine
                    x={doublingYear}
                    stroke="#facc15"
                    strokeWidth={1.5}
                    strokeDasharray="5 4"
                    label={{ value: '2×', position: 'top', fill: '#facc15', fontSize: 12, fontWeight: 700 }}
                  />
                )}
                {triplingYear !== null && (
                  <ReferenceLine
                    x={triplingYear}
                    stroke="#fb923c"
                    strokeWidth={1.5}
                    strokeDasharray="5 4"
                    label={{ value: '3×', position: 'top', fill: '#fb923c', fontSize: 12, fontWeight: 700 }}
                  />
                )}
                {quadruplingYear !== null && (
                  <ReferenceLine
                    x={quadruplingYear}
                    stroke="#f87171"
                    strokeWidth={1.5}
                    strokeDasharray="5 4"
                    label={{ value: '4×', position: 'top', fill: '#f87171', fontSize: 12, fontWeight: 700 }}
                  />
                )}
                {fiveXYear !== null && (
                  <ReferenceLine
                    x={fiveXYear}
                    stroke="#e879f9"
                    strokeWidth={1.5}
                    strokeDasharray="5 4"
                    label={{ value: '5×', position: 'top', fill: '#e879f9', fontSize: 12, fontWeight: 700 }}
                  />
                )}
                {sixXYear !== null && (
                  <ReferenceLine
                    x={sixXYear}
                    stroke="#a78bfa"
                    strokeWidth={1.5}
                    strokeDasharray="5 4"
                    label={{ value: '6×', position: 'top', fill: '#a78bfa', fontSize: 12, fontWeight: 700 }}
                  />
                )}
                {sevenXYear !== null && (
                  <ReferenceLine
                    x={sevenXYear}
                    stroke="#38bdf8"
                    strokeWidth={1.5}
                    strokeDasharray="5 4"
                    label={{ value: '7×', position: 'top', fill: '#38bdf8', fontSize: 12, fontWeight: 700 }}
                  />
                )}
                {eightXYear !== null && (
                  <ReferenceLine
                    x={eightXYear}
                    stroke="#34d399"
                    strokeWidth={1.5}
                    strokeDasharray="5 4"
                    label={{ value: '8×', position: 'top', fill: '#34d399', fontSize: 12, fontWeight: 700 }}
                  />
                )}
                {nineXYear !== null && (
                  <ReferenceLine
                    x={nineXYear}
                    stroke="#fb7185"
                    strokeWidth={1.5}
                    strokeDasharray="5 4"
                    label={{ value: '9×', position: 'top', fill: '#fb7185', fontSize: 12, fontWeight: 700 }}
                  />
                )}
                {tenXYear !== null && (
                  <ReferenceLine
                    x={tenXYear}
                    stroke="#f472b6"
                    strokeWidth={1.5}
                    strokeDasharray="5 4"
                    label={{ value: '10×', position: 'top', fill: '#f472b6', fontSize: 12, fontWeight: 700 }}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="legend">
            <span className="legend-item">
              <span className="legend-dot" style={{ background: '#3b82f6' }} />
              Principal
            </span>
            <span className="legend-item">
              <span className="legend-dot" style={{ background: '#22d3ee' }} />
              Compound Gains
            </span>
          </div>
        </section>
      </main>
    </div>
  )
}
