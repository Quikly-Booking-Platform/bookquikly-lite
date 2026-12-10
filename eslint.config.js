import { configApp } from '@adonisjs/eslint-config'
import reactHooks from 'eslint-plugin-react-hooks'

export default configApp(
  {
    plugins: {
      'react-hooks': reactHooks,
    },
  },
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
      ],
    },
  },
  {
    files: ['inertia/**/*.ts', 'inertia/**/*.tsx'],
    rules: {
      '@unicorn/filename-case': 'off',
      '@typescript-eslint/naming-convention': 'off',
      '@unicorn/prefer-number-properties': 'off',
      'react-hooks/exhaustive-deps': 'off',
      '@adonisjs/prefer-adonisjs-inertia-link': 'off',
    },
  }
)
