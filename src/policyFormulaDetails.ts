import type { MarketKey } from './types'

export interface PolicyFormulaDetail {
  targetFormula: string
  annualTargets: Array<{
    period: string
    target: string
    note: string
  }>
  deepDive: string[]
}

export const policyFormulaDetails: Record<MarketKey, PolicyFormulaDetail> = {
  EU_EEA: {
    targetFormula: '车企特定目标 = 欧盟年度基础目标 + 质量斜率 a × (车企平均整备质量 M - 欧盟基准质量 M0)；罚金 = max(0, 车队 WLTP 均值 - 特定目标) × 95 欧元 × 注册量。',
    annualTargets: [
      { period: '2025-2027', target: '乘用车 93.6 g CO2/km', note: '2025/1214 将 2025-2027 合并为三年平均窗口，降低单年罚单冲击。' },
      { period: '2028-2029', target: '93.6 g CO2/km 年度严考', note: '三年缓冲结束后回到年度清算，pooling 谈判重新变硬。' },
      { period: '2030-2034', target: '较 2021 基准减排 55%', note: '相当于进入约 49.5 g/km 量级，传统燃油车必须依赖高比例 BEV/PHEV 对冲。' },
      { period: '2035 起', target: '100% 减排', note: '尾气零排放成为主线，合成燃料仅保留极窄窗口。' },
    ],
    deepDive: [
      '欧盟不是按国家分散算，而是把 EU/EEA 新注册车放在一个大池子里算集团车队平均；所以同一套车型在北欧和南欧的销量结构会共同影响集团结果。',
      '质量校正公式让重车企业获得一定缓冲，但 93.6 g/km 的基础目标足够低，重车缓冲无法替代电动化销量。',
      'Pooling 的本质是把正积分企业的低排放销量并入超标企业的车队，因此它既是合规工具，也是财务谈判工具。',
    ],
  },
  Brazil: {
    targetFormula: '以 MJ/km 为核心能耗口径；超标按 0.01 MJ/km 分段累计罚款，同时通过 IPI 工业产品税形成 Bonus-Malus 奖惩。',
    annualTargets: [
      { period: '2024-2030', target: 'Mover Program 接替 Rota 2030', note: '监管从单纯 Tank-to-Wheel 能耗转向 Well-to-Wheel 碳足迹。' },
      { period: '2025-06-01', target: '最低能效门槛强制执行', note: '进入能效、碳足迹标签、材料回收与安全配置联动准入阶段。' },
      { period: '2027 起', target: 'Cradle-to-Grave 生命周期核算', note: '电池、零部件、制造和回收端碳足迹会进入竞争维度。' },
      { period: '2028 前', target: '研发抵税信用高峰期', note: '本土研发与制造投资可用于对冲高额进口税和工业税压力。' },
    ],
    deepDive: [
      '巴西不能简单套用欧盟 CO2 罚款模型，它真正的商业压力来自行政罚款和 IPI 税率变化叠加。',
      '乙醇和 Flex-Hybrid 是巴西规则的本土变量，Well-to-Wheel 口径下乙醇路线可能获得接近纯电的合规价值。',
      '因为没有外部买分或 pooling 兜底，车企必须通过本土动力技术、Flex 燃料适配和车型结构自己消化赤字。',
    ],
  },
  Mexico: {
    targetFormula: '企业实际观测值 Observado <= 企业专属目标 Meta；单车目标 Meta_i 由 Sombra/Footprint 曲线决定，小车取常数 A，中型车 Meta_i = B × Sombra + C，大车取常数 D，再按销量加权。',
    annualTargets: [
      { period: '2025 MY', target: 'NOM-163 新阶段起算', note: '可按过渡规则选择全年销量或生效后销量进入核算。' },
      { period: '2025-2027 MY', target: 'A/B/C/D 曲线逐年收紧', note: '参数随车型年收紧，企业目标取决于当年销售车型的 footprint 分布。' },
      { period: '2025-2027', target: 'BEV 约 1.5x-2.0x 计入', note: '零排放倍数和 Eco-credits 可稀释企业平均观测值。' },
      { period: '赤字补偿', target: '约 50 美元/吨 CO2 当量', note: '先交易积分，市场断裂时进入金钱化补偿和行政执法通道。' },
    ],
    deepDive: [
      '墨西哥的关键不是一个固定 g/km，而是每家企业根据实际销售车型 footprint 形成自己的目标。',
      '北美平台车更有利，因为 FTP/HFET 数据、footprint 逻辑和供应链认证可与美国/加拿大协同。',
      'Eco-credits 让 BEV/PHEV 不只是低排放车型，而是可以改变企业分母和观测值的合规资产。',
    ],
  },
  Australia: {
    targetFormula: '当年积分差额 = Σ(车型特定质量校正目标 - 车型实际 NEDC 申报值) × 该车型销量；罚金 = 未冲抵赤字克数 × 100 澳元 × 销量。',
    annualTargets: [
      { period: '2025', target: 'Type 1: 141 g/km；Type 2: 210 g/km', note: '2025-07-01 开始正式追踪和积分核算。' },
      { period: '2026', target: 'Type 1: 117 g/km；Type 2: 180 g/km', note: 'Type 1 乘用车压力明显抬升。' },
      { period: '2027', target: 'Type 1: 94 g/km；Type 2: 150 g/km', note: '传统燃油 SUV 和皮卡进入结构性赤字区。' },
      { period: '2028', target: 'Type 1: 78 g/km；Type 2: 130 g/km', note: '工况与法规逐步向 WLTP 过渡。' },
      { period: '2029', target: 'Type 1: 58 g/km；Type 2: 110 g/km', note: 'Type 1 基本要求高比例纯电，Type 2 也必须转混动/插混。' },
    ],
    deepDive: [
      '澳大利亚 NVES 把车辆分为 Type 1 和 Type 2，重型 4WD/SUV 被调入 Type 2 后获得更宽松目标，这是理解澳洲合规结果的关键。',
      '短期申报仍以 NEDC 基准运行，但 WLTP 车型要通过 ADR 81/03 折算，公式近似为 WLTP × 0.85-0.88。',
      '积分可结转和交易，使澳洲非常适合把正积分做成财务资产，但赤字第三年仍会触发 100 澳元/g/km 的高额罚金。',
    ],
  },
  UK: {
    targetFormula: 'ZEV 赤字 = (年度法定 ZEV 比例 - 实际 ZEV 比例) × 当年注册量；ZEV 罚金 = 未冲抵赤字 × 12,000 英镑；CO2 罚金 = 超标 g/km × 86 英镑 × 注册量。',
    annualTargets: [
      { period: '2024', target: 'Cars 22%；Vans 10%', note: 'ZEV Mandate 正式起步。' },
      { period: '2025', target: 'Cars 28%；Vans 16%', note: '第二合规年，比例明显拉升。' },
      { period: '2026', target: 'Cars 33%；Vans 24%', note: '企业需要同步管理乘用车和 Van 两套账户。' },
      { period: '2027', target: 'Cars 38%', note: '借分和跨车种折抵压力开始回流。' },
      { period: '2030 / 2035', target: 'Cars 80% / 100%；Vans 70% / 100%', note: '2030 是强冲刺点，2035 进入全面零排放。' },
    ],
    deepDive: [
      '英国是 ZEV 比例和 CO2 目标双轨并行，不合规可能来自电车比例不足，也可能来自传统车队 CO2 超标。',
      '2025/2026 的灵活性工具包括借分、Car-Van Transfer、CO2 Transfer 和交易，真正决策是比较买分成本、借分成本和未来还款压力。',
      '12,000 英镑/辆的 ZEV 罚金使英国买分市场具备强金融属性，纯电占比高的企业可以成为积分卖方。',
    ],
  },
  Saudi: {
    targetFormula: '企业目标和观测值均以 km/L 表示；Observed >= Target 才合规。绩效保费 = Deficit × 10 × Premium_Rate × 违规车队注册量。',
    annualTargets: [
      { period: '2024-2028', target: 'SASO 2864:2022 最新周期', note: '以 km/L 为目标单位，数字越高越好。' },
      { period: '2026', target: '车队加权目标约 16.9-22.6 km/L', note: '目标区间随车型重量和类别变化。' },
      { period: '年度清算', target: '按整备质量曲线生成单车目标', note: '企业目标由单车目标按销量加权形成。' },
      { period: '赤字赎买', target: '以 0.1 km/L 为最小计量', note: 'Deficit 乘以 10 后进入绩效保费公式。' },
    ],
    deepDive: [
      '沙特的 km/L 方向和 g/km 相反，页面和算法必须避免把“数值越低越好”的欧盟逻辑误套过去。',
      '中东高温、空调负荷和大排量 SUV 结构会直接影响真实能效，因此标定策略比单纯技术参数更重要。',
      'SASO 的 CoC 准入强约束意味着赤字不是简单财务成本，严重情况下会影响清关和销售资格。',
    ],
  },
  Turkey: {
    targetFormula: '土耳其采纳欧盟 CO2 逻辑：国内车队目标约按 93.6 g/km WLTP 标杆及质量校正计算；罚金 = 超标 g/km × 95 欧元等值 × 土耳其注册量。',
    annualTargets: [
      { period: '2025', target: '向 93.6 g/km WLTP 标杆看齐', note: '同步欧盟 2025 新周期，但仅在土耳其国内账户清算。' },
      { period: '2025-2027', target: '参考欧盟短期缓冲窗口', note: '产业上跟随欧盟，但 pooling 不能跨境并表。' },
      { period: '2030', target: '参考欧盟 49.5 g/km 量级', note: '出口导向产业会推动本土法规继续向欧盟收紧。' },
      { period: '2025/2026', target: 'ETS 与低碳制造并行推进', note: '生产端碳足迹开始影响出海和本地投资决策。' },
    ],
    deepDive: [
      '土耳其的特殊性是法规跟欧盟相似，但账户不在欧盟池内，因此欧盟富余积分不能直接救土耳其赤字。',
      'ÖTV 特别消费税对大排量燃油车形成第二重压力，合规策略要同时看 CO2、税负和本地化组装。',
      '本地 BEV 企业或高电动化进口商可能成为国内 pooling 的关键对手方。',
    ],
  },
  Chile: {
    targetFormula: '单车罚金 UF = (特定能效目标 km/lge - 车队实际平均能效 km/lge) / 0.1 × 0.2 UF；总罚款 = 单车罚金 × 当年申报新车数量。',
    annualTargets: [
      { period: '2024-2026', target: '试运行与柔性宽限期', note: '建立 km/lge 车队平均和质量校正目标。' },
      { period: '2027', target: '罚款正式开始', note: '每低于目标 0.1 km/lge，最高 0.2 UF/辆。' },
      { period: '新能源乘数', target: 'BEV/PHEV 可按 3.0x 加权', note: '显著拉高车队平均能效，并产生跨年对冲空间。' },
      { period: '跨年补偿', target: '未来盈余可冲抵或退回前期罚款', note: '智利更像自我跨年平衡，不是跨企业买分市场。' },
    ],
    deepDive: [
      '智利用 km/lge 考核能效，低于目标才产生罚款，方向和沙特类似但罚款用 UF 通胀单位表达。',
      '3.0x 新能源乘数让少量 BEV/PHEV 可以显著改善进口商车队均值，是进入 2027 罚款期前的核心工具。',
      'UF 随通胀调整，财务预算不能用固定本币金额锁死，否则会低估未来罚款。',
    ],
  },
  UAE: {
    targetFormula: '车队积分 = Σ(车型实际 km/L - Footprint 对应目标 km/L) × 阿联酋销量；赤字买分成本 = 积分缺口 × 二级市场协议单价。',
    annualTargets: [
      { period: '当前阶段', target: '分阶段导入 CAFE', note: '以进口商车队平均 km/L 为核心。' },
      { period: '2025-2026', target: '进入向 2028 红线冲刺阶段', note: '大排量 SUV 结构开始被 Footprint 目标约束。' },
      { period: '2028', target: '车队平均 20.8 km/L', note: '相较 2013 年 12.1 km/L 基准提升 70% 以上。' },
      { period: '赤字处置', target: '购买积分或碳资产抵消', note: '未能补齐可能影响 ECAS 准入证书。' },
    ],
    deepDive: [
      '阿联酋选择 footprint 而不是质量作为目标变量，体现了中东大型 SUV 消费结构下的政策折中。',
      '高温空调负载是中东工况的核心技术变量，同一车型在欧洲好看的 WLTP 数据不能直接等同于阿联酋能效表现。',
      '不达标风险会穿透到 ECAS 准入，合规路径必须把买分、碳信用和车型准入一起看。',
    ],
  },
  India: {
    targetFormula: '企业观测值 = Σ(车型排放 Observado_i × 销量_i) / [燃油车销量 + 3.0×BEV + 2.5×PHEV + 1.6×强混 HEV]；目标从 CAFE II 约 113 g/km 压低至 2032 年约 78.9 g/km。',
    annualTargets: [
      { period: '2022-2027', target: 'CAFE II 约 113 g/km', note: 'MIDC 口径下小排量燃油车仍有缓冲。' },
      { period: '2027-04-01', target: 'CAFE III 启动', note: '开始向 WLTP 过渡，MIDC 水分被挤出。' },
      { period: '2027-2032', target: '五年滚动收紧', note: '积分可结转和交易，BEE 提供官方信用赎买兜底。' },
      { period: '2032', target: '约 78.9 g CO2/km', note: '相比 CAFE II 下压约 30%。' },
    ],
    deepDive: [
      '印度 CAFE III 的杀伤力来自两个变化叠加：目标值大幅下降，以及 MIDC 向 WLTP 过渡后账面排放上升。',
      '3.0x BEV、2.5x PHEV、1.6x HEV 的分母乘数使新能源不只是低排放车型，而是直接改变企业平均值的杠杆。',
      'BEE 官方信用赎买降低了司法处罚风险，但本质仍是赤字财务成本，适合作为兜底而不是主路径。',
    ],
  },
  Taiwan: {
    targetFormula: '车队加权平均能效 = Σ(销量 × 车型能效 × 加权倍数) / Σ(销量 × 加权倍数)；实际加权平均能效必须 >= 车队加权平均能效容许值。',
    annualTargets: [
      { period: '2022 起', target: 'CAFE 2.0；乘用车标杆约 20.4 km/L', note: '约合 4.9 L/100km，全面转向 WLTC。' },
      { period: '2025 起', target: '乘数优惠和结转压力上升', note: '新能源红利递减，不能长期依赖早期高倍数。' },
      { period: '额度周期', target: '正额度可结转约 4 年', note: '可合并计算、额度移转或交易。' },
      { period: '不达标', target: '废止耗能证明 / 停止进口销售', note: '没有常规金钱罚款补足通道。' },
    ],
    deepDive: [
      '中国台湾的核心风险不是罚多少钱，而是一票否决式禁售，因此负额度必须在清算前通过自有结转或外部额度解决。',
      'WLTC 工况让车型技术参数和认证申报精度非常关键，错误折算可能直接影响准入。',
      '多品牌或总代理合作时，正额度归属要写进合同，否则新能源车型产生的合规资产可能被代理体系截留。',
    ],
  },
  NZ: {
    targetFormula: 'Clean Car Standard 以 3p-WLTP CO2 值与车辆目标差计算信用/收费；新车与二手车账户可按规则跨账户划转。',
    annualTargets: [
      { period: '2025 原口径', target: '约 54-67.5 新元/g', note: '此前为较高惩罚性收费水平。' },
      { period: '2026-01-01', target: '新车 15 新元/g；二手车 7.5 新元/g', note: '新修正案将罚款强度下调近 80%。' },
      { period: '2026 起', target: '积分寿命延长至 4 年', note: '新车和二手车账户允许 2:1 跨账户划转。' },
      { period: '2026 审查', target: '重量调整公式可能取消', note: '首要原则审查会影响未来目标曲线。' },
    ],
    deepDive: [
      '新西兰 CCS 仍是供给端约束，不能因为 Clean Car Discount 废止就误判为没有合规要求。',
      '3p-WLTP 是本地口径，右舵车型需要单独准备数据，不能直接拿 4p-WLTP 粗暴代替。',
      '罚款下调降低了短期财务压力，但也可能改变积分交易价格和进口商策略。',
    ],
  },
  Japan: {
    targetFormula: '单车 3P-WLTP 燃效目标 = f(整备质量)；车队目标按销量加权。BEV/PHEV 需按一次能源消耗折算为汽油等效燃效后并入均值。',
    annualTargets: [
      { period: '现行过渡', target: '企业内平均与结转', note: '车企围绕 2030 车型年提前调整产品线。' },
      { period: '2030 MY', target: '全行业 25.4 km/L', note: '约 3.9 L/100km，约 91.3 g CO2/km。' },
      { period: '重量曲线', target: '2759 kg 以下连续线性函数', note: '避免通过增重跨档获得宽松目标。' },
      { period: '超重车辆', target: '2759 kg 以上 9.50 km/L 红线', note: '大型高耗能车型仍有绝对底线。' },
    ],
    deepDive: [
      '日本不是罚款驱动型市场，而是 Top Runner 技术标杆和公示压力驱动型市场。',
      '3P-WLTP 删除超高速阶段，更符合日本本土拥堵路况，车型标定要围绕低中高速效率优化。',
      '2030 新规把电动车按一次能源折算，低效率重型 BEV 也可能拖累车队，而不是天然无限合规。',
    ],
  },
  Switzerland: {
    targetFormula: '单车个性化目标 = 年度基础目标 + 质量斜率 a × (整备质量 W - 瑞士年度基准质量 W0)；小进口商按逐车目标直接清算。',
    annualTargets: [
      { period: '2024 及以前', target: '约 118 g/km', note: '过渡期目标较宽。' },
      { period: '2025 起', target: '93.6 g/km WLTP', note: '同步欧盟新阶段目标，但瑞士国内独立清算。' },
      { period: '2030', target: '49.5 g/km WLTP', note: '进一步向欧盟远期目标靠拢。' },
      { period: '2035', target: '100% 减排方向', note: '计划与欧盟同步进入零排放路径。' },
    ],
    deepDive: [
      '瑞士和欧盟目标类似，但 pooling 只能在瑞士国内做，欧盟车队积分不能直接拿来抵瑞士赤字。',
      '大进口商按年度车队平均，小进口商或个人自运可能逐车注册前清算，业务模式不同导致合规成本完全不同。',
      '车辆指派和国内排放联合体让瑞士存在成熟二级市场，适合 BEV 进口商把正积分资产化。',
    ],
  },
  Korea: {
    targetFormula: 'CO2 罚金 = (车队实际平均 CO2 - 车队特定目标值) × 50,000 韩元 × 当年注册量；新能源比例缺口另按缺口车辆计收分摊金。',
    annualTargets: [
      { period: '2025', target: '乘用车 89 g/km；轻型商用车 158 g/km', note: '进入 2025-2030 新阶段目标。' },
      { period: '2026', target: '乘用车 86 g/km', note: '同时开始环保车销售比例缺口分摊金。' },
      { period: '2026 起', target: '环保车缺口 150 万韩元/辆', note: '未达 EV/FCEV/PHEV 法定比例时触发。' },
      { period: '2028 起', target: '环保车缺口 300 万韩元/辆', note: '分摊金翻倍，双重罚金压力显著上升。' },
    ],
    deepDive: [
      '韩国是 CO2 均值和环保车比例双线考核，单看 g/km 会低估 2026 后的真实风险。',
      '5-Cycle 折算会放大低温、空调、高速急加速短板，欧洲 WLTP 表现优异不代表韩国申报好看。',
      '积分可交易、结转、借贷，但本地产业和认证壁垒强，买分对象和交易成本需要单独建模。',
    ],
  },
  Canada: {
    targetFormula: 'GHG 按 footprint 曲线生成单车目标并销售加权；ZEV 积分 = 合格 ZEV 销量积分 - 年度法定比例目标对应积分，PHEV 按续航折算。',
    annualTargets: [
      { period: '2024-2025', target: '早期 ZEV 积分窗口', note: '提前销售 ZEV 可为 2026 正式考核储备积分。' },
      { period: '2026', target: 'ZEV 20%', note: '联邦 ZEV Mandate 正式考核起点。' },
      { period: '2027', target: 'ZEV 23%', note: 'PHEV 积分有续航要求和比例上限。' },
      { period: '2030', target: 'ZEV 60%', note: '进入快速爬坡阶段。' },
      { period: '2035', target: 'ZEV 100%', note: '实现新车零排放销售目标。' },
    ],
    deepDive: [
      '加拿大是 GHG 与 ZEV 双支柱，既要管理 FTP/HFET 下的车队 CO2，又要管理 ZEV 销售比例。',
      '20,000 加元不是简单罚款，而是公共快充投资折算 1 个 ZEV 积分的弹性通道。',
      '与美国体系高度协同，但加拿大低温环境会影响续航和 FTP/HFET 表现，PHEV 续航是否达 80 km 很关键。',
    ],
  },
}
