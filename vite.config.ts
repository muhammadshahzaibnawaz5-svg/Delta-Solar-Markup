import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PDF_FILENAME = 'Dalta solar Developer Workflow Spec.pdf';

function serveRootPdf(): Plugin {
  const sourcePdf = path.resolve(__dirname, PDF_FILENAME);
  return {
    name: 'serve-root-pdf',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url) return next();
        const decoded = decodeURIComponent(req.url.split('?')[0]);
        if (decoded === `/${PDF_FILENAME}` && fs.existsSync(sourcePdf)) {
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader('Content-Disposition', `inline; filename="${PDF_FILENAME}"`);
          fs.createReadStream(sourcePdf).pipe(res);
          return;
        }
        next();
      });
    },
    writeBundle(options) {
      const outDir = options.dir ? path.resolve(options.dir) : path.resolve(__dirname, 'dist');
      if (fs.existsSync(sourcePdf)) {
        fs.copyFileSync(sourcePdf, path.join(outDir, PDF_FILENAME));
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), serveRootPdf()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
    hmr: false,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
});
