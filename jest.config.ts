/** @type {import('jest').Config} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "jsdom",
  transform: {
    "^.+\\.(ts|tsx)$": [
      "ts-jest",
      {
        tsconfig: {
          jsx: "react-jsx",
        },
      },
    ],
  },
  setupFilesAfterEnv: ["<rootDir>/setupTests.ts"],
  testMatch: [
    "<rootDir>/tests/**/*.(spec|test).[jt]s?(x)",
      "<rootDir>/src/**/__tests__/**/*.(spec|test).[jt]s?(x)",

    "<rootDir>/src/**/*.test.[jt]s?(x)",
  ],
  moduleFileExtensions: ["ts", "tsx", "js", "jsx", "json", "node"],
  collectCoverageFrom: [
    "src/**/*.{js,jsx,ts,tsx}",
    "tests/**/*.{js,jsx,ts,tsx}",
  ],
  transformIgnorePatterns: ["/node_modules/(?!(qrcode.react)/)"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "\\.(css|less|scss|sass)$": "identity-obj-proxy",
    "\\.(png|jpg|jpeg|gif|svg)$": "<rootDir>/__mocks__/fileMock.js",
  },
};
