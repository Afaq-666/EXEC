import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' makes every asset path relative, so the built app works whether it is
// hosted at a domain root (exe.netlify.app/) or a sub-path (user.github.io/exe/).
export default defineConfig({
  base: './',
  plugins: [react()],
});
