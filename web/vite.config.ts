import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // The web app imports the shared domain rules from ../src/domain.
  server: { fs: { allow: ['..'] } },
});
