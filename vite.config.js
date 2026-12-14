import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'leaf-icon.svg',
        'images/aerial-farmland.jpg',
        'images/scanner-farmland.jpeg',
        'models/labels.json',
        'models/plant_disease_model.tflite',
        'wasm/litert_wasm_internal.*',
        'wasm/litert_wasm_compat_internal.*',
      ],
      manifest: {
        name: 'Plant Doctor AI',
        short_name: 'PlantDoctorAI',
        description: 'Offline AI Plant Disease Detection & Dual Organic/Inorganic Treatment Guide',
        theme_color: '#166534',
        background_color: '#081c14',
        display: 'standalone',
        icons: [
          {
            src: 'leaf-icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,jpeg,json,wasm,tflite}'],
        maximumFileSizeToCacheInBytes: 20 * 1024 * 1024, // 20 MB for 11.57 MB model + WASM
      },
    }),
  ],
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
  },
  server: {
    host: true,
    port: 5173,
    watch: {
      ignored: ['**/android/**', '**/ios/**', '**/scratch/**'],
    },
  },
});
