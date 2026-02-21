import { defineConfig } from 'tsup'

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    types: 'src/types.ts',
    'wallet/index': 'src/wallet/index.ts',
    'ledger/index': 'src/ledger/index.ts',
    'streaks/index': 'src/streaks/index.ts',
    'events/emitter': 'src/events/emitter.ts',
    'transfer/index': 'src/transfer/index.ts',
    'rules/index': 'src/rules/index.ts',
  },
  format: ['esm'],
  target: 'es2022',
  dts: false,
  clean: true,
  sourcemap: true,
})
