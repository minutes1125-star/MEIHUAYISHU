#!/usr/bin/env node

import { randomInt } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import lunarPkg from 'lunar-javascript';

const { Solar } = lunarPkg;

const TRIGRAMS = [
  { number: 1, name: '乾', element: '金', lines: [1, 1, 1], symbol: '☰' },
  { number: 2, name: '兑', element: '金', lines: [1, 1, 0], symbol: '☱' },
  { number: 3, name: '离', element: '火', lines: [1, 0, 1], symbol: '☲' },
  { number: 4, name: '震', element: '木', lines: [1, 0, 0], symbol: '☳' },
  { number: 5, name: '巽', element: '木', lines: [0, 1, 1], symbol: '☴' },
  { number: 6, name: '坎', element: '水', lines: [0, 1, 0], symbol: '☵' },
  { number: 7, name: '艮', element: '土', lines: [0, 0, 1], symbol: '☶' },
  { number: 8, name: '坤', element: '土', lines: [0, 0, 0], symbol: '☷' }
];

const TRIGRAM_BY_NUMBER = new Map(TRIGRAMS.map((item) => [item.number, item]));
const TRIGRAM_BY_NAME = new Map(TRIGRAMS.map((item) => [item.name, item]));
const TRIGRAM_BY_LINES = new Map(TRIGRAMS.map((item) => [item.lines.join(''), item]));

const BRANCH_NUMBERS = {
  子: 1,
  丑: 2,
  寅: 3,
  卯: 4,
  辰: 5,
  巳: 6,
  午: 7,
  未: 8,
  申: 9,
  酉: 10,
  戌: 11,
  亥: 12
};

const DIRECTION_TO_TRIGRAM = new Map([
  ['西北', '乾'],
  ['乾', '乾'],
  ['northwest', '乾'],
  ['nw', '乾'],
  ['西', '兑'],
  ['正西', '兑'],
  ['兑', '兑'],
  ['west', '兑'],
  ['w', '兑'],
  ['南', '离'],
  ['正南', '离'],
  ['离', '离'],
  ['south', '离'],
  ['s', '离'],
  ['东', '震'],
  ['正东', '震'],
  ['震', '震'],
  ['east', '震'],
  ['e', '震'],
  ['东南', '巽'],
  ['巽', '巽'],
  ['southeast', '巽'],
  ['se', '巽'],
  ['北', '坎'],
  ['正北', '坎'],
  ['坎', '坎'],
  ['north', '坎'],
  ['n', '坎'],
  ['东北', '艮'],
  ['艮', '艮'],
  ['northeast', '艮'],
  ['ne', '艮'],
  ['西南', '坤'],
  ['坤', '坤'],
  ['southwest', '坤'],
  ['sw', '坤']
]);

const HEXAGRAM_MATRIX = {
  乾: {
    乾: [1, '乾为天'],
    兑: [10, '天泽履'],
    离: [13, '天火同人'],
    震: [25, '天雷无妄'],
    巽: [44, '天风姤'],
    坎: [6, '天水讼'],
    艮: [33, '天山遁'],
    坤: [12, '天地否']
  },
  兑: {
    乾: [43, '泽天夬'],
    兑: [58, '兑为泽'],
    离: [49, '泽火革'],
    震: [17, '泽雷随'],
    巽: [28, '泽风大过'],
    坎: [47, '泽水困'],
    艮: [31, '泽山咸'],
    坤: [45, '泽地萃']
  },
  离: {
    乾: [14, '火天大有'],
    兑: [38, '火泽睽'],
    离: [30, '离为火'],
    震: [21, '火雷噬嗑'],
    巽: [50, '火风鼎'],
    坎: [64, '火水未济'],
    艮: [56, '火山旅'],
    坤: [35, '火地晋']
  },
  震: {
    乾: [34, '雷天大壮'],
    兑: [54, '雷泽归妹'],
    离: [55, '雷火丰'],
    震: [51, '震为雷'],
    巽: [32, '雷风恒'],
    坎: [40, '雷水解'],
    艮: [62, '雷山小过'],
    坤: [16, '雷地豫']
  },
  巽: {
    乾: [9, '风天小畜'],
    兑: [61, '风泽中孚'],
    离: [37, '风火家人'],
    震: [42, '风雷益'],
    巽: [57, '巽为风'],
    坎: [59, '风水涣'],
    艮: [53, '风山渐'],
    坤: [20, '风地观']
  },
  坎: {
    乾: [5, '水天需'],
    兑: [60, '水泽节'],
    离: [63, '水火既济'],
    震: [3, '水雷屯'],
    巽: [48, '水风井'],
    坎: [29, '坎为水'],
    艮: [39, '水山蹇'],
    坤: [8, '水地比']
  },
  艮: {
    乾: [26, '山天大畜'],
    兑: [41, '山泽损'],
    离: [22, '山火贲'],
    震: [27, '山雷颐'],
    巽: [18, '山风蛊'],
    坎: [4, '山水蒙'],
    艮: [52, '艮为山'],
    坤: [23, '山地剥']
  },
  坤: {
    乾: [11, '地天泰'],
    兑: [19, '地泽临'],
    离: [36, '地火明夷'],
    震: [24, '地雷复'],
    巽: [46, '地风升'],
    坎: [7, '地水师'],
    艮: [15, '地山谦'],
    坤: [2, '坤为地']
  }
};

const GENERATES = new Map([
  ['木', '火'],
  ['火', '土'],
  ['土', '金'],
  ['金', '水'],
  ['水', '木']
]);

const CONTROLS = new Map([
  ['木', '土'],
  ['土', '水'],
  ['水', '火'],
  ['火', '金'],
  ['金', '木']
]);

function parseArgs(argv) {
  const args = {};
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token.startsWith('--')) {
      continue;
    }
    const eq = token.indexOf('=');
    if (eq >= 0) {
      args[token.slice(2, eq)] = token.slice(eq + 1);
    } else {
      const key = token.slice(2);
      const next = argv[index + 1];
      if (next && !next.startsWith('--')) {
        args[key] = next;
        index += 1;
      } else {
        args[key] = true;
      }
    }
  }
  return args;
}

function ok(payload) {
  return { ok: true, ...payload };
}

function fail(message, details = {}) {
  return { ok: false, error: message, ...details };
}

function normalizeMod(value, base) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric <= 0) {
    throw new Error(`取数必须为正数，收到：${value}`);
  }
  const remainder = Math.trunc(Math.abs(numeric)) % base;
  return remainder === 0 ? base : remainder;
}

function trigramByNumberSeed(seed) {
  return TRIGRAM_BY_NUMBER.get(normalizeMod(seed, 8));
}

function movingLineBySeed(seed) {
  return normalizeMod(seed, 6);
}

function hexagramFromTrigrams(upper, lower) {
  const pair = HEXAGRAM_MATRIX[upper.name]?.[lower.name];
  if (!pair) {
    throw new Error(`六十四卦表缺少组合：${upper.name}/${lower.name}`);
  }
  return {
    number: pair[0],
    name: pair[1],
    upper,
    lower,
    lines: [...lower.lines, ...upper.lines]
  };
}

function trigramFromLines(lines) {
  const trigram = TRIGRAM_BY_LINES.get(lines.join(''));
  if (!trigram) {
    throw new Error(`三爻组合无法识别：${lines.join('')}`);
  }
  return trigram;
}

function hexagramFromLines(lines) {
  const lower = trigramFromLines(lines.slice(0, 3));
  const upper = trigramFromLines(lines.slice(3, 6));
  return hexagramFromTrigrams(upper, lower);
}

function relationBetween(bodyElement, useElement) {
  if (bodyElement === useElement) {
    return {
      type: '比和',
      summary: '体用同气，推进较平稳，但仍需看互卦和变卦。'
    };
  }
  if (GENERATES.get(useElement) === bodyElement) {
    return {
      type: '用生体',
      summary: '所问之事或外部条件生助主体，整体偏有利。'
    };
  }
  if (GENERATES.get(bodyElement) === useElement) {
    return {
      type: '体生用',
      summary: '主体主动付出、消耗或投入较多。'
    };
  }
  if (CONTROLS.get(bodyElement) === useElement) {
    return {
      type: '体克用',
      summary: '主体能制约事情，但需要行动成本和管理成本。'
    };
  }
  if (CONTROLS.get(useElement) === bodyElement) {
    return {
      type: '用克体',
      summary: '所问之事对主体形成压力或阻碍。'
    };
  }
  throw new Error(`五行关系无法识别：体=${bodyElement}，用=${useElement}`);
}

function buildChart({ method, upperSeed, lowerSeed, movingSeed, context = {}, process = [] }) {
  const upper = trigramByNumberSeed(upperSeed);
  const lower = trigramByNumberSeed(lowerSeed);
  const movingLine = movingLineBySeed(movingSeed);
  const original = hexagramFromTrigrams(upper, lower);
  const changedLines = [...original.lines];
  changedLines[movingLine - 1] = changedLines[movingLine - 1] === 1 ? 0 : 1;
  const changed = hexagramFromLines(changedLines);
  const mutualLower = trigramFromLines(original.lines.slice(1, 4));
  const mutualUpper = trigramFromLines(original.lines.slice(2, 5));
  const mutual = hexagramFromTrigrams(mutualUpper, mutualLower);
  const body = movingLine <= 3 ? upper : lower;
  const use = movingLine <= 3 ? lower : upper;
  const relation = relationBetween(body.element, use.element);

  return ok({
    method,
    context,
    seeds: {
      upper: upperSeed,
      lower: lowerSeed,
      moving: movingSeed
    },
    process,
    trigrams: {
      upper: formatTrigram(upper),
      lower: formatTrigram(lower),
      body: formatTrigram(body),
      use: formatTrigram(use)
    },
    movingLine,
    hexagrams: {
      original: formatHexagram(original),
      mutual: formatHexagram(mutual),
      changed: formatHexagram(changed)
    },
    bodyUseRelation: relation
  });
}

function formatTrigram(trigram) {
  return {
    number: trigram.number,
    name: trigram.name,
    symbol: trigram.symbol,
    element: trigram.element,
    linesBottomToTop: trigram.lines
  };
}

function formatHexagram(hexagram) {
  return {
    number: hexagram.number,
    name: hexagram.name,
    upper: formatTrigram(hexagram.upper),
    lower: formatTrigram(hexagram.lower),
    linesBottomToTop: hexagram.lines
  };
}

function parseDateTime(input) {
  if (!input) {
    throw new Error('缺少时间。请提供 --datetime，例如 "2026-05-27 15:30"。');
  }
  const text = String(input).trim();
  if (/[zZ]$|[+-]\d{2}:?\d{2}$/.test(text)) {
    const date = new Date(text);
    if (Number.isNaN(date.getTime())) {
      throw new Error(`无法解析时间：${input}`);
    }
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    })
      .formatToParts(date)
      .reduce((acc, part) => {
        if (part.type !== 'literal') acc[part.type] = part.value;
        return acc;
      }, {});
    return {
      year: Number(parts.year),
      month: Number(parts.month),
      day: Number(parts.day),
      hour: Number(parts.hour),
      minute: Number(parts.minute),
      second: Number(parts.second)
    };
  }

  const match = text.match(/^(\d{4})[-/年](\d{1,2})[-/月](\d{1,2})(?:日)?(?:[ T](\d{1,2})(?::(\d{1,2}))?(?::(\d{1,2}))?)?$/);
  if (!match) {
    throw new Error(`无法解析时间：${input}`);
  }
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: match[4] === undefined ? 0 : Number(match[4]),
    minute: match[5] === undefined ? 0 : Number(match[5]),
    second: match[6] === undefined ? 0 : Number(match[6])
  };
}

function hourBranch(hour) {
  const normalizedHour = ((Number(hour) % 24) + 24) % 24;
  if (normalizedHour === 23 || normalizedHour === 0) return '子';
  if (normalizedHour <= 2) return '丑';
  if (normalizedHour <= 4) return '寅';
  if (normalizedHour <= 6) return '卯';
  if (normalizedHour <= 8) return '辰';
  if (normalizedHour <= 10) return '巳';
  if (normalizedHour <= 12) return '午';
  if (normalizedHour <= 14) return '未';
  if (normalizedHour <= 16) return '申';
  if (normalizedHour <= 18) return '酉';
  if (normalizedHour <= 20) return '戌';
  return '亥';
}

function lunarContextFromDateTime(datetime) {
  const fields = parseDateTime(datetime);
  const solar = Solar.fromYmdHms(fields.year, fields.month, fields.day, fields.hour, fields.minute, fields.second);
  const lunar = solar.getLunar();
  const lunarMonth = lunar.getMonth();
  const yearBranch = lunar.getYearZhi();
  const timeBranch = hourBranch(fields.hour);
  return {
    timezone: 'Asia/Shanghai',
    solar: {
      year: fields.year,
      month: fields.month,
      day: fields.day,
      hour: fields.hour,
      minute: fields.minute,
      second: fields.second,
      text: `${fields.year}-${String(fields.month).padStart(2, '0')}-${String(fields.day).padStart(2, '0')} ${String(fields.hour).padStart(2, '0')}:${String(fields.minute).padStart(2, '0')}:${String(fields.second).padStart(2, '0')}`
    },
    lunar: {
      year: lunar.getYear(),
      month: Math.abs(lunarMonth),
      day: lunar.getDay(),
      isLeapMonth: lunarMonth < 0,
      text: lunar.toString(),
      yearGanZhi: lunar.getYearInGanZhi(),
      yearBranch,
      yearBranchNumber: BRANCH_NUMBERS[yearBranch],
      timeBranch,
      timeBranchNumber: BRANCH_NUMBERS[timeBranch]
    }
  };
}

function chartByTime(args) {
  const context = lunarContextFromDateTime(args.datetime);
  const { yearBranchNumber, month, day, timeBranchNumber } = context.lunar;
  const upperSeed = yearBranchNumber + month + day;
  const lowerSeed = upperSeed + timeBranchNumber;
  return buildChart({
    method: 'time',
    upperSeed,
    lowerSeed,
    movingSeed: lowerSeed,
    context: {
      question: args.question || null,
      ...context
    },
    process: [
      `上卦数 = 年支数${yearBranchNumber} + 农历月${month} + 农历日${day} = ${upperSeed}`,
      `下卦数 = 上卦数${upperSeed} + 时支数${timeBranchNumber} = ${lowerSeed}`,
      `动爻数 = ${lowerSeed}`
    ]
  });
}

function parseNumberList(raw, key = 'numbers') {
  if (!raw) {
    throw new Error(`缺少 --${key}`);
  }
  const numbers = String(raw)
    .split(/[,\s，、]+/)
    .filter(Boolean)
    .map((item) => Number(item));
  if (numbers.some((item) => !Number.isFinite(item) || item <= 0)) {
    throw new Error(`--${key} 只能包含正数：${raw}`);
  }
  return numbers.map((item) => Math.trunc(item));
}

function chartByNumbers(args) {
  const numbers = parseNumberList(args.numbers);
  if (numbers.length < 2) {
    throw new Error('数字起卦至少需要两个数字。');
  }
  const upperSeed = numbers[0];
  const lowerSeed = numbers[1];
  const movingSeed = numbers.length >= 3 ? numbers[2] : numbers[0] + numbers[1];
  return buildChart({
    method: 'numbers',
    upperSeed,
    lowerSeed,
    movingSeed,
    context: { numbers },
    process: [
      `上卦数 = 第一个数 ${upperSeed}`,
      `下卦数 = 第二个数 ${lowerSeed}`,
      numbers.length >= 3 ? `动爻数 = 第三个数 ${movingSeed}` : `动爻数 = 两数之和 ${numbers[0]} + ${numbers[1]} = ${movingSeed}`
    ]
  });
}

function chartByText(args, method = 'text') {
  const text = args.text || args.name;
  if (!text) {
    throw new Error('缺少 --text 或 --name。');
  }
  const chars = Array.from(String(text));
  const strokes = parseNumberList(args.strokes, 'strokes');
  if (strokes.length !== chars.length) {
    throw new Error(`笔画数数量必须等于字数。字数=${chars.length}，笔画数数量=${strokes.length}`);
  }
  let upperSeed;
  let lowerSeed;
  let movingSeed;
  const process = [];
  let context = { text, chars, strokes };

  if (chars.length === 1) {
    const timeContext = lunarContextFromDateTime(args.datetime);
    const hourSeed = timeContext.lunar.timeBranchNumber;
    upperSeed = strokes[0];
    lowerSeed = hourSeed;
    movingSeed = strokes[0] + hourSeed;
    context = { ...context, ...timeContext };
    process.push(`单字上卦数 = 笔画数 ${upperSeed}`);
    process.push(`单字下卦数 = 起卦时支数 ${lowerSeed}`);
    process.push(`动爻数 = 笔画数${strokes[0]} + 时支数${hourSeed} = ${movingSeed}`);
  } else {
    const splitAt = Math.ceil(chars.length / 2);
    const upperStrokes = strokes.slice(0, splitAt);
    const lowerStrokes = strokes.slice(splitAt);
    upperSeed = upperStrokes.reduce((sum, item) => sum + item, 0);
    lowerSeed = lowerStrokes.reduce((sum, item) => sum + item, 0);
    movingSeed = strokes.reduce((sum, item) => sum + item, 0);
    process.push(`上卦数 = 前半字笔画和 ${upperStrokes.join('+')} = ${upperSeed}`);
    process.push(`下卦数 = 后半字笔画和 ${lowerStrokes.join('+')} = ${lowerSeed}`);
    process.push(`动爻数 = 全部笔画和 ${strokes.join('+')} = ${movingSeed}`);
  }

  return buildChart({
    method,
    upperSeed,
    lowerSeed,
    movingSeed,
    context,
    process
  });
}

function normalizeDirection(raw) {
  if (!raw) {
    throw new Error('缺少 --direction。');
  }
  const key = String(raw).trim().toLowerCase();
  const name = DIRECTION_TO_TRIGRAM.get(key);
  if (!name) {
    throw new Error(`无法识别方位：${raw}。可用：东、南、西、北、东南、东北、西南、西北。`);
  }
  return TRIGRAM_BY_NAME.get(name);
}

function chartByDirection(args) {
  const directionTrigram = normalizeDirection(args.direction);
  const timeContext = lunarContextFromDateTime(args.datetime);
  const hourSeed = timeContext.lunar.timeBranchNumber;
  return buildChart({
    method: 'direction',
    upperSeed: directionTrigram.number,
    lowerSeed: hourSeed,
    movingSeed: directionTrigram.number + hourSeed,
    context: {
      direction: args.direction,
      directionTrigram: formatTrigram(directionTrigram),
      ...timeContext
    },
    process: [
      `上卦数 = 方位卦 ${directionTrigram.name}${directionTrigram.number}`,
      `下卦数 = 起卦时支数 ${hourSeed}`,
      `动爻数 = 方位卦数${directionTrigram.number} + 时支数${hourSeed} = ${directionTrigram.number + hourSeed}`
    ]
  });
}

function chartBySound(args) {
  const count = Number(args.count);
  if (!Number.isFinite(count) || count <= 0) {
    throw new Error('声音起卦需要正整数 --count。');
  }
  const timeContext = lunarContextFromDateTime(args.datetime);
  const hourSeed = timeContext.lunar.timeBranchNumber;
  return buildChart({
    method: 'sound',
    upperSeed: Math.trunc(count),
    lowerSeed: hourSeed,
    movingSeed: Math.trunc(count) + hourSeed,
    context: {
      count: Math.trunc(count),
      ...timeContext
    },
    process: [
      `上卦数 = 声音次数 ${Math.trunc(count)}`,
      `下卦数 = 起卦时支数 ${hourSeed}`,
      `动爻数 = 声音次数${Math.trunc(count)} + 时支数${hourSeed} = ${Math.trunc(count) + hourSeed}`
    ]
  });
}

function chartByExternal(args) {
  if (args.count) {
    return { ...chartBySound(args), method: 'external-omen' };
  }
  if (args.direction) {
    return { ...chartByDirection(args), method: 'external-omen' };
  }
  throw new Error('外应起卦需要把外应转成可计算信息，例如 --count、--direction、--datetime。纯文字外应只作取象参考。');
}

function chartByRandom(args) {
  const numbers = args.numbers ? parseNumberList(args.numbers) : [randomInt(1, 1000), randomInt(1, 1000), randomInt(1, 1000)];
  return chartByNumbers({ ...args, numbers: numbers.join(',') });
}

export function buildFromArgs(args) {
  const method = String(args.method || '').trim().toLowerCase();
  switch (method) {
    case 'time':
    case '时间':
      return chartByTime(args);
    case 'numbers':
    case 'number':
    case '数字':
      return chartByNumbers(args);
    case 'text':
    case 'character':
    case 'characters':
    case '汉字':
    case '测字':
      return chartByText(args, 'text');
    case 'name':
    case '姓名':
    case '称谓':
      return chartByText(args, 'name');
    case 'direction':
    case '方位':
      return chartByDirection(args);
    case 'sound':
    case '声音':
      return chartBySound(args);
    case 'external':
    case 'omen':
    case '外应':
      return chartByExternal(args);
    case 'random':
    case '随机':
      return { ...chartByRandom(args), method: 'random' };
    default:
      throw new Error('缺少或无法识别 --method。可用：time, numbers, text, name, direction, sound, external, random。');
  }
}

export {
  TRIGRAMS,
  HEXAGRAM_MATRIX,
  BRANCH_NUMBERS,
  buildChart,
  hexagramFromTrigrams,
  hexagramFromLines,
  lunarContextFromDateTime,
  normalizeMod
};

function main() {
  try {
    const args = parseArgs(process.argv.slice(2));
    const result = buildFromArgs(args);
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.log(JSON.stringify(fail(error.message), null, 2));
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
