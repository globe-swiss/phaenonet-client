import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import angular from 'angular-eslint';
import sheriff from '@softarc/eslint-plugin-sheriff';
import eslintConfigPrettier from 'eslint-config-prettier';
import eslintPluginPrettier from 'eslint-plugin-prettier';

export default tseslint.config(
  {
    ignores: ['dist/**/*', 'src/assets/**/*']
  },
  {
    files: ['src/**/*.ts'],
    extends: [
      js.configs.recommended,
      ...angular.configs.tsRecommended,
      ...tseslint.configs.recommended,
      ...tseslint.configs.recommendedTypeChecked
    ],
    languageOptions: {
      parserOptions: {
        project: ['tsconfig.json']
      }
    },
    processor: angular.processInlineTemplates,
    rules: {
      // Keep existing app-specific selectors
      '@angular-eslint/component-selector': [
        'error',
        {
          prefix: 'app',
          style: 'kebab-case',
          type: 'element'
        }
      ],
      '@angular-eslint/directive-selector': [
        'error',
        {
          prefix: 'app',
          style: 'camelCase',
          type: 'attribute'
        }
      ],
      // Pre-existing config overrides
      '@typescript-eslint/consistent-type-definitions': 'error',
      '@typescript-eslint/dot-notation': 'off',
      '@typescript-eslint/explicit-member-accessibility': [
        'off',
        {
          accessibility: 'explicit'
        }
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_'
        }
      ],
      // New rules from angular-eslint v22 recommended set — disable those
      // that would require widespread component changes
      '@angular-eslint/prefer-on-push-component-change-detection': 'off'
      // The template accessibility checks below are better handled in
      // the HTML-specific config
    }
  },
  {
    files: ['src/**/*.ts'],
    rules: {
      'brace-style': ['error', '1tbs'],
      'id-blacklist': 'off',
      'id-match': 'off',
      'no-underscore-dangle': 'off',
      'no-unused-vars': 'off'
    }
  },
  {
    ...sheriff.configs.all
  },
  {
    files: ['src/**/*.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
    rules: {
      // autofocus is used intentionally in login/register forms
      '@angular-eslint/template/no-autofocus': 'off'
    }
  },
  // Prettier must be last to override other rules
  eslintConfigPrettier,
  {
    plugins: {
      prettier: eslintPluginPrettier
    },
    rules: {
      'prettier/prettier': 'error'
    }
  }
);
