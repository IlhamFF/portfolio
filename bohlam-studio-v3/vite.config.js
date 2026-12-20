import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function localCmsPlugin() {
  return {
    name: 'bohlam-local-cms',
    configureServer(server) {
      // Save content.json locally
      server.middlewares.use('/api/cms/save', (req, res, next) => {
        if (req.method !== 'POST') return next();
        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
        });
        req.on('end', () => {
          try {
            const parsed = JSON.parse(body);
            const target = path.resolve(process.cwd(), 'public', 'content.json');
            fs.writeFileSync(target, JSON.stringify(parsed, null, 2), 'utf-8');
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true }));
          } catch (err) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: err.message }));
          }
        });
      });

      // Upload image/video file locally into public/uploads/
      server.middlewares.use('/api/cms/upload', (req, res, next) => {
        if (req.method !== 'POST') return next();
        const chunks = [];
        req.on('data', (chunk) => chunks.push(chunk));
        req.on('end', () => {
          try {
            const rawName = decodeURIComponent(req.headers['x-file-name'] || `upload-${Date.now()}`);
            const safeName = `${Date.now()}-${rawName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
            const uploadDir = path.resolve(process.cwd(), 'public', 'uploads');
            fs.mkdirSync(uploadDir, { recursive: true });
            fs.writeFileSync(path.join(uploadDir, safeName), Buffer.concat(chunks));
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true, url: `/uploads/${safeName}` }));
          } catch (err) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: err.message }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localCmsPlugin()],
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three', '@react-three/fiber', '@react-three/drei'],
          motion: ['gsap', 'lenis'],
        },
      },
    },
  },
});
