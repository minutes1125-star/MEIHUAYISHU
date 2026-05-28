# MEIHUAYISHU

**Verified Mei Hua Yi Shu for AI Agents**

![MEIHUAYISHU social preview](assets/social-preview-1280x640.png)

**中文** | [English](#english)

梅花易数是一种传统的易学起卦方法，常通过时间、数字、声音、方位、外应、汉字笔画等信息起卦，用本卦、互卦、变卦、动爻、体用和五行生克来观察一个具体问题。它和紫微斗数、八字、六爻不是同一个系统：紫微斗数更偏出生盘，八字更偏四柱命理，六爻有纳甲、世应、六亲等独立规则。MEIHUAYISHU 只处理梅花易数起卦，不把其他体系混进结论。

这个项目是一个面向 AI 智能体的梅花易数技能包。它把起卦方式确认、输入完整性检查、固定算法、农历时间换算、八卦取数、本互变卦计算、体用判断和五行关系整理成脚本流程。项目使用 `lunar-javascript` 做公历到农历和时辰相关的时间上下文计算，再由本地脚本生成卦象和计算过程。需要笔画数时，项目要求用户明确提供笔画，不能让 AI 自己猜。

最终希望得到的结果，不是一个听起来很神秘、很绝对的判断，而是一份能看到计算过程、知道依据、保留边界的解卦参考。它会尽量区分“卦盘事实”“传统象意”“体用关系”“现实建议”和“不确定项”。

也希望大家得到结果后，只把它作为参考。起卦可以提供一个观察问题的角度，但不能替代现实判断、沟通、行动和努力。事情最终怎么发展，仍然要看自己的选择、准备和执行。我也会持续更新这个项目，让它更严谨、更透明、更少偏差。

## 项目定位

MEIHUAYISHU 是一个给 AI Agent 使用的本地技能包。它适合 WorkBuddy、Codex、Claude Code、Cline 等智能体读取本地技能，在回答前先调用脚本排盘。

它适合：

- 时间起卦、数字起卦、测字、方位、声音、外应等梅花易数场景。
- 需要可复核计算过程的起卦辅助。
- 希望 AI 解卦保持克制、结构化、有边界的工作流。

它不适合：

- 紫微斗数命盘分析。
- 八字、大运、流年推演。
- 六爻纳甲、世应、六亲分析。
- 医疗、法律、金融或重大人生决策的唯一依据。

## 功能特性

- 时间、数字、汉字/测字、方位、声音、外应、随机、姓名起卦。
- 公历输入自动换算农历年月日和时辰。
- 本卦、互卦、变卦、动爻计算。
- 体卦、用卦和五行生克关系。
- 固定算法表和穷举测试。
- 信息不足时拒绝硬排、硬解。

## 安装

```bash
git clone <your-repo-url> MEIHUAYISHU
cd MEIHUAYISHU
npm install
```

## 快速使用

时间起卦：

```bash
npm run paipan -- --method=time --datetime="2026-05-27 15:30" --question="demo question"
```

数字起卦：

```bash
npm run paipan -- --method=numbers --numbers=8,17,23
```

测字起卦：

```bash
npm run paipan -- --method=text --text="明" --strokes=8 --datetime="2026-05-27 15:30"
```

测试和审计：

```bash
npm test
npm run audit
```

## 输出结构

默认建议输出：

- 问题
- 起卦方式
- 输入信息
- 本卦
- 互卦
- 变卦
- 动爻
- 体卦
- 用卦
- 五行关系
- 卦象简析
- 判断
- 建议
- 边界说明

## 来源与致谢

本项目透明使用开源生态：

- `lunar-javascript`：用于农历和时间上下文计算。

本项目自身主要贡献是 AI Agent 技能封装、起卦输入纪律、固定算法实现、验证测试和解释边界组织。详见 `NOTICE.md`。

## 隐私

仓库中的问题和日期是合成测试样本。不要提交真实私密问题、个人案例、聊天记录、API key 或 `.env` 文件。

## 免责声明

本项目用于文化研究、软件验证和 AI Agent 工作流实验。梅花易数解释不是专业建议，不能作为医疗、法律、金融或重大人生决策的唯一依据。

## License

MIT. See `LICENSE`.

---

## English

Mei Hua Yi Shu is a traditional I Ching divination method. It may form a hexagram from time, numbers, sounds, directions, external omens, Chinese character strokes, or names, then interpret the original hexagram, mutual hexagram, changed hexagram, moving line, body-use relation, and five-element interaction. It is not the same system as Zi Wei Dou Shu, BaZi, or Liu Yao. MEIHUAYISHU focuses only on Mei Hua Yi Shu calculation and interpretation boundaries.

This project is an AI-agent-ready Mei Hua Yi Shu skill package. It turns method selection, input completeness checks, fixed algorithms, lunisolar time conversion, trigram number mapping, hexagram transformation, body-use identification, and five-element relation analysis into a deterministic script workflow. The project uses `lunar-javascript` for lunisolar and time-context calculation, while the local script generates the chart and calculation process. When stroke counts are required, the user must provide them explicitly; the AI should not guess.

The intended output is not a mysterious or absolute-sounding judgment. It is a reproducible divination reference that shows the calculation path, explains the basis, and keeps interpretation boundaries visible. It should separate chart facts, traditional imagery, body-use relation, practical suggestions, and unresolved uncertainty.

Please treat every result as a reference, not a command. Divination may offer a way to observe a question, but it should not replace real-world judgment, communication, action, or effort. Outcomes still depend on your choices, preparation, and execution. I will keep updating this project to make it more rigorous, transparent, and less biased.

## Positioning

MEIHUAYISHU is a local skill package for AI agents such as WorkBuddy, Codex, Claude Code, and Cline. It is meant to run deterministic chart calculation before AI interpretation.

It is suitable for:

- Time, number, text, direction, sound, external omen, random, and name-based Mei Hua Yi Shu charting.
- Workflows that need traceable calculation steps.
- AI interpretations that should remain restrained, structured, and boundary-aware.

It is not suitable for:

- Zi Wei Dou Shu natal chart analysis.
- BaZi decade luck or yearly luck analysis.
- Liu Yao Na Jia, Shi Ying, or Six Relations interpretation.
- Medical, legal, financial, or life-critical decisions.

## Features

- Multiple Mei Hua Yi Shu charting methods.
- Solar date to lunar date and time-branch conversion.
- Original, mutual, and changed hexagram calculation.
- Moving line, body trigram, use trigram, and five-element relation.
- Fixed algorithm tables and exhaustive tests.
- Refuses to force a chart or interpretation when required input is missing.

## Install

```bash
git clone <your-repo-url> MEIHUAYISHU
cd MEIHUAYISHU
npm install
```

## Quick Start

Time method:

```bash
npm run paipan -- --method=time --datetime="2026-05-27 15:30" --question="demo question"
```

Number method:

```bash
npm run paipan -- --method=numbers --numbers=8,17,23
```

Text method:

```bash
npm run paipan -- --method=text --text="明" --strokes=8 --datetime="2026-05-27 15:30"
```

Verification:

```bash
npm test
npm run audit
```

## Attribution

This project uses `lunar-javascript` for lunisolar calendar and time-context calculation. The project contribution is the AI-agent skill wrapper, input discipline, deterministic algorithm implementation, validation tests, and interpretation boundaries. See `NOTICE.md`.

## Privacy

Repository questions and dates are synthetic test cases. Do not commit private questions, personal case records, chat logs, API keys, or `.env` files.

## Disclaimer

This project is for cultural research, software validation, and AI-agent workflow experiments. Mei Hua Yi Shu interpretations are not professional advice and should not be used as the sole basis for medical, legal, financial, or life-critical decisions.

炒菜师傅
