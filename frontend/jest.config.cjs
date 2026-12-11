module.exports = {
  testEnvironment: 'jsdom',
  testMatch: ['**/src/**/*.test.jsx'],
  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest',
  },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
}
