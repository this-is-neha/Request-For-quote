import { defineConfig } from 'vite';

const veloExternals = [
  'wix-data',
  'wix-stores',
  'wix-stores-backend',
  'wix-users',
  'wix-window',
  'wix-location',
  'wix-fetch',
  'wix-secrets-backend'
];

export default defineConfig({
  ssr: {
    external: veloExternals
  },
  build: {
    rollupOptions: {
      external: veloExternals
    }
  }
});
