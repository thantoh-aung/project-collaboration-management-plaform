import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
    plugins: [
        laravel({
            input: ['src/css/app.css', 'src/js/app.jsx'],
            refresh: true,
            publicDirectory: 'public',
            buildDirectory: 'build',
        }),
        react(),
        tailwindcss(),
    ],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, 'src/js'),
        },
    },
    server: {
        host: '0.0.0.0',
        port: 5173,
        strictPort: true,
        hmr: {
            host: 'localhost',
        },
        proxy: {
            // Forward all non-Vite requests to the Laravel backend.
            // WHY: Without this proxy, visiting localhost:5173 shows Vite's
            // default page instead of the Laravel application.
            //
            // VITE_BACKEND_URL:
            //   Docker:  http://backend:8000 (service name in docker network)
            //   Local:   http://localhost:8000 (php artisan serve on host)
            //
            // Vite serves its own paths (/@vite/*, /@fs/*, *.js, *.css)
            // BEFORE this proxy is evaluated, so there is no conflict.
            '/': {
                target: process.env.VITE_BACKEND_URL || 'http://localhost:8000',
                changeOrigin: true,
            },
        },
    },
});
