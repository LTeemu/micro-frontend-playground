import { defineConfig } from 'vite';
import angular from '@analogjs/vite-plugin-angular';

export default defineConfig({
    plugins: [angular()],
    build: {
        lib: {
            entry: 'src/main.ts',
            name: 'AngularWidget',
            fileName: 'index',
            formats: ['es']
        },
        rollupOptions: {
            external: [], // Bundling everything for standalone usage in playground
        }
    },
    define: {
        'process.env.NODE_ENV': '"development"',
    }
});
