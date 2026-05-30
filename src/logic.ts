import { marketOrder } from './data'
import type {
  ComplianceResult,
  IhsForecast,
  MarketKey,
  RecommendationType,
  RegulationRule,
  SalesMatrixRow,
  TestCycle,
  VehicleSpec,
} from './types'

export const formatNumber = (value: number, maximumFractionDigits = 0) =>
  new Intl.NumberFormat('zh-CN', { maximumFractionDigits }).format(value)

export const formatMoney = (value: number, currency: string) =>
  new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency,
    maximumFractionDigits: value > 1000 ? 0 : 1,
  }).format(value)

export const parseNumber = (value: string | number | undefined) => {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0
  }
  if (!value) {
    return 0
  }
  const parsed = Number(String(value).replace(/,/g, '').trim())
  return Number.isFinite(parsed) ? parsed : 0
}

export const getEmissionForCycle = (spec: VehicleSpec, cycle: TestCycle) => {
  if (cycle === 'WLTP' || cycle === 'WLTC' || cycle === 'THREE_PHASE_WLTP') {
    return spec.wltp_co2_g_km
  }
  if (cycle === 'NEDC' || cycle === 'MIDC') {
    return spec.nedc_co2_g_km
  }
  if (cycle === 'FTP_HFET') {
    return spec.ftp_co2_g_mile === undefined ? undefined : spec.ftp_co2_g_mile / 1.60934
  }
  return undefined
}

export const calculateCompliance = (
  specs: VehicleSpec[],
  salesRows: SalesMatrixRow[],
  rules: RegulationRule[],
  ihsForecasts: IhsForecast[],
  year = 2026,
): ComplianceResult[] => {
  const specByConfig = new Map(specs.map((spec) => [spec.config_id, spec]))

  return rules.map((rule) => {
    const activeRows = salesRows.filter((row) => row.year === year)
    const missingConfigIds: string[] = []
    const missingEmissionConfigIds: string[] = []
    let totalSales = 0
    let weightedEmission = 0
    let countedSales = 0
    const contributions: ComplianceResult['topDraggers'] = []

    activeRows.forEach((row) => {
      const units = row.sales[rule.market] ?? 0
      if (units <= 0) {
        return
      }
      totalSales += units
      const spec = specByConfig.get(row.config_id)
      if (!spec) {
        missingConfigIds.push(row.config_id)
        return
      }
      const emission = getEmissionForCycle(spec, rule.testCycle)
      if (emission === undefined || Number.isNaN(emission)) {
        missingEmissionConfigIds.push(row.config_id)
        return
      }
      weightedEmission += emission * units
      countedSales += units
      const excessCredit = (emission - rule.targetGPerKm) * units
      if (excessCredit > 0) {
        contributions.push({
          configId: spec.config_id,
          modelName: spec.global_model_name,
          sales: units,
          emission,
          excessCredit,
        })
      }
    })

    const fleetWeightedEmission = countedSales > 0 ? weightedEmission / countedSales : null
    const creditBalance =
      fleetWeightedEmission === null ? 0 : (rule.targetGPerKm - fleetWeightedEmission) * countedSales
    const negativeThreshold = totalSales * -5
    const complianceStatus: ComplianceResult['complianceStatus'] =
      fleetWeightedEmission === null || countedSales !== totalSales
        ? 'insufficient'
        : creditBalance >= 0
          ? 'positive'
          : creditBalance >= negativeThreshold
            ? 'warning'
            : 'negative'
    const penaltyLocalCurrency = creditBalance < 0 ? Math.abs(creditBalance) * rule.penaltyRate : 0
    const penaltyUsd = penaltyLocalCurrency * rule.currencyToUsd
    const recommendedActions =
      creditBalance < 0 && (rule.tradeAllowed || rule.poolingAllowed)
        ? buildRecommendations(rule, ihsForecasts, year, Math.abs(creditBalance))
        : []

    return {
      market: rule.market,
      marketLabel: rule.marketLabel,
      year,
      fleetWeightedEmission,
      regulatoryTarget: rule.targetGPerKm,
      creditBalance,
      complianceStatus,
      totalSales,
      penaltyLocalCurrency,
      penaltyUsd,
      missingConfigIds: [...new Set(missingConfigIds)],
      missingEmissionConfigIds: [...new Set(missingEmissionConfigIds)],
      topDraggers: contributions.sort((a, b) => b.excessCredit - a.excessCredit).slice(0, 4),
      recommendedActions,
    }
  })
}

const buildRecommendations = (
  rule: RegulationRule,
  ihsForecasts: IhsForecast[],
  year: number,
  creditGap: number,
) =>
  ihsForecasts
    .filter((forecast) => forecast.market === rule.market && forecast.year === year)
    .map((forecast) => ({
      forecast,
      availableCredit: Math.max(0, (rule.targetGPerKm - forecast.estimated_co2_g_km) * forecast.forecast_sales),
    }))
    .filter(({ availableCredit }) => availableCredit > 0)
    .sort((a, b) => b.availableCredit - a.availableCredit)
    .slice(0, 3)
    .map(({ forecast, availableCredit }) => ({
      type: (rule.poolingAllowed ? 'pooling' : 'buy_credit') as RecommendationType,
      counterparty: forecast.company,
      market: rule.market,
      estimatedAvailableCredit: availableCredit,
      coverageRatio: Math.min(1, availableCredit / creditGap),
      matchReason: `${forecast.brand} ${forecast.global_model_name} ${forecast.powertrain} 预测销量 ${formatNumber(
        forecast.forecast_sales,
      )}，可覆盖约 ${Math.round(Math.min(1, availableCredit / creditGap) * 100)}% 缺口`,
    }))

export const parseCsv = (content: string) => {
  const rows = content
    .trim()
    .split(/\r?\n/)
    .map((line) => parseCsvLine(line))
    .filter((row) => row.some((cell) => cell.trim() !== ''))

  if (rows.length < 2) {
    return []
  }
  const headers = rows[0].map((header) => header.trim())
  return rows.slice(1).map((row) =>
    headers.reduce<Record<string, string>>((acc, header, index) => {
      acc[header] = row[index]?.trim() ?? ''
      return acc
    }, {}),
  )
}

const parseCsvLine = (line: string) => {
  const cells: string[] = []
  let current = ''
  let inQuotes = false

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index]
    const nextChar = line[index + 1]
    if (char === '"' && inQuotes && nextChar === '"') {
      current += '"'
      index += 1
    } else if (char === '"') {
      inQuotes = !inQuotes
    } else if (char === ',' && !inQuotes) {
      cells.push(current)
      current = ''
    } else {
      current += char
    }
  }
  cells.push(current)
  return cells
}

export const vehicleSpecsToCsv = (specs: VehicleSpec[]) =>
  [
    [
      'global_model_id',
      'global_model_name',
      'config_id',
      'brand',
      'version',
      'steering',
      'market_version',
      'powertrain',
      'curb_weight_kg',
      'wltp_co2_g_km',
      'nedc_co2_g_km',
      'ftp_co2_g_mile',
      'wltp_energy_kwh_100km',
      'battery_kwh',
      'electric_range_km',
    ].join(','),
    ...specs.map((spec) =>
      [
        spec.global_model_id,
        spec.global_model_name,
        spec.config_id,
        spec.brand,
        spec.version,
        spec.steering,
        spec.market_version,
        spec.powertrain,
        spec.curb_weight_kg,
        spec.wltp_co2_g_km ?? '',
        spec.nedc_co2_g_km ?? '',
        spec.ftp_co2_g_mile ?? '',
        spec.wltp_energy_kwh_100km ?? '',
        spec.battery_kwh ?? '',
        spec.electric_range_km ?? '',
      ]
        .map(csvEscape)
        .join(','),
    ),
  ].join('\n')

export const salesMatrixToCsv = (rows: SalesMatrixRow[]) =>
  [
    ['config_id', 'year', 'scenario', ...marketOrder].join(','),
    ...rows.map((row) =>
      [row.config_id, row.year, row.scenario, ...marketOrder.map((market) => row.sales[market] ?? 0)]
        .map(csvEscape)
        .join(','),
    ),
  ].join('\n')

const csvEscape = (value: string | number) => {
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export const downloadCsv = (filename: string, content: string) => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  link.click()
  URL.revokeObjectURL(link.href)
}

export const rowsToVehicleSpecs = (rows: Record<string, string>[]): VehicleSpec[] =>
  rows.map((row) => ({
    global_model_id: row.global_model_id,
    global_model_name: row.global_model_name,
    config_id: row.config_id,
    brand: row.brand,
    version: row.version,
    steering: row.steering === 'RHD' ? 'RHD' : 'LHD',
    market_version: row.market_version,
    powertrain: ['ICE', 'HEV', 'PHEV', 'BEV'].includes(row.powertrain) ? (row.powertrain as VehicleSpec['powertrain']) : 'ICE',
    curb_weight_kg: parseNumber(row.curb_weight_kg),
    wltp_co2_g_km: optionalNumber(row.wltp_co2_g_km),
    nedc_co2_g_km: optionalNumber(row.nedc_co2_g_km),
    ftp_co2_g_mile: optionalNumber(row.ftp_co2_g_mile),
    wltp_energy_kwh_100km: optionalNumber(row.wltp_energy_kwh_100km),
    battery_kwh: optionalNumber(row.battery_kwh),
    electric_range_km: optionalNumber(row.electric_range_km),
  }))

export const rowsToSalesMatrix = (rows: Record<string, string>[]): SalesMatrixRow[] =>
  rows.map((row) => ({
    config_id: row.config_id,
    year: parseNumber(row.year),
    scenario: row.scenario || 'Base',
    sales: marketOrder.reduce(
      (acc, market) => {
        acc[market] = parseNumber(row[market])
        return acc
      },
      {} as Record<MarketKey, number>,
    ),
  }))

export const rowsToIhsForecasts = (rows: Record<string, string>[]): IhsForecast[] =>
  rows
    .filter((row) => marketOrder.includes(row.market as MarketKey))
    .map((row) => ({
      company: row.company,
      brand: row.brand,
      global_model_name: row.global_model_name,
      market: row.market as MarketKey,
      year: parseNumber(row.year),
      powertrain: row.powertrain,
      forecast_sales: parseNumber(row.forecast_sales),
      estimated_co2_g_km: parseNumber(row.estimated_co2_g_km),
      source_model_name: row.source_model_name,
    }))

const optionalNumber = (value: string | undefined) => {
  if (value === undefined || value.trim() === '') {
    return undefined
  }
  return parseNumber(value)
}
