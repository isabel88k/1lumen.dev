import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const INDEXABLE_ROUTES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/lumen-pos', changefreq: 'weekly', priority: '0.9' },
  { path: '/web', changefreq: 'monthly', priority: '0.9' },
  { path: '/apps', changefreq: 'monthly', priority: '0.9' },
  { path: '/marketing', changefreq: 'monthly', priority: '0.8' },
  { path: '/proyectos', changefreq: 'weekly', priority: '0.8' },
  { path: '/project/triamedic', changefreq: 'monthly', priority: '0.7' },
  { path: '/project/semillero-academico', changefreq: 'monthly', priority: '0.7' },
  { path: '/project/spacezero', changefreq: 'monthly', priority: '0.7' },
  { path: '/aviso-legal', changefreq: 'yearly', priority: '0.3' },
  { path: '/privacidad', changefreq: 'yearly', priority: '0.3' },
  { path: '/cookies', changefreq: 'yearly', priority: '0.3' },
]

function buildSitemapXml(siteUrl) {
  const lastmod = new Date().toISOString().slice(0, 10)
  const urls = INDEXABLE_ROUTES.map(({ path: routePath, changefreq, priority }) => {
    const loc = routePath === '/' ? `${siteUrl}/` : `${siteUrl}${routePath}`
    return [
      '  <url>',
      `    <loc>${loc}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      `    <changefreq>${changefreq}</changefreq>`,
      `    <priority>${priority}</priority>`,
      '  </url>',
    ].join('\n')
  }).join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

function buildRobotsTxt(siteUrl) {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /login',
    'Disallow: /dashboard',
    'Disallow: /dashboard/',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n')
}

function lumenSeoPlugin(siteUrl) {
  const syncFiles = () => {
    const publicDir = path.resolve(__dirname, 'public')
    fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), buildSitemapXml(siteUrl), 'utf8')
    fs.writeFileSync(path.join(publicDir, 'robots.txt'), buildRobotsTxt(siteUrl), 'utf8')
  }

  return {
    name: 'lumen-seo-sync',
    buildStart() {
      syncFiles()
    },
    configureServer() {
      syncFiles()
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replaceAll('__SITE_URL__', siteUrl)
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = (env.VITE_SITE_URL || 'https://1lumen.dev').trim().replace(/\/+$/, '')

  return {
    plugins: [react(), lumenSeoPlugin(siteUrl)],
    server: {
      host: true,
      port: 5173,
      allowedHosts: true,
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return
            if (id.includes('react-dom') || id.includes('react-router')) return 'react-vendor'
            if (id.includes('framer-motion')) return 'motion'
            if (id.includes('i18next')) return 'i18n'
            if (id.includes('lucide-react')) return 'icons'
            if (id.includes('@supabase')) return 'supabase'
          },
        },
      },
    },
  }
})
