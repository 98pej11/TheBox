/// <reference types="node" />
import fs from 'fs';
import path from 'path';
import dict from '../src/i18n/dict';

// src 안의 t('...') 호출을 모두 찾아, 영어·일본어 번역이 있고 {변수}가 맞는지 확인한다
const files: string[] = [];
const walk = (dir: string) => {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (/\.tsx?$/.test(name)) files.push(p);
  }
};
walk(path.join(__dirname, '../src'));
files.push(path.join(__dirname, '../App.tsx'));

const keys = new Set<string>();
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  for (const m of src.matchAll(/\bt\(\s*(['"])((?:\\.|(?!\1).)*)\1/g)) {
    keys.add(m[2].replace(/\\(['"\\])/g, '$1'));
  }
}
const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();

test('t() 호출이 하나 이상 있다', () => {
  expect(keys.size).toBeGreaterThan(0);
});

test.each([...keys])('%s', key => {
  const entry = dict[key];
  expect(entry).toBeDefined();
  expect(entry.en.trim()).not.toBe('');
  expect(entry.ja.trim()).not.toBe('');
  expect(vars(entry.en)).toBe(vars(key));
  expect(vars(entry.ja)).toBe(vars(key));
});

test('t()가 변수를 넣고 번역이 없으면 원문을 돌려준다', () => {
  const {t} = require('../src/i18n');
  expect(t('{n}초 뒤', {n: 5})).toBe('5초 뒤');
  expect(t('사전에 없는 문구')).toBe('사전에 없는 문구');
});
