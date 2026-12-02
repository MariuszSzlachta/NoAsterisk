const { jest: baseConfig } = require('./package.json');

const fullCoverage = {
  statements: 100,
  branches: 100,
  functions: 100,
  lines: 100,
};

module.exports = {
  ...baseConfig,
  roots: [
    '<rootDir>/privacy',
    '<rootDir>/shared/infrastructure/database/schema',
    '<rootDir>/../test',
  ],
  testRegex: [
    '[/\\\\]privacy[/\\\\].*\\.spec\\.ts$',
    'privacy-data-access-.*\\.schema\\.spec\\.ts$',
    'privacy-data-access\\.e2e-spec\\.ts$',
  ],
  testPathIgnorePatterns: ['\\.integration\\.spec\\.ts$'],
  collectCoverageFrom: [
    'app.module.ts',
    'vault-protocol/vault-protocol.module.ts',
    'privacy/**/*.ts',
    '!privacy/**/index.ts',
    '!privacy/**/types.ts',
    '!privacy/**/*.port.ts',
    '!privacy/**/*.token.ts',
    '!privacy/**/*.spec.ts',
    '!privacy/**/test-support/**',
    '!privacy/testing/**',
    'shared/infrastructure/database/schema/privacy-data-access-*/privacy-data-access-*.schema.ts',
  ],
  coverageDirectory: '../coverage/privacy',
  coverageThreshold: {
    './src/app.module.ts': fullCoverage,
    './src/vault-protocol/vault-protocol.module.ts': fullCoverage,
    './src/privacy/**/*.ts': fullCoverage,
    './src/shared/infrastructure/database/schema/privacy-data-access-*/privacy-data-access-*.schema.ts':
      fullCoverage,
  },
};
