module.exports = {
  preset: 'react-native',
  // babel-preset-expo가 process.env.EXPO_PUBLIC_*를 ESM 모듈 import로 바꾸는데 jest가 못 읽어 CJS로 대신한다
  moduleNameMapper: {
    '^expo/virtual/env$': '<rootDir>/__mocks__/expoVirtualEnv.js',
  },
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/statics/**',
  ],
};
