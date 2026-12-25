import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

const documents = JSON.parse(readFileSync(new URL('./src/legal/documents.json', import.meta.url), 'utf8'))
const metadata = type => {
  const { publicPath, version } = documents.find(doc => doc.documentType === type)
  return { publicPath, version }
}
const modules = {
  'virtual:legal-documents': { legalDocuments: documents },
  'virtual:legal-links': { legalLinks: documents.map(({ title, publicPath }) => ({ title, publicPath })) },
  'virtual:request-consent': { requestConsent: metadata('request-consent') },
  'virtual:analytics-consent': { analyticsConsent: metadata('analytics-consent') },
}

export default defineConfig({
  base: '/cleaning-service-demo/',
  appType: 'mpa',
  plugins: [react(), tailwindcss(), {
    name: 'public-documents',
    resolveId(id) { if (Object.hasOwn(modules, id)) return '\0' + id },
    load(id) {
      if (!id.startsWith('\0') || !Object.hasOwn(modules, id.slice(1))) return
      const [[name, data]] = Object.entries(modules[id.slice(1)])
      return 'export const ' + name + ' = ' + JSON.stringify(data)
    },
  }],
  build: {
    outDir: 'docs',
    sourcemap: false,
    rolldownOptions: {
      input: ['index.html', ...documents.map(doc => doc.publicPath.slice(1) + '/index.html')],
    },
  },
  test: { include: ['src/**/*.test.{ts,tsx}'] },
})
