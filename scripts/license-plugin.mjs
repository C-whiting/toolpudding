import { relative } from 'node:path'

// Record what the client output actually contains, including injected virtual helpers.
export function distributedModulesPlugin() {
  let root
  return {
    name: 'toolpudding-distributed-module-audit',
    configResolved(config) { root = config.root },
    generateBundle(_, bundle) {
      const chunks = Object.values(bundle).filter(file => file.type === 'chunk').map(chunk => ({
        file: chunk.fileName,
        modules: chunk.moduleIds.map(id => id.startsWith('\0') ? id.replaceAll('\0', '[virtual]') : relative(root, id).replaceAll('\\', '/')),
      }))
      this.emitFile({ type: 'asset', fileName: '.vite/distributed-modules.json', source: JSON.stringify(chunks, null, 2) })
    },
  }
}
