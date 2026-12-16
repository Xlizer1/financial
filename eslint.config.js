const expo = require('eslint-config-expo/flat');

// Dependencies point inward: ui and infrastructure -> application -> domain.
const layer = (name, forbidden, message) => ({
  files: [`src/${name}/**`],
  rules: { 'no-restricted-imports': ['error', { patterns: [{ regex: forbidden, message }] }] },
});

module.exports = [
  ...expo,
  { ignores: ['android/**', 'dist/**', 'coverage/**'] },
  layer('domain', '^(?!\\./)', 'The domain imports nothing outside itself.'),
  layer(
    'application',
    '^(?!\\./|\\.\\./domain/)',
    'The application layer imports only the domain.',
  ),
  layer('infrastructure', '/ui/', 'Infrastructure does not know about the UI.'),
  layer(
    'ui',
    '/infrastructure/',
    'The UI reaches infrastructure only through the application layer.',
  ),
];
