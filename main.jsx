import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import homepage from './WareSafetyLanding.jsx'
import 'aframe';

createRoot(document.getElementById('root')).render(
  <StrictMode>
     
    <App />
   
  </StrictMode>,
)
