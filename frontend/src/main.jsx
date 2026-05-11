import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'

import App from './App.jsx'
import './styles/index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, refetchOnWindowFocus: false, retry: 1 },
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: 'rgb(var(--elevated))',
              color:      'rgb(var(--text))',
              border:     '1px solid rgb(var(--border))',
              borderRadius: '0.75rem',
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize:   '0.875rem',
            },
            success: { iconTheme: { primary: 'rgb(var(--success))', secondary: 'rgb(var(--elevated))' } },
            error:   { iconTheme: { primary: 'rgb(var(--danger))',  secondary: 'rgb(var(--elevated))' } },
          }}
        />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>
)
