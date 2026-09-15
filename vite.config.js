import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
// Base path is set for GitHub Pages project sites (username.github.io/repo-name).
// Override at build time with: BASE_PATH=/my-repo/ npm run build
export default defineConfig({
    plugins: [react()],
    base: process.env.BASE_PATH || './',
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
    build: {
        outDir: 'dist',
        sourcemap: false,
    },
});
