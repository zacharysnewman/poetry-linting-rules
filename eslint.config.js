import poetry from "./src/index.js"

export default [{ files: ["examples/**/*.js"], ...poetry.configs.recommended }]
