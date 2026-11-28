module.exports = {
  root: true,
  env: { browser: true, es2022: true },
  extends: ['airbnb', 'airbnb/hooks', 'plugin:jsx-a11y/recommended'],
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  rules: { 'max-len': 'off', 'no-await-in-loop': 'off', 'no-restricted-syntax': 'off', 'react/function-component-definition': 'off', 'react/no-array-index-key': 'off', 'jsx-a11y/label-has-associated-control': ['error', { assert: 'either' }], 'no-nested-ternary': 'off', 'react/jsx-no-useless-fragment': 'off', 'react/forbid-prop-types': 'off', 'react/require-default-props': 'off', 'react/jsx-props-no-spreading': 'off', 'react/react-in-jsx-scope': 'off', 'import/extensions': 'off', 'react/prop-types': 'off', 'no-console': 'error' },
  settings: { 'import/resolver': { node: { extensions: ['.js', '.jsx'] } } },
};
