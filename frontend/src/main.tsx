import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import { CmsContent } from './components/common/CmsContent.tsx'
import { setCmsBlocks } from './lib/cms.ts'
import { TooltipProvider } from './components/ui/tooltip.tsx'
import { Toaster } from './components/ui/sonner.tsx'
import './index.css'

try {
  const initial=document.getElementById('svx-cms')?.textContent
  if(initial)setCmsBlocks(JSON.parse(initial) as Record<string,unknown>)
} catch { /* Invalid bootstrap data falls back to the bundled content. */ }

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <TooltipProvider delayDuration={150}>
          <CmsContent>{() => <App />}</CmsContent>
          <Toaster theme="light" position="top-right" richColors />
        </TooltipProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
