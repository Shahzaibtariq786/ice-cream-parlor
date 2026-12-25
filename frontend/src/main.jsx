import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Self-hosted fonts (npm install @fontsource/bagel-fat-one @fontsource-variable/dm-sans)
import '@fontsource/bagel-fat-one'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/bricolage-grotesque'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
     <App />
)
