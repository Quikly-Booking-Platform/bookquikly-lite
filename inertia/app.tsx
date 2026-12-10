import './css/app.css'
import { createRoot } from 'react-dom/client'
import { createInertiaApp } from '@inertiajs/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import ThemeToggle from '~/ui/components/ThemeToggle'
import { applyTheme, readTheme } from '~/lib/theme'

const pages = import.meta.glob('./pages/**/*.tsx')
const queryClient = new QueryClient()

applyTheme(readTheme())

createInertiaApp({
  resolve: async (name) => {
    const loader = pages[`./pages/${name}.tsx`]
    if (!loader) {
      throw new Error(`Page not found: ${name}`)
    }
    return loader()
  },
  setup({ el, App, props }) {
    createRoot(el).render(
      <QueryClientProvider client={queryClient}>
        <App {...props} />
        <ThemeToggle />
      </QueryClientProvider>
    )
  },
})
