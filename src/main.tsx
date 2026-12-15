import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import PublishedHero from './PublishedHero'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PublishedHero />
  </StrictMode>,
)
