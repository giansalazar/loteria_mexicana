import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/loteria_mexicana/', // Reemplaza 'nombre-del-repo' por el nombre exacto en GitHub
})
