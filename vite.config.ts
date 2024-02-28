import { resolve } from 'path';
import { transformWithEsbuild  } from 'vite';
import { defineConfig  } from 'vitest/config';
import react from '@vitejs/plugin-react';
import viteTsconfigPaths from 'vite-tsconfig-paths';
import svgrPlugin from 'vite-plugin-svgr';
import macrosPlugin from 'vite-plugin-babel-macros';
import { viteCommonjs } from '@originjs/vite-plugin-commonjs';



export default defineConfig({
    server: {
        port: 3000,
        open: false,
    },
    resolve: {
        alias: {
            app: resolve(__dirname, './src/app'),
            domain: resolve(__dirname, './src/domain'),
            data: resolve(__dirname, './src/data/'),
            assets: resolve(__dirname, './src/assets/'),
        },
    },
    plugins: [
        {
            name: 'treat-js-files-as-jsx',
            async transform(code, id) {
                if (!id.match(/src\/.*\.js$/))  return null
                return transformWithEsbuild(code, id, {
                    loader: 'jsx',
                    jsx: 'automatic',
                })
            },
        },
        ,react(), viteTsconfigPaths(), svgrPlugin(), macrosPlugin(), viteCommonjs()],
    build: {
        sourcemap: true,
        rollupOptions: {
            external: ['babel-plugin-macros', /^node:.*/],
        },
    },
    optimizeDeps: {
        include: ['@ant-design/colors'],
        force: true,
        esbuildOptions: {
            loader: {
                '.js': 'jsx',
            },
        },
    },
    css: {
        preprocessorOptions: {
            less: {
                javascriptEnabled: true,
            },
        },
    },
    test: {
        globals: true,
        environment: 'jsdom',
    },
    define: {
        'process.env': {}
    }
});