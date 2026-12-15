import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import boundaries from 'eslint-plugin-boundaries';

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.recommended,

  {
    files: ['src/**/*.ts'],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: { boundaries },
    settings: {
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './tsconfig.json',
        },
      },
      'boundaries/elements': [
        { type: 'shared-ui',   pattern: 'src/app/shared/ui/**' },
        { type: 'shared-da',   pattern: 'src/app/shared/data-access/**' },
        { type: 'shared-util', pattern: 'src/app/shared/util/**' },
        { type: 'core',        pattern: 'src/app/core/**' },

        { type: 'feature',     pattern: 'src/app/features/staff/*/feature-*', capture: ['domain'] },
        { type: 'domain-ui',   pattern: 'src/app/features/staff/*/ui',       capture: ['domain'] },
        { type: 'domain-da',   pattern: 'src/app/features/staff/*/data-access', capture: ['domain'] },
        { type: 'domain-util', pattern: 'src/app/features/staff/*/util',     capture: ['domain'] },

        { type: 'feature',     pattern: 'src/app/features/auth/feature-*',   capture: ['domain'] },
        { type: 'domain-ui',   pattern: 'src/app/features/auth/ui',          capture: ['domain'] },
        { type: 'domain-da',   pattern: 'src/app/features/auth/data-access', capture: ['domain'] },
        { type: 'domain-util', pattern: 'src/app/features/auth/util',        capture: ['domain'] },
      ],
    },
    rules: {
      'boundaries/dependencies': ['error', {
        default: 'disallow',
        message: '{{from.type}} no puede importar {{to.type}}',
        policies: [
          {
            from: { element: { type: 'core' } },
            allow: {
              to: [
                { element: { type: 'core' } },
                { element: { type: 'shared-ui' } },
                { element: { type: 'shared-da' } },
                { element: { type: 'shared-util' } },
              ],
            },
          },

          {
            from: { element: { type: 'shared-ui' } },
            allow: {
              to: [
                { element: { type: 'shared-ui' } },
                { element: { type: 'shared-da' } },     
                { element: { type: 'shared-util' } },
              ],
            },
          },
          {
            from: { element: { type: 'shared-da' } },
            allow: {
              to: [
                { element: { type: 'shared-da' } },
                { element: { type: 'shared-util' } },
              ],
            },
          },
          {
            from: { element: { type: 'shared-util' } },
            allow: { to: { element: { type: 'shared-util' } } },
          },

          {
            from: { element: { type: 'feature' } },
            allow: {
              to: [
                { element: { type: 'feature' } },
                { element: { type: 'domain-ui' } },
                { element: { type: 'domain-da' } },
                { element: { type: 'domain-util' } },
                { element: { type: 'shared-ui' } },
                { element: { type: 'shared-da' } },
                { element: { type: 'shared-util' } },
                { element: { type: 'core' } },
              ],
            },
          },

          {
            from: { element: { type: 'domain-ui' } },
            allow: {
              to: [
                { element: { type: 'domain-ui' } },
                { element: { type: 'domain-da' } },     
                { element: { type: 'domain-util' } },
                { element: { type: 'shared-ui' } },
                { element: { type: 'shared-util' } },
              ],
            },
          },

          {
            from: { element: { type: 'domain-da' } },
            allow: {
              to: [
                { element: { type: 'domain-da' } },
                { element: { type: 'domain-util' } },
                { element: { type: 'shared-da' } },
                { element: { type: 'shared-util' } },
                { element: { type: 'core' } },          
              ],
            },
          },

          // ---- DOMAIN UTIL ----
          {
            from: { element: { type: 'domain-util' } },
            allow: {
              to: [
                { element: { type: 'domain-util' } },
                { element: { type: 'domain-da' } },     
                { element: { type: 'shared-util' } },
                { element: { type: 'core' } },          
              ],
            },
          },

          {
            from: { element: { type: 'feature', captured: { domain: 'calendar' } } },
            allow: { to: { element: { type: 'feature', captured: { domain: 'holidays' } } } },
          },
          {
            from: { element: { type: 'feature', captured: { domain: 'schedules' } } },
            allow: { to: { element: { type: 'feature', captured: { domain: 'practitioners' } } } },
          },
          {
            from: { element: { type: 'feature', captured: { domain: 'period-assignments' } } },
            allow: {
              to: [
                { element: { type: 'feature', captured: { domain: 'periods' } } },
                { element: { type: 'feature', captured: { domain: 'practitioners' } } },
              ],
            },
          },
          {
            from: { element: { type: 'feature', captured: { domain: 'practitioner-documents' } } },
            allow: {
              to: [
                { element: { type: 'feature', captured: { domain: 'practitioners' } } },
                { element: { type: 'feature', captured: { domain: 'document-types' } } },
              ],
            },
          },
        ],
      }],

      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': ['warn', {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
      }],
      '@typescript-eslint/no-unused-expressions': 'warn',
    },
  },
);