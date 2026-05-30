import type { MarketKey } from './types'

export type PolicyScalar = string | number | boolean | null
export type PolicyValue = PolicyScalar | PolicyValue[] | { [key: string]: PolicyValue }

export interface StructuredAnnualTarget {
  year_from: number
  year_to: number | null
  target_value: string | number | null
  target_unit: string
  vehicle_class: string
  note: string
}

export interface StructuredPolicyRule {
  rule_schema_version: number
  market: string
  market_label: string
  regulation_name: string
  effective_status: string
  applicable_vehicle_scope: string[]
  test_cycles: {
    primary: string
    fallback: string[]
    conversion_required: boolean
  }
  target_unit: string
  annual_targets: StructuredAnnualTarget[]
  target_formula: Record<string, PolicyValue>
  compliance_calculation: Record<string, PolicyValue>
  penalty_formula: Record<string, PolicyValue>
  flexibilities: Record<string, PolicyValue>
  compliance_path_logic: {
    if_positive: string[]
    if_negative: string[]
  }
  data_quality_requirements: {
    required_fields: string[]
    missing_data_behavior: string
  }
  notes_for_engine: string[]
}

export const structuredPolicyRules = {
  "EU_EEA": {
    "rule_schema_version": 1,
    "market": "EU_EEA",
    "market_label": "欧盟/EEA",
    "regulation_name": "Regulation (EU) 2019/631, as amended by Regulation (EU) 2023/851",
    "effective_status": "active",
    "applicable_vehicle_scope": [
      "passenger_car",
      "light_commercial_vehicle"
    ],
    "test_cycles": {
      "primary": "WLTP",
      "fallback": [

      ],
      "conversion_required": false
    },
    "target_unit": "gCO2_per_km",
    "annual_targets": [
      {
        "year_from": 2025,
        "year_to": 2027,
        "target_value": 93.6,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car",
        "note": "2025-2027 乘用车可按三年平均窗口处理"
      },
      {
        "year_from": 2028,
        "year_to": 2029,
        "target_value": 93.6,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car",
        "note": "年度清算恢复"
      },
      {
        "year_from": 2030,
        "year_to": 2034,
        "target_value": 49.5,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car",
        "note": "较2021基准减排55%"
      },
      {
        "year_from": 2035,
        "year_to": null,
        "target_value": 0.0,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car",
        "note": "2035起100%减排目标"
      },
      {
        "year_from": 2025,
        "year_to": 2027,
        "target_value": 153.9,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_commercial_vehicle",
        "note": "2025-2027 轻型商用车可按三年平均窗口处理"
      },
      {
        "year_from": 2028,
        "year_to": 2029,
        "target_value": 153.9,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_commercial_vehicle",
        "note": "年度清算恢复"
      },
      {
        "year_from": 2030,
        "year_to": 2034,
        "target_value": 90.6,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_commercial_vehicle",
        "note": "较2021基准减排50%"
      },
      {
        "year_from": 2035,
        "year_to": null,
        "target_value": 0.0,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_commercial_vehicle",
        "note": "2035起100%减排目标"
      }
    ],
    "target_formula": {
      "type": "mass_adjusted_co2",
      "expression": "base_target + slope_a * (fleet_avg_mass_kg - reference_mass_kg)",
      "required_vehicle_fields": [
        "curb_weight_kg",
        "wltp_co2_g_km"
      ],
      "parameters": {
        "passenger_car": {
          "a2025": -0.0144,
          "a2030": -0.0076,
          "TM0_2025_kg": 1609.6
        },
        "light_commercial_vehicle": {
          "a2025": 0.0848,
          "a2030": 0.0499,
          "TM0_2025_kg": null
        }
      }
    },
    "compliance_calculation": {
      "fleet_metric": "sales_weighted_average",
      "credit_balance_expression": "(target_value - fleet_weighted_emission) * sales",
      "positive_means": "surplus_credit",
      "negative_means": "deficit"
    },
    "penalty_formula": {
      "type": "excess_emission_premium",
      "expression": "max(0, fleet_weighted_emission - target_value) * penalty_rate * sales",
      "penalty_rate": 95,
      "penalty_unit": "EUR_per_g_per_vehicle",
      "currency": "EUR"
    },
    "flexibilities": {
      "trading_allowed": false,
      "pooling_allowed": true,
      "carry_forward_allowed": false,
      "borrowing_allowed": false,
      "banking_years": null,
      "pooling_scope": "EU_EEA"
    },
    "compliance_path_logic": {
      "if_positive": [
        "keep_buffer",
        "evaluate_credit_value"
      ],
      "if_negative": [
        "optimize_sales_mix",
        "pooling_or_credit_trade_if_allowed",
        "pay_penalty"
      ]
    },
    "data_quality_requirements": {
      "required_fields": [
        "config_id",
        "year",
        "sales",
        "curb_weight_kg",
        "wltp_co2_g_km"
      ],
      "missing_data_behavior": "insufficient_data"
    },
    "notes_for_engine": [
      "如果test_mass_kg缺失，第一版可用curb_weight_kg作为演示fallback。",
      "ZLEV factor先保留为展示字段，后续再接入计算引擎。"
    ]
  },
  "Brazil": {
    "rule_schema_version": 1,
    "market": "BR",
    "market_label": "巴西",
    "regulation_name": "Rota 2030 and Mover Program",
    "effective_status": "active",
    "applicable_vehicle_scope": [
      "light_vehicle",
      "light_commercial_vehicle"
    ],
    "test_cycles": {
      "primary": "ABNT NBR 7024",
      "fallback": [
        "FTP-75_like_city_highway"
      ],
      "conversion_required": true
    },
    "target_unit": "MJ_per_km_and_gCO2e_per_km",
    "annual_targets": [
      {
        "year_from": 2025,
        "year_to": 2026,
        "target_value": null,
        "target_unit": "MJ_per_km",
        "vehicle_class": "light_vehicle",
        "note": "CE1/CE1二/CE1三，按质量公式计算TtW能耗目标"
      },
      {
        "year_from": 2027,
        "year_to": 2031,
        "target_value": null,
        "target_unit": "MJ_per_km",
        "vehicle_class": "light_vehicle",
        "note": "CEM1/CEM1二，按质量公式计算WtW能耗目标"
      },
      {
        "year_from": 2027,
        "year_to": 2031,
        "target_value": null,
        "target_unit": "gCO2e_per_km",
        "vehicle_class": "light_vehicle",
        "note": "ECM1/ECM1二，按质量与ICM计算WtW CO2e目标"
      }
    ],
    "target_formula": {
      "type": "mass_adjusted_energy_and_wtw_co2",
      "expression": "target = constant + mass_coefficient * weighted_average_mass_kg; ECM also multiplies by ICM",
      "required_vehicle_fields": [
        "curb_weight_kg",
        "energy_consumption_mj_km",
        "wtw_co2e_g_km"
      ],
      "parameters": {
        "CE1": {
          "constant": 1.028297,
          "mass_coefficient": 0.000528
        },
        "CE1_2": {
          "constant": 0.790141,
          "mass_coefficient": 0.000801
        },
        "CE1_3": {
          "constant": 0.566827,
          "mass_coefficient": 0.001103
        },
        "CEM1": {
          "constant": 0.621492,
          "mass_coefficient": 0.00072
        },
        "CEM1_2": {
          "constant": 0.344199,
          "mass_coefficient": 0.001009
        },
        "ECM1": {
          "constant_multiplier": "0.621492 * ICM",
          "mass_multiplier": "0.000720 * ICM"
        },
        "ECM1_2": {
          "constant_multiplier": "0.344199 * ICM",
          "mass_multiplier": "0.001009 * ICM"
        }
      }
    },
    "compliance_calculation": {
      "fleet_metric": "sales_weighted_average",
      "credit_balance_expression": "target_energy_or_co2e - fleet_weighted_actual_energy_or_co2e",
      "positive_means": "surplus_credit",
      "negative_means": "deficit"
    },
    "penalty_formula": {
      "type": "progressive_exceedance_penalty",
      "expression": "progressive_tier_rate * sales based on exceedance band",
      "penalty_rate": null,
      "penalty_unit": "BRL_progressive_tier",
      "currency": "BRL"
    },
    "flexibilities": {
      "trading_allowed": null,
      "pooling_allowed": false,
      "carry_forward_allowed": true,
      "borrowing_allowed": false,
      "banking_years": null,
      "pooling_scope": null
    },
    "compliance_path_logic": {
      "if_positive": [
        "keep_buffer",
        "evaluate_credit_value"
      ],
      "if_negative": [
        "optimize_sales_mix",
        "pooling_or_credit_trade_if_allowed",
        "pay_penalty"
      ]
    },
    "data_quality_requirements": {
      "required_fields": [
        "config_id",
        "year",
        "sales",
        "curb_weight_kg",
        "energy_consumption_mj_km",
        "wtw_co2e_g_km",
        "fuel_type"
      ],
      "missing_data_behavior": "insufficient_data"
    },
    "notes_for_engine": [
      "巴西目标是MJ/km和WtW CO2e公式，不是固定g/km。2027起需要ICM能源碳强度参数。"
    ]
  },
  "Mexico": {
    "rule_schema_version": 1,
    "market": "MX",
    "market_label": "墨西哥",
    "regulation_name": "NOM-163-SEMARNAT-SCFI-2023",
    "effective_status": "active",
    "applicable_vehicle_scope": [
      "light_duty_vehicle_gvwr_le_3857kg"
    ],
    "test_cycles": {
      "primary": "FTP-75/HFET",
      "fallback": [

      ],
      "conversion_required": true
    },
    "target_unit": "gCO2_per_km",
    "annual_targets": [
      {
        "year_from": 2025,
        "year_to": 2025,
        "target_value": 100.114,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car_small_sombra",
        "note": "乘用车小Sombra锚点A"
      },
      {
        "year_from": 2025,
        "year_to": 2025,
        "target_value": 133.942,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car_large_sombra",
        "note": "乘用车大Sombra锚点B"
      },
      {
        "year_from": 2025,
        "year_to": 2025,
        "target_value": 122.7406,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_truck_curve_A",
        "note": "轻卡曲线A锚点"
      },
      {
        "year_from": 2025,
        "year_to": 2025,
        "target_value": 204.5973,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_truck_curve_B",
        "note": "轻卡曲线B锚点"
      },
      {
        "year_from": 2025,
        "year_to": 2025,
        "target_value": 159.0671,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_truck_curve_E",
        "note": "轻卡曲线E锚点"
      },
      {
        "year_from": 2025,
        "year_to": 2025,
        "target_value": 223.0719,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_truck_curve_F",
        "note": "轻卡曲线F锚点"
      },
      {
        "year_from": 2026,
        "year_to": 2026,
        "target_value": 95.633,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car_small_sombra",
        "note": "乘用车小Sombra锚点A"
      },
      {
        "year_from": 2026,
        "year_to": 2026,
        "target_value": 127.979,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car_large_sombra",
        "note": "乘用车大Sombra锚点B"
      },
      {
        "year_from": 2026,
        "year_to": 2026,
        "target_value": 117.1255,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_truck_curve_A",
        "note": "轻卡曲线A锚点"
      },
      {
        "year_from": 2026,
        "year_to": 2026,
        "target_value": 195.3716,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_truck_curve_B",
        "note": "轻卡曲线B锚点"
      },
      {
        "year_from": 2026,
        "year_to": 2026,
        "target_value": 159.0671,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_truck_curve_E",
        "note": "轻卡曲线E锚点"
      },
      {
        "year_from": 2026,
        "year_to": 2026,
        "target_value": 223.0719,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_truck_curve_F",
        "note": "轻卡曲线F锚点"
      },
      {
        "year_from": 2027,
        "year_to": 2027,
        "target_value": 85.004,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car_small_sombra",
        "note": "乘用车小Sombra锚点A"
      },
      {
        "year_from": 2027,
        "year_to": 2027,
        "target_value": 116.693,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car_large_sombra",
        "note": "乘用车大Sombra锚点B"
      },
      {
        "year_from": 2027,
        "year_to": 2027,
        "target_value": 104.1418,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_truck_curve_A",
        "note": "轻卡曲线A锚点"
      },
      {
        "year_from": 2027,
        "year_to": 2027,
        "target_value": 180.819,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_truck_curve_B",
        "note": "轻卡曲线B锚点"
      },
      {
        "year_from": 2027,
        "year_to": 2027,
        "target_value": 145.4008,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_truck_curve_E",
        "note": "轻卡曲线E锚点"
      },
      {
        "year_from": 2027,
        "year_to": 2027,
        "target_value": 208.1593,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_truck_curve_F",
        "note": "轻卡曲线F锚点"
      }
    ],
    "target_formula": {
      "type": "footprint_sombra_weighted_corporate_average",
      "expression": "PCPM = sum(sales_i * target_emission_by_sombra_i) / total_sales",
      "required_vehicle_fields": [
        "vehicle_footprint_sombra_m2",
        "ftp_co2_g_km",
        "hfet_co2_g_km"
      ],
      "parameters": {
        "passenger_car": {
          "2025": {
            "A": 100.114,
            "B": 133.942,
            "C": 24.2718,
            "D": 10.551
          },
          "2026": {
            "A": 95.633,
            "B": 127.979,
            "C": 23.2152,
            "D": 9.9695
          },
          "2027": {
            "A": 85.004,
            "B": 116.693,
            "C": 22.7405,
            "D": 1.0911
          }
        },
        "light_truck": {
          "2025": {
            "A": 122.7406,
            "B": 204.5973,
            "E": 159.0671,
            "F": 223.0719
          },
          "2026": {
            "A": 117.1255,
            "B": 195.3716,
            "E": 159.0671,
            "F": 223.0719
          },
          "2027": {
            "A": 104.1418,
            "B": 180.819,
            "E": 145.4008,
            "F": 208.1593
          }
        }
      }
    },
    "compliance_calculation": {
      "fleet_metric": "sales_weighted_average",
      "credit_balance_expression": "(PCPM - PCPO) * sales",
      "positive_means": "surplus_credit",
      "negative_means": "deficit"
    },
    "penalty_formula": {
      "type": "compensatory_contribution",
      "expression": "deficit_tCO2 * compensation_cost_per_tCO2 * deficit_vehicle_count",
      "penalty_rate": null,
      "penalty_unit": "MXN_per_tCO2_pending",
      "currency": "MXN"
    },
    "flexibilities": {
      "trading_allowed": true,
      "pooling_allowed": false,
      "carry_forward_allowed": true,
      "borrowing_allowed": false,
      "banking_years": null,
      "pooling_scope": null
    },
    "compliance_path_logic": {
      "if_positive": [
        "keep_buffer",
        "evaluate_credit_value"
      ],
      "if_negative": [
        "optimize_sales_mix",
        "pooling_or_credit_trade_if_allowed",
        "pay_penalty"
      ]
    },
    "data_quality_requirements": {
      "required_fields": [
        "config_id",
        "year",
        "sales",
        "vehicle_footprint_sombra_m2",
        "ftp_co2_g_km",
        "hfet_co2_g_km"
      ],
      "missing_data_behavior": "insufficient_data"
    },
    "notes_for_engine": [
      "墨西哥没有统一g/km目标；必须按车型Sombra曲线先算单车目标，再聚合为PCPM。"
    ]
  },
  "Australia": {
    "rule_schema_version": 1,
    "market": "AU",
    "market_label": "澳大利亚",
    "regulation_name": "New Vehicle Efficiency Standard (NVES)",
    "effective_status": "active",
    "applicable_vehicle_scope": [
      "type_1_passenger_light_suv",
      "type_2_light_commercial_heavy_4wd"
    ],
    "test_cycles": {
      "primary": "NEDC",
      "fallback": [
        "WLTP_with_approved_conversion"
      ],
      "conversion_required": true
    },
    "target_unit": "gCO2_per_km",
    "annual_targets": [
      {
        "year_from": 2025,
        "year_to": 2025,
        "target_value": 141,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "type_1",
        "note": "headline limit, NEDC basis"
      },
      {
        "year_from": 2025,
        "year_to": 2025,
        "target_value": 210,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "type_2",
        "note": "headline limit, NEDC basis"
      },
      {
        "year_from": 2026,
        "year_to": 2026,
        "target_value": 117,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "type_1",
        "note": "headline limit, NEDC basis"
      },
      {
        "year_from": 2026,
        "year_to": 2026,
        "target_value": 180,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "type_2",
        "note": "headline limit, NEDC basis"
      },
      {
        "year_from": 2027,
        "year_to": 2027,
        "target_value": 92,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "type_1",
        "note": "headline limit, NEDC basis"
      },
      {
        "year_from": 2027,
        "year_to": 2027,
        "target_value": 150,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "type_2",
        "note": "headline limit, NEDC basis"
      },
      {
        "year_from": 2028,
        "year_to": 2028,
        "target_value": 68,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "type_1",
        "note": "headline limit, NEDC basis"
      },
      {
        "year_from": 2028,
        "year_to": 2028,
        "target_value": 122,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "type_2",
        "note": "headline limit, NEDC basis"
      },
      {
        "year_from": 2029,
        "year_to": 2029,
        "target_value": 58,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "type_1",
        "note": "headline limit, NEDC basis"
      },
      {
        "year_from": 2029,
        "year_to": 2029,
        "target_value": 110,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "type_2",
        "note": "headline limit, NEDC basis"
      }
    ],
    "target_formula": {
      "type": "mass_adjusted_co2",
      "expression": "headline_limit + mass_adjustment_factor * (miro_kg - reference_miro_kg)",
      "required_vehicle_fields": [
        "nves_vehicle_type",
        "curb_weight_kg",
        "nedc_co2_g_km"
      ],
      "parameters": {
        "2025": {
          "type_1": {
            "mass_adjustment_factor": 0.0663,
            "reference_miro_kg": 1723
          },
          "type_2": {
            "mass_adjustment_factor": 0.0324,
            "reference_miro_kg": 2155
          }
        }
      }
    },
    "compliance_calculation": {
      "fleet_metric": "sales_weighted_average",
      "credit_balance_expression": "(vehicle_target_g_km - nedc_co2_g_km) * sales",
      "positive_means": "surplus_credit",
      "negative_means": "deficit"
    },
    "penalty_formula": {
      "type": "civil_penalty_for_final_debit",
      "expression": "max(0, -net_credit_balance) * penalty_rate",
      "penalty_rate": 100,
      "penalty_unit": "AUD_per_g_per_vehicle",
      "currency": "AUD"
    },
    "flexibilities": {
      "trading_allowed": true,
      "pooling_allowed": false,
      "carry_forward_allowed": true,
      "borrowing_allowed": true,
      "banking_years": 3,
      "pooling_scope": null
    },
    "compliance_path_logic": {
      "if_positive": [
        "keep_buffer",
        "evaluate_credit_value"
      ],
      "if_negative": [
        "optimize_sales_mix",
        "pooling_or_credit_trade_if_allowed",
        "pay_penalty"
      ]
    },
    "data_quality_requirements": {
      "required_fields": [
        "config_id",
        "year",
        "sales",
        "nves_vehicle_type",
        "curb_weight_kg",
        "nedc_co2_g_km"
      ],
      "missing_data_behavior": "insufficient_data"
    },
    "notes_for_engine": [
      "WLTP车型需先按澳洲批准转换程序折算到NVES申报口径。",
      "2026以后质量修正参数需按后续年度表继续补齐。"
    ]
  },
  "UK": {
    "rule_schema_version": 1,
    "market": "UK",
    "market_label": "英国",
    "regulation_name": "The Vehicle Emissions Trading Schemes Order 2023 and 2025 amendments",
    "effective_status": "active",
    "applicable_vehicle_scope": [
      "passenger_car",
      "van"
    ],
    "test_cycles": {
      "primary": "WLTP",
      "fallback": [

      ],
      "conversion_required": false
    },
    "target_unit": "zev_share_percent",
    "annual_targets": [
      {
        "year_from": 2024,
        "year_to": 2024,
        "target_value": 22,
        "target_unit": "percent",
        "vehicle_class": "passenger_car",
        "note": "ZEV sales mandate"
      },
      {
        "year_from": 2024,
        "year_to": 2024,
        "target_value": 10,
        "target_unit": "percent",
        "vehicle_class": "van",
        "note": "ZEV sales mandate"
      },
      {
        "year_from": 2025,
        "year_to": 2025,
        "target_value": 28,
        "target_unit": "percent",
        "vehicle_class": "passenger_car",
        "note": "ZEV sales mandate"
      },
      {
        "year_from": 2025,
        "year_to": 2025,
        "target_value": 19,
        "target_unit": "percent",
        "vehicle_class": "van",
        "note": "ZEV sales mandate"
      },
      {
        "year_from": 2026,
        "year_to": 2026,
        "target_value": 33,
        "target_unit": "percent",
        "vehicle_class": "passenger_car",
        "note": "ZEV sales mandate"
      },
      {
        "year_from": 2026,
        "year_to": 2026,
        "target_value": 28,
        "target_unit": "percent",
        "vehicle_class": "van",
        "note": "ZEV sales mandate"
      },
      {
        "year_from": 2027,
        "year_to": 2027,
        "target_value": 38,
        "target_unit": "percent",
        "vehicle_class": "passenger_car",
        "note": "ZEV sales mandate"
      },
      {
        "year_from": 2027,
        "year_to": 2027,
        "target_value": 38,
        "target_unit": "percent",
        "vehicle_class": "van",
        "note": "ZEV sales mandate"
      },
      {
        "year_from": 2028,
        "year_to": 2028,
        "target_value": 52,
        "target_unit": "percent",
        "vehicle_class": "passenger_car",
        "note": "ZEV sales mandate"
      },
      {
        "year_from": 2028,
        "year_to": 2028,
        "target_value": 51,
        "target_unit": "percent",
        "vehicle_class": "van",
        "note": "ZEV sales mandate"
      },
      {
        "year_from": 2029,
        "year_to": 2029,
        "target_value": 66,
        "target_unit": "percent",
        "vehicle_class": "passenger_car",
        "note": "ZEV sales mandate"
      },
      {
        "year_from": 2029,
        "year_to": 2029,
        "target_value": 61,
        "target_unit": "percent",
        "vehicle_class": "van",
        "note": "ZEV sales mandate"
      },
      {
        "year_from": 2030,
        "year_to": 2030,
        "target_value": 80,
        "target_unit": "percent",
        "vehicle_class": "passenger_car",
        "note": "ZEV sales mandate"
      },
      {
        "year_from": 2030,
        "year_to": 2030,
        "target_value": 70,
        "target_unit": "percent",
        "vehicle_class": "van",
        "note": "ZEV sales mandate"
      },
      {
        "year_from": 2035,
        "year_to": null,
        "target_value": 100,
        "target_unit": "percent",
        "vehicle_class": "passenger_car",
        "note": "100% ZEV"
      },
      {
        "year_from": 2035,
        "year_to": null,
        "target_value": 100,
        "target_unit": "percent",
        "vehicle_class": "van",
        "note": "100% ZEV"
      }
    ],
    "target_formula": {
      "type": "zev_share_and_non_zev_co2_baseline",
      "expression": "zev_sales / total_sales >= target_value",
      "required_vehicle_fields": [
        "powertrain",
        "wltp_co2_g_km"
      ],
      "parameters": {
        "non_zev_co2_basis": "manufacturer_2021_baseline"
      }
    },
    "compliance_calculation": {
      "fleet_metric": "sales_weighted_average",
      "credit_balance_expression": "(actual_zev_sales - required_zev_sales)",
      "positive_means": "surplus_credit",
      "negative_means": "deficit"
    },
    "penalty_formula": {
      "type": "zev_credit_shortfall",
      "expression": "zev_credit_shortfall * penalty_rate",
      "penalty_rate": 15000,
      "penalty_unit": "GBP_per_missing_car_ZEV_credit",
      "currency": "GBP"
    },
    "flexibilities": {
      "trading_allowed": true,
      "pooling_allowed": true,
      "carry_forward_allowed": true,
      "borrowing_allowed": true,
      "banking_years": null,
      "pooling_scope": "UK_scheme"
    },
    "compliance_path_logic": {
      "if_positive": [
        "keep_buffer",
        "evaluate_credit_value"
      ],
      "if_negative": [
        "optimize_sales_mix",
        "pooling_or_credit_trade_if_allowed",
        "pay_penalty"
      ]
    },
    "data_quality_requirements": {
      "required_fields": [
        "config_id",
        "year",
        "sales",
        "vehicle_class",
        "powertrain",
        "wltp_co2_g_km"
      ],
      "missing_data_behavior": "insufficient_data"
    },
    "notes_for_engine": [
      "英国主目标是ZEV销量占比，不是单一g/km目标；van缺口罚款2024为9000 GBP，2025起为18000 GBP。"
    ]
  },
  "Saudi": {
    "rule_schema_version": 1,
    "market": "SA",
    "market_label": "沙特阿拉伯",
    "regulation_name": "SASO 2864 Saudi Corporate Average Fuel Economy Standard",
    "effective_status": "active",
    "applicable_vehicle_scope": [
      "new_light_duty_vehicle",
      "used_import_light_duty_vehicle_gvwr_lt_3500kg"
    ],
    "test_cycles": {
      "primary": "FTP-75/HWFET",
      "fallback": [
        "NEDC_conversion_for_legacy_data"
      ],
      "conversion_required": true
    },
    "target_unit": "km_per_liter",
    "annual_targets": [
      {
        "year_from": 2024,
        "year_to": 2024,
        "target_value": 21.03611064,
        "target_unit": "km_per_liter",
        "vehicle_class": "passenger_car_curve_upper_limit_a",
        "note": "乘用车footprint曲线燃油经济性上限a"
      },
      {
        "year_from": 2024,
        "year_to": 2024,
        "target_value": 15.73882005,
        "target_unit": "km_per_liter",
        "vehicle_class": "passenger_car_curve_lower_limit_b",
        "note": "乘用车footprint曲线燃油经济性下限b"
      },
      {
        "year_from": 2024,
        "year_to": 2024,
        "target_value": 16.88245662,
        "target_unit": "km_per_liter",
        "vehicle_class": "light_truck_curve_upper_limit_a",
        "note": "轻卡footprint曲线燃油经济性上限a"
      },
      {
        "year_from": 2024,
        "year_to": 2024,
        "target_value": 10.89643322,
        "target_unit": "km_per_liter",
        "vehicle_class": "light_truck_curve_lower_limit_b",
        "note": "轻卡footprint曲线燃油经济性下限b"
      },
      {
        "year_from": 2025,
        "year_to": 2025,
        "target_value": 21.35921986,
        "target_unit": "km_per_liter",
        "vehicle_class": "passenger_car_curve_upper_limit_a",
        "note": "乘用车footprint曲线燃油经济性上限a"
      },
      {
        "year_from": 2025,
        "year_to": 2025,
        "target_value": 15.98115196,
        "target_unit": "km_per_liter",
        "vehicle_class": "passenger_car_curve_lower_limit_b",
        "note": "乘用车footprint曲线燃油经济性下限b"
      },
      {
        "year_from": 2025,
        "year_to": 2025,
        "target_value": 17.13754285,
        "target_unit": "km_per_liter",
        "vehicle_class": "light_truck_curve_upper_limit_a",
        "note": "轻卡footprint曲线燃油经济性上限a"
      },
      {
        "year_from": 2025,
        "year_to": 2025,
        "target_value": 11.06223927,
        "target_unit": "km_per_liter",
        "vehicle_class": "light_truck_curve_lower_limit_b",
        "note": "轻卡footprint曲线燃油经济性下限b"
      },
      {
        "year_from": 2026,
        "year_to": 2026,
        "target_value": 22.62189667,
        "target_unit": "km_per_liter",
        "vehicle_class": "passenger_car_curve_upper_limit_a",
        "note": "乘用车footprint曲线燃油经济性上限a"
      },
      {
        "year_from": 2026,
        "year_to": 2026,
        "target_value": 16.91646812,
        "target_unit": "km_per_liter",
        "vehicle_class": "passenger_car_curve_lower_limit_b",
        "note": "乘用车footprint曲线燃油经济性下限b"
      },
      {
        "year_from": 2026,
        "year_to": 2026,
        "target_value": 18.61704295,
        "target_unit": "km_per_liter",
        "vehicle_class": "light_truck_curve_upper_limit_a",
        "note": "轻卡footprint曲线燃油经济性上限a"
      },
      {
        "year_from": 2026,
        "year_to": 2026,
        "target_value": 11.17702807,
        "target_unit": "km_per_liter",
        "vehicle_class": "light_truck_curve_lower_limit_b",
        "note": "轻卡footprint曲线燃油经济性下限b"
      },
      {
        "year_from": 2027,
        "year_to": 2027,
        "target_value": 23.68475594,
        "target_unit": "km_per_liter",
        "vehicle_class": "passenger_car_curve_upper_limit_a",
        "note": "乘用车footprint曲线燃油经济性上限a"
      },
      {
        "year_from": 2027,
        "year_to": 2027,
        "target_value": 17.70298398,
        "target_unit": "km_per_liter",
        "vehicle_class": "passenger_car_curve_lower_limit_b",
        "note": "乘用车footprint曲线燃油经济性下限b"
      },
      {
        "year_from": 2027,
        "year_to": 2027,
        "target_value": 19.50984473,
        "target_unit": "km_per_liter",
        "vehicle_class": "light_truck_curve_upper_limit_a",
        "note": "轻卡footprint曲线燃油经济性上限a"
      },
      {
        "year_from": 2027,
        "year_to": 2027,
        "target_value": 11.70420627,
        "target_unit": "km_per_liter",
        "vehicle_class": "light_truck_curve_lower_limit_b",
        "note": "轻卡footprint曲线燃油经济性下限b"
      },
      {
        "year_from": 2028,
        "year_to": 2028,
        "target_value": 24.79438102,
        "target_unit": "km_per_liter",
        "vehicle_class": "passenger_car_curve_upper_limit_a",
        "note": "乘用车footprint曲线燃油经济性上限a"
      },
      {
        "year_from": 2028,
        "year_to": 2028,
        "target_value": 18.52776277,
        "target_unit": "km_per_liter",
        "vehicle_class": "passenger_car_curve_lower_limit_b",
        "note": "乘用车footprint曲线燃油经济性下限b"
      },
      {
        "year_from": 2028,
        "year_to": 2028,
        "target_value": 20.44516089,
        "target_unit": "km_per_liter",
        "vehicle_class": "light_truck_curve_upper_limit_a",
        "note": "轻卡footprint曲线燃油经济性上限a"
      },
      {
        "year_from": 2028,
        "year_to": 2028,
        "target_value": 12.25689309,
        "target_unit": "km_per_liter",
        "vehicle_class": "light_truck_curve_lower_limit_b",
        "note": "轻卡footprint曲线燃油经济性下限b"
      }
    ],
    "target_formula": {
      "type": "footprint_based_fuel_economy",
      "expression": "target_fe = curve(footprint_m2); fleet_target = sales_weighted_harmonic_average(target_fe_i)",
      "required_vehicle_fields": [
        "vehicle_class",
        "footprint_m2",
        "fuel_economy_km_l"
      ],
      "parameters": {
        "passenger_car": {
          "2024": {
            "a": 21.03611064,
            "b": 15.73882005,
            "c": 0.01146919,
            "d": 0.00381048
          },
          "2025": {
            "a": 21.35921986,
            "b": 15.98115196,
            "c": 0.01131728,
            "d": 0.00373991
          },
          "2026": {
            "a": 22.62189667,
            "b": 16.91646812,
            "c": 0.01070204,
            "d": 0.00344119
          },
          "2027": {
            "a": 23.68475594,
            "b": 17.70298398,
            "c": 0.01023619,
            "d": 0.0032342
          },
          "2028": {
            "a": 24.79438102,
            "b": 18.52776277,
            "c": 0.00979059,
            "d": 0.00303427
          }
        },
        "light_truck": {
          "2024": {
            "a": 16.88245662,
            "b": 10.89643322
          },
          "2025": {
            "a": 17.13754285,
            "b": 11.06223927
          },
          "2026": {
            "a": 18.61704295,
            "b": 11.17702807
          },
          "2027": {
            "a": 19.50984473,
            "b": 11.70420627
          },
          "2028": {
            "a": 20.44516089,
            "b": 12.25689309
          }
        }
      }
    },
    "compliance_calculation": {
      "fleet_metric": "sales_weighted_average",
      "credit_balance_expression": "fleet_actual_fuel_economy - fleet_target_fuel_economy",
      "positive_means": "surplus_credit",
      "negative_means": "deficit"
    },
    "penalty_formula": {
      "type": "performance_premium_or_enforcement_action",
      "expression": "pending_rate_table",
      "penalty_rate": null,
      "penalty_unit": null,
      "currency": "SAR"
    },
    "flexibilities": {
      "trading_allowed": true,
      "pooling_allowed": false,
      "carry_forward_allowed": true,
      "borrowing_allowed": false,
      "banking_years": null,
      "pooling_scope": null
    },
    "compliance_path_logic": {
      "if_positive": [
        "keep_buffer",
        "evaluate_credit_value"
      ],
      "if_negative": [
        "optimize_sales_mix",
        "pooling_or_credit_trade_if_allowed",
        "pay_penalty"
      ]
    },
    "data_quality_requirements": {
      "required_fields": [
        "config_id",
        "year",
        "sales",
        "vehicle_class",
        "footprint_m2",
        "fuel_economy_km_l"
      ],
      "missing_data_behavior": "insufficient_data"
    },
    "notes_for_engine": [
      "沙特目标是km/L，数值越高越好；合规计算需要用调和平均，不能按CO2差值直接相减。"
    ]
  },
  "Turkey": {
    "rule_schema_version": 1,
    "market": "TR",
    "market_label": "土耳其",
    "regulation_name": "Adoption of EU CO2 Regulations",
    "effective_status": "source_insufficient_for_formal_calculation",
    "applicable_vehicle_scope": [
      "passenger_car",
      "light_commercial_vehicle"
    ],
    "test_cycles": {
      "primary": "WLTP",
      "fallback": [

      ],
      "conversion_required": false
    },
    "target_unit": "gCO2_per_km",
    "annual_targets": [
      {
        "year_from": 2025,
        "year_to": null,
        "target_value": null,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car",
        "note": "本地源文件未给出土耳其国内CO2年度目标表"
      },
      {
        "year_from": 2025,
        "year_to": null,
        "target_value": null,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_commercial_vehicle",
        "note": "本地源文件未给出土耳其国内CO2年度目标表"
      }
    ],
    "target_formula": {
      "type": "pending_domestic_rule",
      "expression": null,
      "required_vehicle_fields": [
        "curb_weight_kg",
        "wltp_co2_g_km"
      ],
      "parameters": {
        "domestic_implementing_regulation": "pending"
      }
    },
    "compliance_calculation": {
      "fleet_metric": "sales_weighted_average",
      "credit_balance_expression": "(target_value - fleet_weighted_emission) * sales",
      "positive_means": "surplus_credit",
      "negative_means": "deficit"
    },
    "penalty_formula": {
      "type": "pending_domestic_rule",
      "expression": null,
      "penalty_rate": null,
      "penalty_unit": null,
      "currency": "TRY"
    },
    "flexibilities": {
      "trading_allowed": null,
      "pooling_allowed": null,
      "carry_forward_allowed": null,
      "borrowing_allowed": null,
      "banking_years": null,
      "pooling_scope": null
    },
    "compliance_path_logic": {
      "if_positive": [
        "display_only"
      ],
      "if_negative": [
        "do_not_calculate_until_domestic_rule_available"
      ]
    },
    "data_quality_requirements": {
      "required_fields": [
        "config_id",
        "year",
        "sales",
        "curb_weight_kg",
        "wltp_co2_g_km"
      ],
      "missing_data_behavior": "insufficient_data"
    },
    "notes_for_engine": [
      "当前本地文件只支撑土欧协同背景，不支撑正式计算；不要默认套用欧盟目标。"
    ]
  },
  "Chile": {
    "rule_schema_version": 1,
    "market": "CL",
    "market_label": "智利",
    "regulation_name": "Ley 21.305 Energy Efficiency Law",
    "effective_status": "framework_active_target_resolution_required",
    "applicable_vehicle_scope": [
      "light_vehicle",
      "medium_vehicle",
      "heavy_vehicle"
    ],
    "test_cycles": {
      "primary": "WLTC",
      "fallback": [

      ],
      "conversion_required": true
    },
    "target_unit": "km_per_liter_gasoline_equivalent",
    "annual_targets": [
      {
        "year_from": 2027,
        "year_to": null,
        "target_value": null,
        "target_unit": "km_per_liter_gasoline_equivalent",
        "vehicle_class": "light_medium_heavy_vehicle",
        "note": "具体年度目标表需接入后续执行决议"
      }
    ],
    "target_formula": {
      "type": "sales_weighted_energy_efficiency",
      "expression": "fleet_average_energy_efficiency >= target_value_set_by_vehicle_category_resolution",
      "required_vehicle_fields": [
        "vehicle_class",
        "fuel_consumption_or_energy_efficiency",
        "sales"
      ],
      "parameters": {
        "target_resolution": "pending"
      }
    },
    "compliance_calculation": {
      "fleet_metric": "sales_weighted_average",
      "credit_balance_expression": "fleet_actual_energy_efficiency - target_energy_efficiency",
      "positive_means": "above_target_efficiency",
      "negative_means": "below_target_efficiency"
    },
    "penalty_formula": {
      "type": "energy_efficiency_shortfall_fine",
      "expression": "shortfall_in_0_1_km_per_liter_units * 0.2_UF * sales",
      "penalty_rate": 0.2,
      "penalty_unit": "UF_per_0_1_km_per_liter_shortfall_per_vehicle",
      "currency": "UF"
    },
    "flexibilities": {
      "trading_allowed": null,
      "pooling_allowed": false,
      "carry_forward_allowed": true,
      "borrowing_allowed": false,
      "banking_years": null,
      "pooling_scope": null
    },
    "compliance_path_logic": {
      "if_positive": [
        "keep_buffer",
        "evaluate_credit_value"
      ],
      "if_negative": [
        "optimize_sales_mix",
        "pooling_or_credit_trade_if_allowed",
        "pay_penalty"
      ]
    },
    "data_quality_requirements": {
      "required_fields": [
        "config_id",
        "year",
        "sales",
        "vehicle_class",
        "fuel_consumption_or_energy_efficiency"
      ],
      "missing_data_behavior": "insufficient_data"
    },
    "notes_for_engine": [
      "当前本地源文件为授权法，未包含完整年度目标数值表；目标决议补齐后才能正式计算。"
    ]
  },
  "India": {
    "rule_schema_version": 1,
    "market": "IN",
    "market_label": "印度",
    "regulation_name": "CAFE Standards under S.O. 1072(E) and S.O. 5020(E)",
    "effective_status": "active",
    "applicable_vehicle_scope": [
      "passenger_car"
    ],
    "test_cycles": {
      "primary": "MIDC",
      "fallback": [

      ],
      "conversion_required": true
    },
    "target_unit": "L_per_100km_petrol_equivalent",
    "annual_targets": [
      {
        "year_from": 2022,
        "year_to": null,
        "target_value": null,
        "target_unit": "L_per_100km",
        "vehicle_class": "passenger_car",
        "note": "0.002 * (fleet_average_mass_kg - 1082) + 4.7694"
      }
    ],
    "target_formula": {
      "type": "mass_adjusted_fuel_consumption",
      "expression": "0.002 * (fleet_average_mass_kg - 1082) + 4.7694",
      "required_vehicle_fields": [
        "curb_weight_kg",
        "midc_co2_g_km",
        "fuel_type"
      ],
      "parameters": {
        "mass_coefficient": 0.002,
        "reference_mass_kg": 1082,
        "constant": 4.7694,
        "co2_to_fuel_conversion": {
          "petrol": 0.04217,
          "diesel": 0.03776,
          "lpg": 0.0615,
          "cng": 0.03647
        }
      }
    },
    "compliance_calculation": {
      "fleet_metric": "sales_weighted_average",
      "credit_balance_expression": "target_fuel_consumption - fleet_average_actual_fuel_consumption",
      "positive_means": "below_target_consumption",
      "negative_means": "above_target_consumption"
    },
    "penalty_formula": {
      "type": "administrative_penalty",
      "expression": "pending_execution_penalty_document",
      "penalty_rate": null,
      "penalty_unit": null,
      "currency": "INR"
    },
    "flexibilities": {
      "trading_allowed": false,
      "pooling_allowed": false,
      "carry_forward_allowed": false,
      "borrowing_allowed": false,
      "banking_years": null,
      "pooling_scope": null
    },
    "compliance_path_logic": {
      "if_positive": [
        "keep_buffer",
        "optimize_future_mix"
      ],
      "if_negative": [
        "optimize_sales_mix",
        "improve_efficiency",
        "pay_penalty_if_applicable"
      ]
    },
    "data_quality_requirements": {
      "required_fields": [
        "config_id",
        "year",
        "sales",
        "curb_weight_kg",
        "midc_co2_g_km",
        "fuel_type"
      ],
      "missing_data_behavior": "insufficient_data"
    },
    "notes_for_engine": [
      "印度目标是质量修正L/100km，不是固定g/km；不同燃料需先按法规系数折算。"
    ]
  },
  "NZ": {
    "rule_schema_version": 1,
    "market": "NZ",
    "market_label": "新西兰",
    "regulation_name": "Clean Car Standard",
    "effective_status": "active",
    "applicable_vehicle_scope": [
      "type_a_passenger_and_suv",
      "type_b_light_commercial"
    ],
    "test_cycles": {
      "primary": "WLTP/3p-WLTP",
      "fallback": [

      ],
      "conversion_required": false
    },
    "target_unit": "gCO2_per_km",
    "annual_targets": [
      {
        "year_from": 2025,
        "year_to": 2025,
        "target_value": 112.6,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "type_a",
        "note": "Type A passenger/SUV target"
      },
      {
        "year_from": 2025,
        "year_to": 2025,
        "target_value": 223,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "type_b",
        "note": "Type B light commercial target"
      },
      {
        "year_from": 2026,
        "year_to": 2026,
        "target_value": 108,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "type_a",
        "note": "Type A passenger/SUV target"
      },
      {
        "year_from": 2026,
        "year_to": 2026,
        "target_value": 207,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "type_b",
        "note": "Type B light commercial target"
      },
      {
        "year_from": 2027,
        "year_to": 2027,
        "target_value": 103,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "type_a",
        "note": "Type A passenger/SUV target"
      },
      {
        "year_from": 2027,
        "year_to": 2027,
        "target_value": 175,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "type_b",
        "note": "Type B light commercial target"
      },
      {
        "year_from": 2028,
        "year_to": 2028,
        "target_value": 76,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "type_a",
        "note": "Type A passenger/SUV target"
      },
      {
        "year_from": 2028,
        "year_to": 2028,
        "target_value": 144,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "type_b",
        "note": "Type B light commercial target"
      },
      {
        "year_from": 2029,
        "year_to": 2029,
        "target_value": 65,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "type_a",
        "note": "Type A passenger/SUV target"
      },
      {
        "year_from": 2029,
        "year_to": 2029,
        "target_value": 131,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "type_b",
        "note": "Type B light commercial target"
      }
    ],
    "target_formula": {
      "type": "weight_adjusted_co2",
      "expression": "annual_target + slope_l * (vehicle_weight_kg - reference_weight_kg)",
      "required_vehicle_fields": [
        "curb_weight_kg",
        "wltp_co2_g_km"
      ],
      "parameters": {
        "type_a": {
          "2025_slope_l": 0.0457,
          "2026_slope_l": 0.0343,
          "weight_bounds_kg": "1200-2000"
        },
        "type_b": {
          "weight_bounds_kg": "1600-2300"
        }
      }
    },
    "compliance_calculation": {
      "fleet_metric": "sales_weighted_average",
      "credit_balance_expression": "(target_value - fleet_weighted_emission) * sales",
      "positive_means": "surplus_credit",
      "negative_means": "deficit"
    },
    "penalty_formula": {
      "type": "fleet_or_pay_as_you_go_charge",
      "expression": "max(0, fleet_weighted_emission - target_value) * penalty_rate * sales",
      "penalty_rate": 67.5,
      "penalty_unit": "NZD_per_g_per_vehicle_for_new_fleet_average",
      "currency": "NZD"
    },
    "flexibilities": {
      "trading_allowed": true,
      "pooling_allowed": false,
      "carry_forward_allowed": true,
      "borrowing_allowed": true,
      "banking_years": 4,
      "pooling_scope": null
    },
    "compliance_path_logic": {
      "if_positive": [
        "keep_buffer",
        "evaluate_credit_value"
      ],
      "if_negative": [
        "optimize_sales_mix",
        "pooling_or_credit_trade_if_allowed",
        "pay_penalty"
      ]
    },
    "data_quality_requirements": {
      "required_fields": [
        "config_id",
        "year",
        "sales",
        "vehicle_class",
        "curb_weight_kg",
        "wltp_co2_g_km"
      ],
      "missing_data_behavior": "insufficient_data"
    },
    "notes_for_engine": [
      "罚款费率按申报方式和新旧车账户不同而变化，第一版默认展示新车fleet average口径。"
    ]
  },
  "Japan": {
    "rule_schema_version": 1,
    "market": "JP",
    "market_label": "日本",
    "regulation_name": "Top Runner Program Fuel Economy Standards",
    "effective_status": "active",
    "applicable_vehicle_scope": [
      "passenger_car",
      "light_commercial_vehicle"
    ],
    "test_cycles": {
      "primary": "WLTC / 3P-WLTP",
      "fallback": [

      ],
      "conversion_required": false
    },
    "target_unit": "km_per_liter",
    "annual_targets": [
      {
        "year_from": 2030,
        "year_to": 2030,
        "target_value": 25.4,
        "target_unit": "km_per_liter",
        "vehicle_class": "passenger_car",
        "note": "乘用车2030平均目标"
      },
      {
        "year_from": 2022,
        "year_to": null,
        "target_value": "16.9-28.1",
        "target_unit": "km_per_liter",
        "vehicle_class": "light_commercial_vehicle_passenger_derived",
        "note": "按重量级别取值"
      },
      {
        "year_from": 2022,
        "year_to": null,
        "target_value": "10.2-21.0",
        "target_unit": "km_per_liter",
        "vehicle_class": "light_commercial_vehicle_van_truck",
        "note": "按重量级别取值"
      }
    ],
    "target_formula": {
      "type": "top_runner_weight_class_harmonic_average",
      "expression": "fleet_harmonic_average_fuel_economy >= sales_weighted_target_by_weight_class",
      "required_vehicle_fields": [
        "vehicle_weight_class_kg",
        "wltc_fuel_economy_km_l"
      ],
      "parameters": {
        "passenger_car_2030_target_km_l": 25.4,
        "lcv_passenger_derived_range_km_l": "16.9-28.1",
        "lcv_van_truck_range_km_l": "10.2-21.0"
      }
    },
    "compliance_calculation": {
      "fleet_metric": "sales_weighted_average",
      "credit_balance_expression": "fleet_actual_fuel_economy - fleet_target_fuel_economy",
      "positive_means": "above_target_efficiency",
      "negative_means": "below_target_efficiency"
    },
    "penalty_formula": {
      "type": "administrative_disclosure_and_orders",
      "expression": "no_fixed_credit_penalty_in_first_release",
      "penalty_rate": null,
      "penalty_unit": null,
      "currency": "JPY"
    },
    "flexibilities": {
      "trading_allowed": false,
      "pooling_allowed": false,
      "carry_forward_allowed": false,
      "borrowing_allowed": false,
      "banking_years": null,
      "pooling_scope": null
    },
    "compliance_path_logic": {
      "if_positive": [
        "keep_buffer"
      ],
      "if_negative": [
        "optimize_sales_mix",
        "improve_efficiency",
        "prepare_disclosure_response"
      ]
    },
    "data_quality_requirements": {
      "required_fields": [
        "config_id",
        "year",
        "sales",
        "vehicle_weight_class_kg",
        "wltc_fuel_economy_km_l"
      ],
      "missing_data_behavior": "insufficient_data"
    },
    "notes_for_engine": [
      "日本Top Runner主要是能效目标和行政执行，不是积分交易型罚款模型。"
    ]
  },
  "Switzerland": {
    "rule_schema_version": 1,
    "market": "CH",
    "market_label": "瑞士",
    "regulation_name": "CO2-Emissionsvorschriften under revised CO2-Verordnung",
    "effective_status": "active",
    "applicable_vehicle_scope": [
      "passenger_car",
      "light_commercial_vehicle"
    ],
    "test_cycles": {
      "primary": "WLTP",
      "fallback": [

      ],
      "conversion_required": false
    },
    "target_unit": "gCO2_per_km",
    "annual_targets": [
      {
        "year_from": 2025,
        "year_to": 2029,
        "target_value": 93.6,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car",
        "note": "乘用车目标"
      },
      {
        "year_from": 2030,
        "year_to": 2034,
        "target_value": 49.5,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car",
        "note": "乘用车目标"
      },
      {
        "year_from": 2025,
        "year_to": 2029,
        "target_value": 153.9,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_commercial_vehicle",
        "note": "轻型商用车目标"
      },
      {
        "year_from": 2030,
        "year_to": 2034,
        "target_value": 90.6,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_commercial_vehicle",
        "note": "轻型商用车目标"
      }
    ],
    "target_formula": {
      "type": "mass_adjusted_co2",
      "expression": "base_target + slope_a * (fleet_avg_unladen_mass_kg - reference_mass_kg)",
      "required_vehicle_fields": [
        "curb_weight_kg",
        "wltp_co2_g_km"
      ],
      "parameters": {
        "passenger_car_2025": {
          "slope_a": -0.0144,
          "reference_mass_kg": 1767
        },
        "light_commercial_vehicle_2025": {
          "slope_a_if_mass_above_reference": 0.1064,
          "slope_a_if_mass_at_or_below_reference": 0.0848,
          "reference_mass_kg": 2110
        }
      }
    },
    "compliance_calculation": {
      "fleet_metric": "sales_weighted_average",
      "credit_balance_expression": "(target_value - fleet_weighted_emission) * sales",
      "positive_means": "surplus_credit",
      "negative_means": "deficit"
    },
    "penalty_formula": {
      "type": "excess_emission_premium",
      "expression": "max(0, fleet_weighted_emission - target_value) * penalty_rate * sales",
      "penalty_rate": 95,
      "penalty_unit": "CHF_per_g_per_vehicle",
      "currency": "CHF"
    },
    "flexibilities": {
      "trading_allowed": true,
      "pooling_allowed": true,
      "carry_forward_allowed": false,
      "borrowing_allowed": false,
      "banking_years": null,
      "pooling_scope": "CH_domestic_only"
    },
    "compliance_path_logic": {
      "if_positive": [
        "keep_buffer",
        "evaluate_credit_value"
      ],
      "if_negative": [
        "optimize_sales_mix",
        "pooling_or_credit_trade_if_allowed",
        "pay_penalty"
      ]
    },
    "data_quality_requirements": {
      "required_fields": [
        "config_id",
        "year",
        "sales",
        "curb_weight_kg",
        "wltp_co2_g_km"
      ],
      "missing_data_behavior": "insufficient_data"
    },
    "notes_for_engine": [
      "瑞士pooling仅限瑞士国内排放联合体，不能直接使用欧盟车队池。"
    ]
  },
  "Korea": {
    "rule_schema_version": 1,
    "market": "KR",
    "market_label": "韩国",
    "regulation_name": "汽车平均能源消耗效率标准、温室气体排放标准等应用和管理的通知",
    "effective_status": "active",
    "applicable_vehicle_scope": [
      "passenger_car",
      "light_commercial_vehicle"
    ],
    "test_cycles": {
      "primary": "FTP-75/HFET with Korea 5-cycle adjustment",
      "fallback": [

      ],
      "conversion_required": true
    },
    "target_unit": "gCO2_per_km_or_km_per_liter",
    "annual_targets": [
      {
        "year_from": 2021,
        "year_to": 2021,
        "target_value": 97,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car",
        "note": "FE equivalent 28.7 km/L"
      },
      {
        "year_from": 2021,
        "year_to": 2021,
        "target_value": 166,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_commercial_vehicle",
        "note": "FE equivalent 15.2 km/L"
      },
      {
        "year_from": 2022,
        "year_to": 2022,
        "target_value": 97,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car",
        "note": "FE equivalent 28.7 km/L"
      },
      {
        "year_from": 2022,
        "year_to": 2022,
        "target_value": 166,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_commercial_vehicle",
        "note": "FE equivalent 15.2 km/L"
      },
      {
        "year_from": 2023,
        "year_to": 2023,
        "target_value": 95,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car",
        "note": "FE equivalent 24.4 km/L"
      },
      {
        "year_from": 2023,
        "year_to": 2023,
        "target_value": 164,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_commercial_vehicle",
        "note": "FE equivalent 15.4 km/L"
      },
      {
        "year_from": 2024,
        "year_to": 2024,
        "target_value": 92,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car",
        "note": "FE equivalent 25.2 km/L"
      },
      {
        "year_from": 2024,
        "year_to": 2024,
        "target_value": 161,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_commercial_vehicle",
        "note": "FE equivalent 15.7 km/L"
      },
      {
        "year_from": 2025,
        "year_to": 2025,
        "target_value": 89,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car",
        "note": "FE equivalent 26.0 km/L"
      },
      {
        "year_from": 2025,
        "year_to": 2025,
        "target_value": 158,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_commercial_vehicle",
        "note": "FE equivalent 16.0 km/L"
      },
      {
        "year_from": 2026,
        "year_to": 2026,
        "target_value": 86,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car",
        "note": "FE equivalent 27.0 km/L"
      },
      {
        "year_from": 2026,
        "year_to": 2026,
        "target_value": 158,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_commercial_vehicle",
        "note": "FE equivalent 16.0 km/L"
      },
      {
        "year_from": 2027,
        "year_to": 2027,
        "target_value": 83,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car",
        "note": "FE equivalent 27.9 km/L"
      },
      {
        "year_from": 2027,
        "year_to": 2027,
        "target_value": 155,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_commercial_vehicle",
        "note": "FE equivalent 16.3 km/L"
      },
      {
        "year_from": 2028,
        "year_to": 2028,
        "target_value": 80,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car",
        "note": "FE equivalent 29.0 km/L"
      },
      {
        "year_from": 2028,
        "year_to": 2028,
        "target_value": 152,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_commercial_vehicle",
        "note": "FE equivalent 16.6 km/L"
      },
      {
        "year_from": 2029,
        "year_to": 2029,
        "target_value": 75,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car",
        "note": "FE equivalent 30.9 km/L"
      },
      {
        "year_from": 2029,
        "year_to": 2029,
        "target_value": 149,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_commercial_vehicle",
        "note": "FE equivalent 16.9 km/L"
      },
      {
        "year_from": 2030,
        "year_to": 2030,
        "target_value": 70,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "passenger_car",
        "note": "FE equivalent 33.1 km/L"
      },
      {
        "year_from": 2030,
        "year_to": 2030,
        "target_value": 146,
        "target_unit": "gCO2_per_km",
        "vehicle_class": "light_commercial_vehicle",
        "note": "FE equivalent 17.3 km/L"
      }
    ],
    "target_formula": {
      "type": "sales_weighted_average_ghg_or_harmonic_average_fe",
      "expression": "sum(sales_i * ghg_i) / total_sales; or total_sales / sum(sales_i / fe_i)",
      "required_vehicle_fields": [
        "korea_5cycle_co2_g_km",
        "fuel_efficiency_km_l"
      ],
      "parameters": {
        "zev_co2_g_km": 0,
        "banking_years_from_2021": 5
      }
    },
    "compliance_calculation": {
      "fleet_metric": "sales_weighted_average",
      "credit_balance_expression": "(target_value - fleet_weighted_emission) * sales",
      "positive_means": "surplus_credit",
      "negative_means": "deficit"
    },
    "penalty_formula": {
      "type": "administrative_penalty",
      "expression": "max(0, fleet_weighted_emission - target_value) * penalty_rate * sales",
      "penalty_rate": null,
      "penalty_unit": null,
      "currency": "KRW"
    },
    "flexibilities": {
      "trading_allowed": true,
      "pooling_allowed": false,
      "carry_forward_allowed": true,
      "borrowing_allowed": true,
      "banking_years": 5,
      "pooling_scope": null
    },
    "compliance_path_logic": {
      "if_positive": [
        "keep_buffer",
        "evaluate_credit_value"
      ],
      "if_negative": [
        "optimize_sales_mix",
        "pooling_or_credit_trade_if_allowed",
        "pay_penalty"
      ]
    },
    "data_quality_requirements": {
      "required_fields": [
        "config_id",
        "year",
        "sales",
        "vehicle_class",
        "korea_5cycle_co2_g_km",
        "fuel_efficiency_km_l"
      ],
      "missing_data_behavior": "insufficient_data"
    },
    "notes_for_engine": [
      "韩国可选择GHG或FE路径合规；具体罚款费率需以后续处罚条款复核。"
    ]
  },
  "Canada": {
    "rule_schema_version": 1,
    "market": "CA",
    "market_label": "加拿大",
    "regulation_name": "Passenger Automobile and Light Truck Greenhouse Gas Emission Regulations; Electric Vehicle Availability Standard",
    "effective_status": "active",
    "applicable_vehicle_scope": [
      "passenger_automobile",
      "light_truck"
    ],
    "test_cycles": {
      "primary": "FTP-75/HFET",
      "fallback": [

      ],
      "conversion_required": true
    },
    "target_unit": "zev_share_percent_and_gCO2e_per_mile",
    "annual_targets": [
      {
        "year_from": 2026,
        "year_to": 2026,
        "target_value": 20,
        "target_unit": "percent",
        "vehicle_class": "light_duty_vehicle",
        "note": "ZEV sales share target"
      },
      {
        "year_from": 2027,
        "year_to": 2027,
        "target_value": 23,
        "target_unit": "percent",
        "vehicle_class": "light_duty_vehicle",
        "note": "ZEV sales share target"
      },
      {
        "year_from": 2028,
        "year_to": 2028,
        "target_value": 34,
        "target_unit": "percent",
        "vehicle_class": "light_duty_vehicle",
        "note": "ZEV sales share target"
      },
      {
        "year_from": 2029,
        "year_to": 2029,
        "target_value": 43,
        "target_unit": "percent",
        "vehicle_class": "light_duty_vehicle",
        "note": "ZEV sales share target"
      },
      {
        "year_from": 2030,
        "year_to": 2030,
        "target_value": 60,
        "target_unit": "percent",
        "vehicle_class": "light_duty_vehicle",
        "note": "ZEV sales share target"
      },
      {
        "year_from": 2031,
        "year_to": 2031,
        "target_value": 74,
        "target_unit": "percent",
        "vehicle_class": "light_duty_vehicle",
        "note": "ZEV sales share target"
      },
      {
        "year_from": 2032,
        "year_to": 2032,
        "target_value": 83,
        "target_unit": "percent",
        "vehicle_class": "light_duty_vehicle",
        "note": "ZEV sales share target"
      },
      {
        "year_from": 2033,
        "year_to": 2033,
        "target_value": 94,
        "target_unit": "percent",
        "vehicle_class": "light_duty_vehicle",
        "note": "ZEV sales share target"
      },
      {
        "year_from": 2034,
        "year_to": 2034,
        "target_value": 97,
        "target_unit": "percent",
        "vehicle_class": "light_duty_vehicle",
        "note": "ZEV sales share target"
      },
      {
        "year_from": 2035,
        "year_to": null,
        "target_value": 100,
        "target_unit": "percent",
        "vehicle_class": "light_duty_vehicle",
        "note": "100% ZEV target"
      }
    ],
    "target_formula": {
      "type": "dual_track_zev_share_and_footprint_ghg",
      "expression": "qualified_zev_credits / light_duty_sales >= target_value; GHG target is footprint-based corporate average",
      "required_vehicle_fields": [
        "powertrain",
        "electric_range_km",
        "ftp_co2_g_mile",
        "vehicle_footprint_ft2"
      ],
      "parameters": {
        "bev_fcev_credit": 1.0,
        "phev_full_credit_min_electric_range_km": 80
      }
    },
    "compliance_calculation": {
      "fleet_metric": "sales_weighted_average",
      "credit_balance_expression": "qualified_zev_credits - required_zev_credits",
      "positive_means": "surplus_credit",
      "negative_means": "deficit"
    },
    "penalty_formula": {
      "type": "CEPA_enforcement_or_compliance_order",
      "expression": "not_fixed_per_vehicle_penalty_in_source_files",
      "penalty_rate": null,
      "penalty_unit": null,
      "currency": "CAD"
    },
    "flexibilities": {
      "trading_allowed": true,
      "pooling_allowed": false,
      "carry_forward_allowed": true,
      "borrowing_allowed": true,
      "banking_years": 5,
      "pooling_scope": null
    },
    "compliance_path_logic": {
      "if_positive": [
        "keep_buffer",
        "evaluate_credit_value"
      ],
      "if_negative": [
        "optimize_sales_mix",
        "pooling_or_credit_trade_if_allowed",
        "pay_penalty"
      ]
    },
    "data_quality_requirements": {
      "required_fields": [
        "config_id",
        "year",
        "sales",
        "powertrain",
        "electric_range_km",
        "ftp_co2_g_mile",
        "vehicle_footprint_ft2"
      ],
      "missing_data_behavior": "insufficient_data"
    },
    "notes_for_engine": [
      "20,000 CAD是合格充电基础设施投资折算1个合规积分，不是固定每车罚款。"
    ]
  }
} as Partial<Record<MarketKey, StructuredPolicyRule>>
