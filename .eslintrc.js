module.exports = {
    env: {
        es6: true,
        browser: true,
        es2021: true,
    },
    extends: ['react-app', 'eslint:recommended', 'prettier'],
    parser: '@typescript-eslint/parser',
    parserOptions: {
        ecmaFeatures: {
            jsx: true,
        },
        ecmaVersion: 'latest',
        sourceType: 'module',
    },
    rules: {
        'no-console': ['error'],
        '@typescript-eslint/no-unused-vars': 'off',
    },
    plugins: ['prettier'],
}
