import js from '@eslint/js';
import reactPlugin from 'eslint-plugin-react';
import reactHooksPlugin from 'eslint-plugin-react-hooks';

export default [
    js.configs.recommended,
    {
        files: ['src/**/*.{js,jsx}'],
        plugins: {
            react: reactPlugin,
            'react-hooks': reactHooksPlugin,
        },
        languageOptions: {
            parserOptions: {
                ecmaVersion: 'latest',
                sourceType: 'module',
                ecmaFeatures: { jsx: true },
            },
            globals: {
                window: 'readonly',
                document: 'readonly',
                console: 'readonly',
                process: 'readonly',
                setTimeout: 'readonly',
                clearTimeout: 'readonly',
                setInterval: 'readonly',
                clearInterval: 'readonly',
                fetch: 'readonly',
                URL: 'readonly',
                FormData: 'readonly',
                HTMLElement: 'readonly',
            },
        },
        settings: {
            react: { version: 'detect' },
        },
        rules: {
            // React
            ...reactPlugin.configs.recommended.rules,
            'react/prop-types': 'off',         // Using TypeScript or runtime checks
            'react/react-in-jsx-scope': 'off', // Not needed with React 17+ new JSX transform

            // Hooks
            ...reactHooksPlugin.configs.recommended.rules,

            // General
            'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
            'no-console': ['warn', { allow: ['warn', 'error'] }],
            'prefer-const': 'error',
            'no-var': 'error',
        },
    },
    {
        // Ignore build output and dependencies
        ignores: ['dist/**', 'build/**', 'node_modules/**', 'public/**'],
    },
];
