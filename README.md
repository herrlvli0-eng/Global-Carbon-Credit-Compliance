# 全球碳积分合规看板 MVP

面向汽车企业的本地网页工具，用于把全球车型技术参数、16 个国家/地区销量矩阵和法规规则库串起来，快速测算各市场碳积分正负、罚款金额和潜在买分/pooling 对象。

Global Auto Carbon Credit Compliance Dashboard is a local web MVP for automakers to monitor multi-market CO2 / carbon-credit compliance, compare testing protocols, analyze credit trading rules, and estimate non-compliance penalties.

## 本地运行

```bash
npm install
npm run dev
```

默认访问地址：

```text
http://127.0.0.1:5173/
```

## 当前模块

- 总览仪表盘：展示 16 个市场的合规状态、罚款排行和选中市场详情。
- 车型技术参数库：以 `global_model_id -> config_id` 维护全球复用的车型配置参数。
- 全球销量配置矩阵：以 `config_id` 为行、国家/地区为列录入预测销量。
- 各国法规解读：按 16 个市场展示监管逻辑、年度目标、计算公式、政策要点和策略建议。
- 财务合规成本中心：按目的地国规则匹配工况、限值和罚款口径。
- 合规建议模块：用 IHS 竞品预测数据推荐潜在买分或 pooling 对象。

## 数据口径

第一版为业务演示级测算。内置 16 个市场规则，并支持按年份切换销量矩阵和合规输出。
