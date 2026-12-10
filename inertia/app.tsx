import 'react-big-calendar/lib/css/react-big-calendar.css'
import 'react-datepicker/dist/react-datepicker.css'
import './css/tailwind.css'
import './css/app.scss'
import '@fortawesome/fontawesome-svg-core/styles.css'
import { config } from '@fortawesome/fontawesome-svg-core'

config.autoAddCss = false
import { createRoot } from 'react-dom/client'
import { createInertiaApp } from '@inertiajs/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ThemeSync } from '~/ui/components/ThemeToggle'
import { ToastHost } from '~/ui/components/Toast'
import { applyTheme, readTheme } from '~/lib/theme'

const pages = import.meta.glob<{ default: React.ComponentType<Record<string, unknown>> }>(
  './pages/**/*.tsx'
)
const queryClient = new QueryClient()

applyTheme(readTheme())

createInertiaApp({
  resolve: async (name) => {
    const loader = pages[`./pages/${name}.tsx`]
    if (!loader) {
      throw new Error(`Page not found: ${name}`)
    }
    const page = await loader()
    return page.default
  },
  setup({ el, App, props }) {
    createRoot(el).render(
      <QueryClientProvider client={queryClient}>
        <App {...props} />
        <ThemeSync />
        <ToastHost />
      </QueryClientProvider>
    )
  },
})
