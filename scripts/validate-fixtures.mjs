#!/usr/bin/env node

import assert from 'node:assert/strict';
import {
  buildChart,
  buildFromArgs,
  BRANCH_NUMBERS,
  HEXAGRAM_MATRIX,
  TRIGRAMS,
  lunarContextFromDateTime,
  normalizeMod
} from './meihua-chart.mjs';

function expectChart(result, expected) {
  assert.equal(result.ok, true);
  if (expected.originalName) assert.equal(result.hexagrams.original.name, expected.originalName);
  if (expected.originalNumber) assert.equal(result.hexagrams.original.number, expected.originalNumber);
  if (expected.mutualName) assert.equal(result.hexagrams.mutual.name, expected.mutualName);
  if (expected.changedName) assert.equal(result.hexagrams.changed.name, expected.changedName);
  if (expected.changedNumber) assert.equal(result.hexagrams.changed.number, expected.changedNumber);
  if (expected.movingLine) assert.equal(result.movingLine, expected.movingLine);
  if (expected.upper) assert.equal(result.trigrams.upper.name, expected.upper);
  if (expected.lower) assert.equal(result.trigrams.lower.name, expected.lower);
  if (expected.body) assert.equal(result.trigrams.body.name, expected.body);
  if (expected.use) assert.equal(result.trigrams.use.name, expected.use);
  if (expected.relation) assert.equal(result.bodyUseRelation.type, expected.relation);
}

function validateCoreTables() {
  assert.equal(TRIGRAMS.length, 8);
  assert.equal(new Set(TRIGRAMS.map((item) => item.number)).size, 8);
  assert.equal(new Set(TRIGRAMS.map((item) => item.name)).size, 8);
  assert.equal(new Set(Object.values(BRANCH_NUMBERS)).size, 12);

  let count = 0;
  const seenNumbers = new Set();
  const seenNames = new Set();
  for (const upper of Object.keys(HEXAGRAM_MATRIX)) {
    for (const lower of Object.keys(HEXAGRAM_MATRIX[upper])) {
      const [number, name] = HEXAGRAM_MATRIX[upper][lower];
      assert.equal(typeof number, 'number');
      assert.equal(typeof name, 'string');
      assert.ok(number >= 1 && number <= 64);
      seenNumbers.add(number);
      seenNames.add(name);
      count += 1;
    }
  }
  assert.equal(count, 64);
  assert.equal(seenNumbers.size, 64);
  assert.equal(seenNames.size, 64);
  assert.equal(normalizeMod(8, 8), 8);
  assert.equal(normalizeMod(6, 6), 6);
  assert.equal(normalizeMod(9, 8), 1);
  assert.equal(normalizeMod(7, 6), 1);
}

function validateExhaustiveTransforms() {
  for (let upper = 1; upper <= 8; upper += 1) {
    for (let lower = 1; lower <= 8; lower += 1) {
      for (let moving = 1; moving <= 6; moving += 1) {
        const result = buildChart({
          method: 'test',
          upperSeed: upper,
          lowerSeed: lower,
          movingSeed: moving
        });
        assert.equal(result.ok, true);
        assert.equal(result.movingLine, moving);
        assert.equal(result.hexagrams.original.linesBottomToTop.length, 6);
        assert.equal(result.hexagrams.mutual.linesBottomToTop.length, 6);
        assert.equal(result.hexagrams.changed.linesBottomToTop.length, 6);

        const originalLines = result.hexagrams.original.linesBottomToTop;
        const changedLines = result.hexagrams.changed.linesBottomToTop;
        for (let line = 1; line <= 6; line += 1) {
          if (line === moving) {
            assert.notEqual(changedLines[line - 1], originalLines[line - 1]);
          } else {
            assert.equal(changedLines[line - 1], originalLines[line - 1]);
          }
        }

        if (moving <= 3) {
          assert.equal(result.trigrams.use.name, result.trigrams.lower.name);
          assert.equal(result.trigrams.body.name, result.trigrams.upper.name);
        } else {
          assert.equal(result.trigrams.use.name, result.trigrams.upper.name);
          assert.equal(result.trigrams.body.name, result.trigrams.lower.name);
        }
      }
    }
  }
}

function validateFixtures() {
  const timeContext = lunarContextFromDateTime('2026-05-27 15:30');
  assert.equal(timeContext.solar.text, '2026-05-27 15:30:00');
  assert.equal(timeContext.lunar.month, 4);
  assert.equal(timeContext.lunar.day, 11);
  assert.equal(timeContext.lunar.yearBranch, '午');
  assert.equal(timeContext.lunar.yearBranchNumber, 7);
  assert.equal(timeContext.lunar.timeBranch, '申');
  assert.equal(timeContext.lunar.timeBranchNumber, 9);

  expectChart(
    buildFromArgs({
      method: 'time',
      datetime: '2026-05-27 15:30'
    }),
    {
      upper: '坎',
      lower: '艮',
      originalName: '水山蹇',
      originalNumber: 39,
      mutualName: '火水未济',
      changedName: '水火既济',
      changedNumber: 63,
      movingLine: 1,
      body: '坎',
      use: '艮',
      relation: '用克体'
    }
  );

  expectChart(
    buildFromArgs({
      method: 'numbers',
      numbers: '8,17,23'
    }),
    {
      upper: '坤',
      lower: '乾',
      originalName: '地天泰',
      originalNumber: 11,
      mutualName: '雷泽归妹',
      changedName: '水天需',
      changedNumber: 5,
      movingLine: 5,
      body: '乾',
      use: '坤',
      relation: '用生体'
    }
  );

  expectChart(
    buildFromArgs({
      method: 'text',
      text: '成',
      strokes: '6',
      datetime: '2026-05-27 15:30'
    }),
    {
      upper: '坎',
      lower: '乾',
      originalName: '水天需',
      originalNumber: 5,
      movingLine: 3,
      body: '坎',
      use: '乾',
      relation: '用生体'
    }
  );

  expectChart(
    buildFromArgs({
      method: 'direction',
      direction: '巽',
      datetime: '2026-05-27 15:30'
    }),
    {
      upper: '巽',
      lower: '乾',
      originalName: '风天小畜',
      originalNumber: 9,
      movingLine: 2,
      body: '巽',
      use: '乾',
      relation: '用克体'
    }
  );

  expectChart(
    buildFromArgs({
      method: 'sound',
      count: '3',
      datetime: '2026-05-27 15:30'
    }),
    {
      upper: '离',
      lower: '乾',
      originalName: '火天大有',
      originalNumber: 14,
      movingLine: 6,
      body: '乾',
      use: '离',
      relation: '用克体'
    }
  );
}

function validateInputGuards() {
  assert.throws(() => buildFromArgs({ method: 'text', text: '成' }), /缺少 --strokes/);
  assert.throws(() => buildFromArgs({ method: 'numbers', numbers: '8' }), /至少需要两个数字/);
  assert.throws(() => buildFromArgs({ method: 'external', note: '灯忽然灭了' }), /外应起卦需要把外应转成可计算信息/);
}

validateCoreTables();
validateExhaustiveTransforms();
validateFixtures();
validateInputGuards();

console.log('MEIHUAYISHU validation passed.');
