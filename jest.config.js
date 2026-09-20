module.exports = {
  preset: 'react-native',
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    // 목업 응답 데이터 — 로직이 없다
    '!src/apis/dummyData.ts',
    '!src/statics/**',
  ],
};
