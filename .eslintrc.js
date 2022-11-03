module.exports = {
    env: {
        es6: true,
        browser: true,
        es2021: true,
    },
    extends: ['react-app'],
    parser: '@typescript-eslint/parser',
    parserOptions: {
        ecmaFeatures: {
            jsx: true,
        },
        ecmaVersion: 'latest',
        sourceType: 'module',
    },
    rules: {
        'no-console': 'warn',
    },
    plugins: ['prettier'],
}
