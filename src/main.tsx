import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import HomePage from './pages/HomePage.tsx'
import { PublicLayout } from './components/PublicLayout'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PublicLayout page="home"><HomePage /></PublicLayout>
  </StrictMode>,
)
