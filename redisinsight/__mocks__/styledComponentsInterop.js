// The @redis-ui CJS builds read `require('styled-components').default.div`
// with Node ESM interop, which styled-components v5 does not satisfy. Exposing
// the callable `styled` as the module and as its own `default` satisfies both
// that interop and Babel's.
const styled = require('styled-components/dist/styled-components.cjs.js')

module.exports = Object.assign(styled.default, styled, {
  default: styled.default,
})
