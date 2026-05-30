import {
  AlertTriangle,
  BarChart3,
  BookOpenText,
  CheckCircle2,
  CircleDollarSign,
  Database,
  Download,
  FileSpreadsheet,
  Globe2,
  Handshake,
  RefreshCcw,
  Upload,
  XCircle,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import './App.css'
import {
  initialIhsForecasts,
  initialSalesMatrix,
  initialVehicleSpecs,
  marketOrder,
  marketShortLabels,
  regulationRules,
} from './data'
import {
  calculateCompliance,
  downloadCsv,
  formatMoney,
  formatNumber,
  parseCsv,
  parseNumber,
  rowsToIhsForecasts,
  rowsToSalesMatrix,
  rowsToVehicleSpecs,
  salesMatrixToCsv,
  vehicleSpecsToCsv,
} from './logic'
import { policyFormulaDetails } from './policyFormulaDetails'
import { policyCardByMarket } from './policyCards'
import { structuredPolicyRules, type PolicyValue, type StructuredAnnualTarget, type StructuredPolicyRule } from './policyRuleTemplates'
import type { ComplianceResult, IhsForecast, MarketKey, SalesMatrixRow, VehicleSpec } from './types'

type TabKey = 'overview' | 'input' | 'rules' | 'output' | 'advice'

const tabs: Array<{ key: TabKey; label: string; icon: typeof BarChart3 }> = [
  { key: 'overview', label: '决策总览', icon: BarChart3 },
  { key: 'input', label: '输入数据底座', icon: Database },
  { key: 'rules', label: '各国法规解读', icon: BookOpenText },
  { key: 'output', label: '各国合规输出', icon: CircleDollarSign },
  { key: 'advice', label: '合规路径建议', icon: Handshake },
]

const statusMeta: Record<ComplianceResult['complianceStatus'], { label: string; icon: typeof CheckCircle2 }> = {
  positive: { label: '正积分', icon: CheckCircle2 },
  warning: { label: '预警', icon: AlertTriangle },
  negative: { label: '负积分', icon: XCircle },
  insufficient: { label: '数据不足', icon: AlertTriangle },
}

function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('overview')
  const [vehicleSpecs, setVehicleSpecs] = useState<VehicleSpec[]>(initialVehicleSpecs)
  const [salesMatrix, setSalesMatrix] = useState<SalesMatrixRow[]>(initialSalesMatrix)
  const [ihsForecasts, setIhsForecasts] = useState<IhsForecast[]>(initialIhsForecasts)
  const [selectedMarket, setSelectedMarket] = useState<MarketKey>('EU_EEA')
  const [selectedYear, setSelectedYear] = useState(2026)
  const [specCsv, setSpecCsv] = useState('')
  const [salesCsv, setSalesCsv] = useState('')
  const [ihsCsv, setIhsCsv] = useState('')

  const availableYears = useMemo(() => getAvailableYears(salesMatrix, ihsForecasts), [salesMatrix, ihsForecasts])
  const results = useMemo(
    () => calculateCompliance(vehicleSpecs, salesMatrix, regulationRules, ihsForecasts, selectedYear),
    [vehicleSpecs, salesMatrix, ihsForecasts, selectedYear],
  )
  const yearlySummaries = useMemo(
    () =>
      availableYears.map((year) => {
        const yearResults = calculateCompliance(vehicleSpecs, salesMatrix, regulationRules, ihsForecasts, year)
        return {
          year,
          negativeCount: yearResults.filter((result) => result.complianceStatus === 'negative').length,
          warningCount: yearResults.filter((result) => result.complianceStatus === 'warning').length,
          penaltyUsd: yearResults.reduce((sum, result) => sum + result.penaltyUsd, 0),
        }
      }),
    [availableYears, vehicleSpecs, salesMatrix, ihsForecasts],
  )
  const selectedResult = results.find((result) => result.market === selectedMarket) ?? results[0]
  const selectedRule = regulationRules.find((rule) => rule.market === selectedMarket) ?? regulationRules[0]
  const totalPenaltyUsd = results.reduce((sum, result) => sum + result.penaltyUsd, 0)
  const negativeCount = results.filter((result) => result.complianceStatus === 'negative').length
  const positiveCount = results.filter((result) => result.complianceStatus === 'positive').length
  const riskRanking = [...results].sort((a, b) => b.penaltyUsd - a.penaltyUsd)
  const missingConfigIds = useMemo(() => {
    const configIds = new Set(vehicleSpecs.map((spec) => spec.config_id))
    return salesMatrix.filter((row) => !configIds.has(row.config_id)).map((row) => row.config_id)
  }, [salesMatrix, vehicleSpecs])

  const updateSpec = (index: number, patch: Partial<VehicleSpec>) => {
    setVehicleSpecs((current) => current.map((spec, specIndex) => (specIndex === index ? { ...spec, ...patch } : spec)))
  }

  const updateSales = (rowIndex: number, market: MarketKey, value: string) => {
    setSalesMatrix((current) =>
      current.map((row, index) =>
        index === rowIndex
          ? {
              ...row,
              sales: {
                ...row.sales,
                [market]: parseNumber(value),
              },
            }
          : row,
      ),
    )
  }

  const resetSamples = () => {
    setVehicleSpecs(initialVehicleSpecs)
    setSalesMatrix(initialSalesMatrix)
    setIhsForecasts(initialIhsForecasts)
    setSelectedYear(2026)
    setSpecCsv('')
    setSalesCsv('')
    setIhsCsv('')
  }

  const importSpecs = () => {
    const parsed = rowsToVehicleSpecs(parseCsv(specCsv)).filter((spec) => spec.config_id)
    if (parsed.length > 0) {
      setVehicleSpecs(parsed)
    }
  }

  const importSales = () => {
    const parsed = rowsToSalesMatrix(parseCsv(salesCsv)).filter((row) => row.config_id)
    if (parsed.length > 0) {
      setSalesMatrix(parsed)
    }
  }

  const importIhs = () => {
    const parsed = rowsToIhsForecasts(parseCsv(ihsCsv))
    if (parsed.length > 0) {
      setIhsForecasts(parsed)
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Global Carbon Credit Compliance</p>
          <h1>全球碳积分合规看板</h1>
        </div>
        <div className="topbar-actions">
          <YearSelector availableYears={availableYears} selectedYear={selectedYear} setSelectedYear={setSelectedYear} />
          <button className="ghost-button" type="button" onClick={resetSamples}>
            <RefreshCcw size={16} />
            重置样例
          </button>
          <button
            className="primary-button"
            type="button"
            onClick={() => downloadCsv('global-sales-matrix.csv', salesMatrixToCsv(salesMatrix))}
          >
            <Download size={16} />
            导出矩阵
          </button>
        </div>
      </header>

      <nav className="tabbar" aria-label="模块导航">
        {tabs.map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.key}
              className={activeTab === tab.key ? 'tab-button active' : 'tab-button'}
              type="button"
              onClick={() => setActiveTab(tab.key)}
            >
              <Icon size={17} />
              {tab.label}
            </button>
          )
        })}
      </nav>

      {activeTab === 'overview' && (
        <OverviewTab
          negativeCount={negativeCount}
          positiveCount={positiveCount}
          results={results}
          riskRanking={riskRanking}
          selectedMarket={selectedMarket}
          selectedResult={selectedResult}
          selectedYear={selectedYear}
          yearlySummaries={yearlySummaries}
          setSelectedYear={setSelectedYear}
          setSelectedMarket={setSelectedMarket}
          totalPenaltyUsd={totalPenaltyUsd}
          vehicleSpecs={vehicleSpecs}
        />
      )}

      {activeTab === 'input' && (
        <InputDataTab
          importSales={importSales}
          importSpecs={importSpecs}
          missingConfigIds={missingConfigIds}
          selectedYear={selectedYear}
          setSelectedYear={setSelectedYear}
          availableYears={availableYears}
          salesCsv={salesCsv}
          salesMatrix={salesMatrix}
          setSalesCsv={setSalesCsv}
          setSpecCsv={setSpecCsv}
          specCsv={specCsv}
          updateSales={updateSales}
          updateSpec={updateSpec}
          vehicleSpecs={vehicleSpecs}
        />
      )}

      {activeTab === 'rules' && (
        <RegulationLibraryTab
          results={results}
          selectedMarket={selectedMarket}
          selectedYear={selectedYear}
          setSelectedMarket={setSelectedMarket}
        />
      )}

      {activeTab === 'output' && (
        <CostCenterTab
          results={results}
          selectedMarket={selectedMarket}
          selectedResult={selectedResult}
          selectedRule={selectedRule}
          selectedYear={selectedYear}
          setSelectedMarket={setSelectedMarket}
        />
      )}

      {activeTab === 'advice' && (
        <AdviceTab
          ihsCsv={ihsCsv}
          ihsForecasts={ihsForecasts}
          importIhs={importIhs}
          results={results}
          selectedYear={selectedYear}
          setIhsCsv={setIhsCsv}
        />
      )}
    </main>
  )
}

function getAvailableYears(salesMatrix: SalesMatrixRow[], ihsForecasts: IhsForecast[]) {
  return [...new Set([...salesMatrix.map((row) => row.year), ...ihsForecasts.map((row) => row.year), 2025, 2026, 2027, 2028, 2029, 2030])].sort(
    (a, b) => a - b,
  )
}

function YearSelector({
  availableYears,
  selectedYear,
  setSelectedYear,
}: {
  availableYears: number[]
  selectedYear: number
  setSelectedYear: (year: number) => void
}) {
  return (
    <label className="year-selector">
      <span>测算年份</span>
      <select value={selectedYear} onChange={(event) => setSelectedYear(Number(event.target.value))}>
        {availableYears.map((year) => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
      </select>
    </label>
  )
}

function RegulationLibraryTab({
  results,
  selectedMarket,
  selectedYear,
  setSelectedMarket,
}: {
  results: ComplianceResult[]
  selectedMarket: MarketKey
  selectedYear: number
  setSelectedMarket: (market: MarketKey) => void
}) {
  const selectedRule = regulationRules.find((rule) => rule.market === selectedMarket) ?? regulationRules[0]
  const selectedResult = results.find((result) => result.market === selectedMarket) ?? results[0]
  const selectedPolicy = policyCardByMarket.get(selectedMarket)
  const selectedFormula = policyFormulaDetails[selectedMarket]
  const selectedTemplate = structuredPolicyRules[selectedMarket]
  const pathItems = buildCompliancePath(selectedRule.tradeAllowed, selectedRule.poolingAllowed, selectedResult.creditBalance)

  return (
    <section className="rules-layout">
      <div className="output-intro">
        <div>
          <span>法规判断层</span>
          <h2>各国法规解读库</h2>
          <p>先把“这个国家到底怎么管、年度目标怎么变、公式怎么套、能不能交易”讲清楚，再进入 {selectedYear} 年合规测算。</p>
        </div>
      </div>

      <div className="policy-card-grid">
        {regulationRules.map((rule) => {
          const policy = policyCardByMarket.get(rule.market)
          return (
            <button
              key={rule.market}
              className={`policy-mini-card ${selectedMarket === rule.market ? 'active' : ''} ${policy?.riskLevel ?? 'missing'}`}
              type="button"
              onClick={() => setSelectedMarket(rule.market)}
            >
              <span>{marketShortLabels[rule.market]}</span>
              <strong>{policy?.title ?? rule.regulation}</strong>
              <em>{structuredPolicyRules[rule.market]?.target_unit ?? policy?.testCycle ?? rule.testCycle}</em>
              <small>{structuredPolicyRules[rule.market] ? '结构化规则' : '待补来源'}</small>
            </button>
          )
        })}
      </div>

      <article className="rule-detail">
        <div className="section-heading">
          <div>
            <h2>{selectedTemplate?.market_label ?? selectedRule.marketLabel}</h2>
            <p>{selectedTemplate?.regulation_name ?? selectedPolicy?.regulation ?? selectedRule.regulation}</p>
          </div>
        </div>

        <div className="rule-hero-grid">
          <MetricCard label="适用工况" value={formatTestCycles(selectedTemplate) ?? selectedPolicy?.testCycle ?? selectedRule.testCycle} sub="进入车型参数匹配" tone="neutral" />
          <MetricCard label="目标单位" value={selectedTemplate?.target_unit ?? selectedRule.targetType} sub={selectedTemplate?.effective_status ?? selectedPolicy?.effectiveDate ?? selectedRule.effectiveDate} tone="yellow" />
          <MetricCard label="罚款/约束" value={formatPenalty(selectedTemplate) ?? selectedPolicy?.penalty ?? `${selectedRule.penaltyRate} ${selectedRule.penaltyCurrency}`} sub="负积分成本口径" tone="red" />
          <MetricCard
            label="外部路径"
            value={selectedTemplate ? formatFlexibilityValue(selectedTemplate) : selectedRule.tradeAllowed || selectedRule.poolingAllowed ? '可用' : '受限'}
            sub={selectedTemplate ? formatFlexibilitySub(selectedTemplate) : selectedPolicy?.pathType ?? (selectedRule.poolingAllowed ? 'Pooling' : selectedRule.tradeAllowed ? '买分/交易' : '内部优化为主')}
            tone={selectedTemplate && (selectedTemplate.flexibilities.trading_allowed || selectedTemplate.flexibilities.pooling_allowed) ? 'green' : selectedRule.tradeAllowed || selectedRule.poolingAllowed ? 'green' : 'neutral'}
          />
        </div>

        <div className="rule-sections">
          <section className="plain-panel">
            <h3>监管逻辑深度解读</h3>
            <p>{selectedPolicy?.summary ?? `该市场当前按 ${selectedRule.complianceMode} 管理，规则库中将其归为 ${selectedRule.targetType}。`}</p>
            <div className="deep-dive-list">
              {(selectedFormula?.deepDive ?? []).map((item) => (
                <p key={item}>{item}</p>
              ))}
            </div>
          </section>
          <section className="plain-panel target-panel">
            <h3>年度目标与计算公式</h3>
            <p>{selectedTemplate ? String(selectedTemplate.target_formula.expression ?? '按年度目标表与参数字段计算。') : selectedFormula.targetFormula}</p>
            <div className="target-table">
              {selectedTemplate
                ? selectedTemplate.annual_targets.map((item, index) => (
                    <div key={`${item.vehicle_class}-${item.year_from}-${item.year_to}-${index}`}>
                      <strong>{formatTargetPeriod(item)}</strong>
                      <span>{formatTargetValue(item)}</span>
                      <p>{formatVehicleClass(item.vehicle_class)} · {item.note}</p>
                    </div>
                  ))
                : selectedFormula.annualTargets.map((item) => (
                    <div key={`${item.period}-${item.target}`}>
                      <strong>{item.period}</strong>
                      <span>{item.target}</span>
                      <p>{item.note}</p>
                    </div>
                  ))}
            </div>
          </section>
          {selectedTemplate ? (
            <section className="plain-panel schema-panel">
              <h3>结构化规则模板</h3>
              <div className="schema-grid">
                <SchemaBlock title="目标公式" value={selectedTemplate.target_formula} />
                <SchemaBlock title="合规计算" value={selectedTemplate.compliance_calculation} />
                <SchemaBlock title="罚款公式" value={selectedTemplate.penalty_formula} />
                <SchemaBlock title="弹性机制" value={selectedTemplate.flexibilities} />
              </div>
            </section>
          ) : null}
          {selectedTemplate ? (
            <section className="plain-panel schema-panel">
              <h3>计算引擎字段</h3>
              <div className="field-chip-list">
                {selectedTemplate.data_quality_requirements.required_fields.map((field) => (
                  <span key={field}>{field}</span>
                ))}
              </div>
              <div className="engine-notes">
                {selectedTemplate.notes_for_engine.map((item) => (
                  <p key={item}>{item}</p>
                ))}
              </div>
            </section>
          ) : null}
          <section className="plain-panel">
            <h3>政策要点</h3>
            {selectedPolicy ? (
              <ul className="policy-list">
                {selectedPolicy.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p>当前仍使用截图种子规则，尚未接入该市场的本地政策解读文件。</p>
            )}
          </section>
          <section className="plain-panel">
            <h3>策略建议</h3>
            <div className="path-list">
              {(selectedPolicy?.strategy ?? pathItems.map((item) => item.description)).map((item, index) => (
                <div key={item}>
                  <strong>建议 {index + 1}</strong>
                  <p>{item}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </article>
    </section>
  )
}

function formatTestCycles(template?: StructuredPolicyRule) {
  if (!template) return null
  const fallback = template.test_cycles.fallback.length > 0 ? ` / ${template.test_cycles.fallback.join(', ')}` : ''
  return `${template.test_cycles.primary}${fallback}`
}

function formatPenalty(template?: StructuredPolicyRule) {
  if (!template) return null
  const rate = template.penalty_formula.penalty_rate
  const unit = template.penalty_formula.penalty_unit
  const currency = template.penalty_formula.currency
  if (rate === null || rate === undefined) return `${template.penalty_formula.type} · 待补费率`
  return `${rate} ${unit ?? ''} ${currency ?? ''}`.trim()
}

function formatFlexibilityValue(template: StructuredPolicyRule) {
  if (template.flexibilities.pooling_allowed) return 'Pooling'
  if (template.flexibilities.trading_allowed) return '交易'
  if (template.flexibilities.carry_forward_allowed) return '结转'
  return '受限'
}

function formatFlexibilitySub(template: StructuredPolicyRule) {
  const items = [
    template.flexibilities.trading_allowed ? '可交易' : '不可交易',
    template.flexibilities.pooling_allowed ? '可pooling' : '不可pooling',
    template.flexibilities.carry_forward_allowed ? '可结转' : '不可结转',
  ]
  return items.join(' · ')
}

function formatTargetPeriod(target: StructuredAnnualTarget) {
  if (target.year_to === null || target.year_to === undefined) return `${target.year_from}+`
  if (target.year_from === target.year_to) return String(target.year_from)
  return `${target.year_from}-${target.year_to}`
}

function formatTargetValue(target: StructuredAnnualTarget) {
  if (target.target_value === null || target.target_value === undefined) return `公式型目标 · ${target.target_unit}`
  return `${target.target_value} ${target.target_unit}`
}

function formatVehicleClass(value: string) {
  return value.replaceAll('_', ' ')
}

function SchemaBlock({ title, value }: { title: string; value: Record<string, PolicyValue> }) {
  return (
    <div className="schema-block">
      <strong>{title}</strong>
      <pre>{formatPolicyValue(value)}</pre>
    </div>
  )
}

function formatPolicyValue(value: PolicyValue, depth = 0): string {
  if (value === null) return 'null'
  if (typeof value !== 'object') return String(value)
  if (Array.isArray(value)) {
    return value.map((item) => `${'  '.repeat(depth)}- ${formatPolicyValue(item, depth + 1)}`).join('\n')
  }
  return Object.entries(value)
    .map(([key, item]) => {
      if (item !== null && typeof item === 'object') {
        return `${'  '.repeat(depth)}${key}:\n${formatPolicyValue(item, depth + 1)}`
      }
      return `${'  '.repeat(depth)}${key}: ${formatPolicyValue(item, depth + 1)}`
    })
    .join('\n')
}

function buildCompliancePath(tradeAllowed: boolean, poolingAllowed: boolean, creditBalance: number) {
  const base = [
    {
      title: '内部产品结构优化',
      description: '优先调整该国销售矩阵，提高 BEV/PHEV 或低排放配置占比，减少高排放配置投放。',
    },
  ]
  if (creditBalance >= 0) {
    return [
      {
        title: '维持正积分缓冲',
        description: '当前测算为正积分，建议保留安全边际，并评估是否存在对外交易或集团内调剂价值。',
      },
      ...base,
    ]
  }
  if (poolingAllowed) {
    base.push({
      title: 'Pooling 合规',
      description: '寻找同市场正积分企业或集团内主体建立 pooling，优先覆盖负积分缺口。',
    })
  }
  if (tradeAllowed) {
    base.push({
      title: '买分/积分交易',
      description: '按同市场可交易规则筛选潜在正积分企业，IHS 预测库用于估算对手方可用积分。',
    })
  }
  base.push({
    title: '缴纳罚款兜底',
    description: '如果产品调整和外部合规路径不足，再按本币罚款口径估算最坏财务成本。',
  })
  return base
}

function InputDataTab({
  vehicleSpecs,
  updateSpec,
  specCsv,
  setSpecCsv,
  importSpecs,
  salesMatrix,
  updateSales,
  salesCsv,
  setSalesCsv,
  importSales,
  missingConfigIds,
  selectedYear,
  setSelectedYear,
  availableYears,
}: {
  vehicleSpecs: VehicleSpec[]
  updateSpec: (index: number, patch: Partial<VehicleSpec>) => void
  specCsv: string
  setSpecCsv: (value: string) => void
  importSpecs: () => void
  salesMatrix: SalesMatrixRow[]
  updateSales: (rowIndex: number, market: MarketKey, value: string) => void
  salesCsv: string
  setSalesCsv: (value: string) => void
  importSales: () => void
  missingConfigIds: string[]
  selectedYear: number
  setSelectedYear: (year: number) => void
  availableYears: number[]
}) {
  return (
    <section className="stacked-modules">
      <div className="logic-strip">
        <div>
          <span>输入层</span>
          <h2>这部分本质是数据底座，不是最终看板</h2>
          <p>车型技术参数跨年复用；销量配置矩阵按年份维护，每年可以输入一套不同的全球销量预测。</p>
        </div>
        <div className="flow-chips">
          <strong>车型号</strong>
          <em>配置 ID</em>
          <strong>国家销量</strong>
          <em>测算引擎</em>
        </div>
      </div>
      <SpecsTab
        importSpecs={importSpecs}
        setSpecCsv={setSpecCsv}
        specCsv={specCsv}
        updateSpec={updateSpec}
        vehicleSpecs={vehicleSpecs}
      />
      <SalesMatrixTab
        importSales={importSales}
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
        availableYears={availableYears}
        missingConfigIds={missingConfigIds}
        salesCsv={salesCsv}
        salesMatrix={salesMatrix}
        setSalesCsv={setSalesCsv}
        updateSales={updateSales}
      />
    </section>
  )
}

interface OverviewTabProps {
  negativeCount: number
  positiveCount: number
  results: ComplianceResult[]
  riskRanking: ComplianceResult[]
  selectedMarket: MarketKey
  selectedResult: ComplianceResult
  selectedYear: number
  yearlySummaries: Array<{ year: number; negativeCount: number; warningCount: number; penaltyUsd: number }>
  setSelectedYear: (year: number) => void
  setSelectedMarket: (market: MarketKey) => void
  totalPenaltyUsd: number
  vehicleSpecs: VehicleSpec[]
}

function OverviewTab({
  negativeCount,
  positiveCount,
  results,
  riskRanking,
  selectedMarket,
  selectedResult,
  selectedYear,
  yearlySummaries,
  setSelectedYear,
  setSelectedMarket,
  totalPenaltyUsd,
  vehicleSpecs,
}: OverviewTabProps) {
  const globalModelCount = new Set(vehicleSpecs.map((spec) => spec.global_model_id)).size

  return (
    <section className="dashboard-grid">
      <div className="metric-row">
        <MetricCard label="测算年份" value={String(selectedYear)} sub="按年预测合规" tone="neutral" />
        <MetricCard label="全球车型号" value={String(globalModelCount)} sub={`${vehicleSpecs.length} 个配置 ID`} tone="green" />
        <MetricCard label="正积分市场" value={String(positiveCount)} sub="可交易或结余潜力" tone="green" />
        <MetricCard label="负积分市场" value={String(negativeCount)} sub={formatMoney(totalPenaltyUsd, 'USD')} tone="red" />
      </div>

      <section className="forecast-strip">
        <div>
          <span>年度预测</span>
          <h2>各年合规风险走势</h2>
        </div>
        <div className="year-cards">
          {yearlySummaries.map((summary) => (
            <button
              key={summary.year}
              className={summary.year === selectedYear ? 'active' : ''}
              type="button"
              onClick={() => setSelectedYear(summary.year)}
            >
              <strong>{summary.year}</strong>
              <span>{summary.negativeCount} 个负积分</span>
              <em>{formatMoney(summary.penaltyUsd, 'USD')}</em>
            </button>
          ))}
        </div>
      </section>

      <section className="workspace-band">
        <div className="band-header">
          <div>
            <h2>全球合规态势</h2>
            <p>{selectedYear} 年：按目的地国规则自动挂载工况、限值和罚款口径。</p>
          </div>
          <Globe2 size={24} />
        </div>
        <div className="market-map">
          {results.map((result) => {
            const MetaIcon = statusMeta[result.complianceStatus].icon
            return (
              <button
                className={`market-tile ${result.complianceStatus} ${selectedMarket === result.market ? 'selected' : ''}`}
                key={result.market}
                type="button"
                onClick={() => setSelectedMarket(result.market)}
              >
                <span>{marketShortLabels[result.market]}</span>
                <strong>{result.fleetWeightedEmission === null ? '-' : `${result.fleetWeightedEmission.toFixed(1)} g/km`}</strong>
                <small>
                  <MetaIcon size={14} />
                  {statusMeta[result.complianceStatus].label}
                </small>
              </button>
            )
          })}
        </div>
      </section>

      <section className="side-panel">
        <div className="panel-title-row">
          <div>
            <h2>{marketShortLabels[selectedResult.market]}</h2>
            <p>{statusMeta[selectedResult.complianceStatus].label}</p>
          </div>
          <StatusPill status={selectedResult.complianceStatus} />
        </div>
        <div className="selected-market-stats">
          <StatLine label="预测销量" value={formatNumber(selectedResult.totalSales)} />
          <StatLine
            label="车队表现"
            value={selectedResult.fleetWeightedEmission === null ? '数据不足' : `${selectedResult.fleetWeightedEmission.toFixed(1)} g/km`}
          />
          <StatLine label="法规限值" value={`${selectedResult.regulatoryTarget} g/km`} />
          <StatLine label="积分余额" value={formatNumber(selectedResult.creditBalance, 1)} />
          <StatLine label="罚款折美元" value={formatMoney(selectedResult.penaltyUsd, 'USD')} />
        </div>
        <h3>风险排行</h3>
        <div className="rank-list">
          {riskRanking.slice(0, 6).map((result, index) => (
            <button key={result.market} type="button" onClick={() => setSelectedMarket(result.market)}>
              <span>{index + 1}</span>
              <strong>{marketShortLabels[result.market]}</strong>
              <em>{formatMoney(result.penaltyUsd, 'USD')}</em>
            </button>
          ))}
        </div>
      </section>
    </section>
  )
}

function SpecsTab({
  vehicleSpecs,
  updateSpec,
  specCsv,
  setSpecCsv,
  importSpecs,
}: {
  vehicleSpecs: VehicleSpec[]
  updateSpec: (index: number, patch: Partial<VehicleSpec>) => void
  specCsv: string
  setSpecCsv: (value: string) => void
  importSpecs: () => void
}) {
  return (
    <section className="module-layout">
      <div className="module-main">
        <div className="section-heading">
          <div>
            <h2>输入 A：车型技术参数库</h2>
            <p>静态底座：一个全球车型号下挂多个配置 ID，全球复用，不按国家重复录入。</p>
          </div>
          <button
            className="ghost-button"
            type="button"
            onClick={() => downloadCsv('vehicle-spec-library.csv', vehicleSpecsToCsv(vehicleSpecs))}
          >
            <Download size={16} />
            导出模板
          </button>
        </div>
        <div className="table-shell">
          <table className="data-table specs-table">
            <thead>
              <tr>
                <th>车型号</th>
                <th>车型名</th>
                <th>配置 ID</th>
                <th>品牌</th>
                <th>版本</th>
                <th>舵向</th>
                <th>市场版</th>
                <th>动力</th>
                <th>整备质量</th>
                <th>WLTP CO2</th>
                <th>NEDC CO2</th>
                <th>FTP CO2</th>
              </tr>
            </thead>
            <tbody>
              {vehicleSpecs.map((spec, index) => (
                <tr key={spec.config_id}>
                  <td>
                    <input value={spec.global_model_id} onChange={(event) => updateSpec(index, { global_model_id: event.target.value })} />
                  </td>
                  <td>
                    <input value={spec.global_model_name} onChange={(event) => updateSpec(index, { global_model_name: event.target.value })} />
                  </td>
                  <td>
                    <input value={spec.config_id} onChange={(event) => updateSpec(index, { config_id: event.target.value })} />
                  </td>
                  <td>
                    <input value={spec.brand} onChange={(event) => updateSpec(index, { brand: event.target.value })} />
                  </td>
                  <td>
                    <input value={spec.version} onChange={(event) => updateSpec(index, { version: event.target.value })} />
                  </td>
                  <td>
                    <select
                      value={spec.steering}
                      onChange={(event) => updateSpec(index, { steering: event.target.value as VehicleSpec['steering'] })}
                    >
                      <option value="LHD">LHD</option>
                      <option value="RHD">RHD</option>
                    </select>
                  </td>
                  <td>
                    <input value={spec.market_version} onChange={(event) => updateSpec(index, { market_version: event.target.value })} />
                  </td>
                  <td>
                    <select
                      value={spec.powertrain}
                      onChange={(event) => updateSpec(index, { powertrain: event.target.value as VehicleSpec['powertrain'] })}
                    >
                      <option value="ICE">ICE</option>
                      <option value="HEV">HEV</option>
                      <option value="PHEV">PHEV</option>
                      <option value="BEV">BEV</option>
                    </select>
                  </td>
                  <td>
                    <input
                      type="number"
                      value={spec.curb_weight_kg}
                      onChange={(event) => updateSpec(index, { curb_weight_kg: parseNumber(event.target.value) })}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={spec.wltp_co2_g_km ?? ''}
                      onChange={(event) => updateSpec(index, { wltp_co2_g_km: parseNumber(event.target.value) })}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={spec.nedc_co2_g_km ?? ''}
                      onChange={(event) => updateSpec(index, { nedc_co2_g_km: parseNumber(event.target.value) })}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={spec.ftp_co2_g_mile ?? ''}
                      onChange={(event) => updateSpec(index, { ftp_co2_g_mile: parseNumber(event.target.value) })}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <CsvPanel
        icon={Database}
        title="批量导入"
        textareaValue={specCsv}
        onTextareaChange={setSpecCsv}
        onImport={importSpecs}
        placeholder="粘贴车型技术参数 CSV"
      />
    </section>
  )
}

function SalesMatrixTab({
  salesMatrix,
  updateSales,
  salesCsv,
  setSalesCsv,
  importSales,
  missingConfigIds,
  selectedYear,
  setSelectedYear,
  availableYears,
}: {
  salesMatrix: SalesMatrixRow[]
  updateSales: (rowIndex: number, market: MarketKey, value: string) => void
  salesCsv: string
  setSalesCsv: (value: string) => void
  importSales: () => void
  missingConfigIds: string[]
  selectedYear: number
  setSelectedYear: (year: number) => void
  availableYears: number[]
}) {
  const visibleRows = salesMatrix
    .map((row, rowIndex) => ({ row, rowIndex }))
    .filter(({ row }) => row.year === selectedYear)

  return (
    <section className="module-layout matrix-layout">
      <div className="module-main">
        <div className="section-heading">
          <div>
            <h2>输入 B：全球销量配置矩阵</h2>
            <p>高频输入：当前编辑 {selectedYear} 年，每个配置 ID 在 16 个国家/地区分别录入预测销量。</p>
          </div>
          <div className="section-actions">
            <YearSelector availableYears={availableYears} selectedYear={selectedYear} setSelectedYear={setSelectedYear} />
            {missingConfigIds.length > 0 && <span className="warning-badge">{missingConfigIds.length} 个配置未匹配</span>}
          </div>
        </div>
        <div className="table-shell">
          <table className="data-table matrix-table">
            <thead>
              <tr>
                <th className="sticky-col">配置 ID</th>
                <th>年份</th>
                <th>情景</th>
                {marketOrder.map((market) => (
                  <th key={market}>{marketShortLabels[market]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleRows.map(({ row, rowIndex }) => (
                <tr key={row.config_id} className={missingConfigIds.includes(row.config_id) ? 'invalid-row' : ''}>
                  <td className="sticky-col config-cell">{row.config_id}</td>
                  <td>{row.year}</td>
                  <td>{row.scenario}</td>
                  {marketOrder.map((market) => (
                    <td key={market}>
                      <input
                        aria-label={`${row.config_id} ${marketShortLabels[market]}销量`}
                        type="number"
                        value={row.sales[market] || ''}
                        onChange={(event) => updateSales(rowIndex, market, event.target.value)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {visibleRows.length === 0 && <p className="table-empty">当前年份没有销量矩阵。请通过 CSV 导入该年份数据。</p>}
        </div>
      </div>
      <CsvPanel
        icon={FileSpreadsheet}
        title="销量矩阵导入"
        textareaValue={salesCsv}
        onTextareaChange={setSalesCsv}
        onImport={importSales}
        placeholder="粘贴全球销量矩阵 CSV"
      />
    </section>
  )
}

function CostCenterTab({
  results,
  selectedMarket,
  selectedResult,
  selectedRule,
  selectedYear,
  setSelectedMarket,
}: {
  results: ComplianceResult[]
  selectedMarket: MarketKey
  selectedResult: ComplianceResult
  selectedRule: (typeof regulationRules)[number]
  selectedYear: number
  setSelectedMarket: (market: MarketKey) => void
}) {
  const pathItems = buildCompliancePath(selectedRule.tradeAllowed, selectedRule.poolingAllowed, selectedResult.creditBalance)

  return (
    <section className="cost-layout">
      <div className="output-intro">
        <div>
          <span>输出层</span>
          <h2>{selectedYear} 年各国合规情况与财务影响</h2>
          <p>这里才是企业真正关心的结果：每个国家正负积分、罚款金额、拖累配置和可执行路径。</p>
        </div>
      </div>
      <div className="market-selector">
        {results.map((result) => (
          <button
            key={result.market}
            className={selectedMarket === result.market ? 'active' : ''}
            type="button"
            onClick={() => setSelectedMarket(result.market)}
          >
            <span>{marketShortLabels[result.market]}</span>
            <StatusPill status={result.complianceStatus} />
          </button>
        ))}
      </div>

      <div className="cost-detail">
        <div className="section-heading">
          <div>
            <h2>{selectedRule.marketLabel}</h2>
            <p>{selectedYear} 年 · {selectedRule.regulation}</p>
          </div>
          <StatusPill status={selectedResult.complianceStatus} />
        </div>
        <div className="metric-row">
          <MetricCard label="车队加权排放" value={selectedResult.fleetWeightedEmission === null ? '-' : selectedResult.fleetWeightedEmission.toFixed(1)} sub="g/km" tone="neutral" />
          <MetricCard label="法规限值" value={String(selectedResult.regulatoryTarget)} sub={`${selectedRule.testCycle} 工况`} tone="yellow" />
          <MetricCard label="积分余额" value={formatNumber(selectedResult.creditBalance, 1)} sub="目标差值 × 销量" tone={selectedResult.creditBalance >= 0 ? 'green' : 'red'} />
          <MetricCard label="预计罚款" value={formatMoney(selectedResult.penaltyLocalCurrency, selectedRule.penaltyCurrency)} sub={formatMoney(selectedResult.penaltyUsd, 'USD')} tone="red" />
        </div>

        <div className="two-column">
          <section className="plain-panel">
            <h3>法规参数</h3>
            <StatLine label="合规方式" value={selectedRule.complianceMode} />
            <StatLine label="罚款口径" value={`${selectedRule.penaltyRate} ${selectedRule.penaltyCurrency}/g·vehicle`} />
            <StatLine label="生效日期" value={selectedRule.effectiveDate} />
            <StatLine label="交易" value={selectedRule.tradeAllowed ? '允许' : '不允许'} />
            <StatLine label="Pooling" value={selectedRule.poolingAllowed ? '允许' : '不允许'} />
          </section>
          <section className="plain-panel">
            <h3>主要拖累配置</h3>
            <div className="draggers">
              {selectedResult.topDraggers.length === 0 ? (
                <p className="empty-state">当前市场没有高于限值的配置贡献。</p>
              ) : (
                selectedResult.topDraggers.map((item) => (
                  <div key={item.configId} className="dragger-row">
                    <span>{item.configId}</span>
                    <strong>{formatNumber(item.excessCredit, 1)}</strong>
                    <em>{item.emission.toFixed(1)} g/km</em>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        <section className="country-path-panel">
          <div className="section-heading">
            <div>
              <h3>{marketShortLabels[selectedResult.market]}合规路径建议</h3>
              <p>
                {selectedResult.creditBalance < 0
                  ? '该市场当前测算为负积分，建议优先看可执行补救路径。'
                  : '该市场当前测算为正积分，建议维护缓冲并评估积分价值。'}
              </p>
            </div>
          </div>
          <div className="recommendation-grid">
            {selectedResult.recommendedActions.map((action) => (
              <div className="recommendation" key={`${selectedResult.market}-${action.counterparty}`}>
                <span>{action.type === 'pooling' ? 'Pooling' : '买分'}</span>
                <h4>{action.counterparty}</h4>
                <p>{action.matchReason}</p>
                <meter min={0} max={1} value={action.coverageRatio} />
              </div>
            ))}
            {selectedResult.recommendedActions.length === 0 &&
              pathItems.map((item) => (
                <div className="recommendation" key={item.title}>
                  <span>路径</span>
                  <h4>{item.title}</h4>
                  <p>{item.description}</p>
                </div>
              ))}
          </div>
        </section>
      </div>
    </section>
  )
}

function AdviceTab({
  results,
  ihsForecasts,
  ihsCsv,
  setIhsCsv,
  importIhs,
  selectedYear,
}: {
  results: ComplianceResult[]
  ihsForecasts: IhsForecast[]
  ihsCsv: string
  setIhsCsv: (value: string) => void
  importIhs: () => void
  selectedYear: number
}) {
  const actionableResults = results.filter((result) => result.creditBalance < 0)

  return (
    <section className="module-layout">
      <div className="module-main">
        <div className="section-heading">
          <div>
            <h2>合规路径建议</h2>
            <p>{selectedYear} 年风险市场汇总；单个国家的建议也已并入“各国合规输出”页。</p>
          </div>
          <span className="count-badge">{ihsForecasts.length} 条 IHS 记录</span>
        </div>
        <div className="advice-list">
          {actionableResults.map((result) => (
            <section className="advice-item" key={result.market}>
              <div className="advice-head">
                <div>
                  <h3>{marketShortLabels[result.market]}</h3>
                  <p>缺口 {formatNumber(Math.abs(result.creditBalance), 1)} g·vehicle</p>
                </div>
                <strong>{formatMoney(result.penaltyUsd, 'USD')}</strong>
              </div>
              {result.recommendedActions.length > 0 ? (
                <div className="recommendation-grid">
                  {result.recommendedActions.map((action) => (
                    <div className="recommendation" key={`${result.market}-${action.counterparty}`}>
                      <span>{action.type === 'pooling' ? 'Pooling' : '买分'}</span>
                      <h4>{action.counterparty}</h4>
                      <p>{action.matchReason}</p>
                      <meter min={0} max={1} value={action.coverageRatio} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty-state">该市场规则不允许外部交易/pooling，或 IHS 机会库没有可覆盖对象。</p>
              )}
            </section>
          ))}
        </div>
      </div>
      <CsvPanel
        icon={Upload}
        title="IHS 预测导入"
        textareaValue={ihsCsv}
        onTextareaChange={setIhsCsv}
        onImport={importIhs}
        placeholder="粘贴 IHS 预测 CSV"
      />
    </section>
  )
}

function MetricCard({ label, value, sub, tone }: { label: string; value: string; sub: string; tone: string }) {
  return (
    <div className={`metric-card ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{sub}</small>
    </div>
  )
}

function StatusPill({ status }: { status: ComplianceResult['complianceStatus'] }) {
  const MetaIcon = statusMeta[status].icon
  return (
    <span className={`status-pill ${status}`}>
      <MetaIcon size={14} />
      {statusMeta[status].label}
    </span>
  )
}

function StatLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat-line">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function CsvPanel({
  icon: Icon,
  title,
  textareaValue,
  onTextareaChange,
  onImport,
  placeholder,
}: {
  icon: typeof Upload
  title: string
  textareaValue: string
  onTextareaChange: (value: string) => void
  onImport: () => void
  placeholder: string
}) {
  return (
    <aside className="csv-panel">
      <div className="csv-title">
        <Icon size={18} />
        <h3>{title}</h3>
      </div>
      <textarea value={textareaValue} onChange={(event) => onTextareaChange(event.target.value)} placeholder={placeholder} />
      <button className="primary-button" type="button" onClick={onImport}>
        <Upload size={16} />
        应用导入
      </button>
    </aside>
  )
}

export default App
