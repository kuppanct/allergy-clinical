import fs from 'node:fs'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

function localCourseMediaPlugin(): Plugin {
  const courseRoots: Record<string, string> = {
    '/pdfs/': 'D:\\Allergy Course\\PDF',
    '/videos/': 'D:\\Allergy Course\\Video',
  }

  return {
    name: 'local-course-media',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const urlPath = decodeURIComponent((req.url || '').split('?')[0])
        const prefix = Object.keys(courseRoots).find((p) => urlPath.startsWith(p))
        if (!prefix) return next()

        const rel = urlPath.slice(prefix.length)
        const publicCandidate = path.join(server.config.publicDir, prefix.slice(1), rel)
        if (fs.existsSync(publicCandidate) && fs.statSync(publicCandidate).isFile()) {
          return next()
        }

        const diskPath = path.resolve(courseRoots[prefix], rel)
        if (!diskPath.startsWith(path.resolve(courseRoots[prefix]))) {
          res.statusCode = 403
          res.end('Forbidden')
          return
        }
        if (!fs.existsSync(diskPath) || !fs.statSync(diskPath).isFile()) {
          return next()
        }

        const stat = fs.statSync(diskPath)
        const ext = path.extname(diskPath).toLowerCase()
        const contentType =
          ext === '.pdf'
            ? 'application/pdf'
            : ext === '.mp4'
              ? 'video/mp4'
              : 'application/octet-stream'

        res.setHeader('Content-Type', contentType)
        res.setHeader('Accept-Ranges', 'bytes')

        const range = req.headers.range
        if (range) {
          const match = /bytes=(\d*)-(\d*)/.exec(range)
          const start = match && match[1] ? Number.parseInt(match[1], 10) : 0
          const end =
            match && match[2] ? Math.min(Number.parseInt(match[2], 10), stat.size - 1) : stat.size - 1
          if (start >= stat.size || end < start) {
            res.statusCode = 416
            res.setHeader('Content-Range', `bytes */${stat.size}`)
            res.end()
            return
          }
          res.statusCode = 206
          res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`)
          res.setHeader('Content-Length', end - start + 1)
          fs.createReadStream(diskPath, { start, end }).pipe(res)
          return
        }

        res.setHeader('Content-Length', stat.size)
        fs.createReadStream(diskPath).pipe(res)
      })
    },
  }
}

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/allergy-clinical/' : '/',
  plugins: [react(), tailwindcss(), localCourseMediaPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) {
            return 'vendor-react'
          }
          if (id.includes('node_modules/framer-motion')) return 'vendor-motion'
          if (id.includes('node_modules/@xyflow')) return 'vendor-flow'
          if (id.includes('node_modules/fuse.js') || id.includes('node_modules/lucide-react')) {
            return 'vendor-utils'
          }
        },
      },
    },
  },
})
