/// <reference types="node" />
import css from '@eslint/css';
import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
    {
        ignores: ['dist/**', 'node_modules/**', 'public/**']
    },
    {
        files: ['**/*.{ts,js}'],
        extends: [js.configs.recommended, ...tseslint.configs.strictTypeChecked],
        languageOptions: {
            parserOptions: {
                projectService: {
                    allowDefaultProject: ['eslint.config.js']
                },
                tsconfigRootDir: import.meta.dirname
            }
        },
        rules: {
            '@typescript-eslint/no-explicit-any': 'error',
            '@typescript-eslint/explicit-function-return-type': 'warn',
            '@typescript-eslint/no-non-null-assertion': 'warn',
            'no-console': ['warn', { allow: ['warn', 'error'] }]
        }
    },
    {
        files: ['**/*.css'],
        plugins: { css },
        language: 'css/css',
        extends: ['css/recommended'],
        rules: {
            // Component styles still rely on !important; enable once those are untangled
            'css/no-important': 'off',
            // Custom properties are defined in variables.css, which a per-file lint cannot see
            'css/no-invalid-properties': ['error', { allowUnknownVariables: true }],
            // Progressive enhancements: a browser without one still shows a working page
            'css/use-baseline': [
                'error',
                {
                    allowAtRules: ['property', 'view-transition'],
                    allowProperties: [
                        'backdrop-filter',
                        'content-visibility',
                        'overscroll-behavior',
                        'scrollbar-color',
                        'scrollbar-gutter',
                        'scrollbar-width',
                        'user-select',
                        'view-transition-name'
                    ],
                    allowPropertyValues: { 'text-wrap': ['balance', 'pretty'] },
                    allowSelectors: [
                        'selection',
                        'view-transition',
                        'view-transition-group',
                        'view-transition-new',
                        'view-transition-old'
                    ]
                }
            ],
            // Files wrap themselves in a layer, so their @imports need none
            'css/use-layers': ['error', { requireImportLayers: false }],
            'no-restricted-syntax': [
                'error',
                {
                    selector:
                        'Declaration[property=/^font(-size)?$/] > Value > Dimension[unit="rem"][value=/^0?\\.([0-6]\\d*|7([0-4]\\d*)?)$/]',
                    message: 'Under 12px on phones: use max(<size>, var(--fs-min, 0px))'
                },
                {
                    selector:
                        'Declaration[property=/^font(-size)?$/] > Value > Dimension[unit="px"][value=/^([0-9]|1[01])(\\.\\d+)?$/]',
                    message: 'Under 12px on phones: use max(<size>, var(--fs-min, 0px))'
                }
            ]
        }
    }
);
