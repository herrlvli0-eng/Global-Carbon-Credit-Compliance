export type MarketKey =
  | 'EU_EEA'
  | 'Brazil'
  | 'Mexico'
  | 'Australia'
  | 'UK'
  | 'Saudi'
  | 'Turkey'
  | 'Chile'
  | 'UAE'
  | 'India'
  | 'Taiwan'
  | 'NZ'
  | 'Japan'
  | 'Switzerland'
  | 'Korea'
  | 'Canada'

export type TestCycle = 'WLTP' | 'NEDC' | 'FTP_HFET' | 'MIDC' | 'WLTC' | 'THREE_PHASE_WLTP'

export type ComplianceStatus = 'positive' | 'warning' | 'negative' | 'insufficient'

export type RecommendationType = 'buy_credit' | 'pooling'

export interface VehicleSpec {
  global_model_id: string
  global_model_name: string
  config_id: string
  brand: string
  version: string
  steering: 'LHD' | 'RHD'
  market_version: string
  powertrain: 'ICE' | 'HEV' | 'PHEV' | 'BEV'
  curb_weight_kg: number
  wltp_co2_g_km?: number
  nedc_co2_g_km?: number
  ftp_co2_g_mile?: number
  wltp_energy_kwh_100km?: number
  battery_kwh?: number
  electric_range_km?: number
}

export interface SalesMatrixRow {
  config_id: string
  year: number
  scenario: string
  sales: Record<MarketKey, number>
}

export interface RegulationRule {
  market: MarketKey
  marketLabel: string
  regulation: string
  testCycle: TestCycle
  complianceMode: string
  targetType: string
  targetGPerKm: number
  penaltyRate: number
  penaltyCurrency: string
  currencyToUsd: number
  effectiveDate: string
  tradeAllowed: boolean
  poolingAllowed: boolean
  carryForwardAllowed: boolean
}

export interface IhsForecast {
  company: string
  brand: string
  global_model_name: string
  market: MarketKey
  year: number
  powertrain: string
  forecast_sales: number
  estimated_co2_g_km: number
  source_model_name: string
}

export interface ConfigurationContribution {
  configId: string
  modelName: string
  sales: number
  emission: number
  excessCredit: number
}

export interface RecommendedAction {
  type: RecommendationType
  counterparty: string
  market: MarketKey
  estimatedAvailableCredit: number
  coverageRatio: number
  matchReason: string
}

export interface ComplianceResult {
  market: MarketKey
  marketLabel: string
  year: number
  fleetWeightedEmission: number | null
  regulatoryTarget: number
  creditBalance: number
  complianceStatus: ComplianceStatus
  totalSales: number
  penaltyLocalCurrency: number
  penaltyUsd: number
  missingConfigIds: string[]
  missingEmissionConfigIds: string[]
  topDraggers: ConfigurationContribution[]
  recommendedActions: RecommendedAction[]
}
