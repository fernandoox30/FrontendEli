
import { StrictMode } from 'react' // StrictMode ayuda a detectar problemas en el render y en los efectos.
import { createRoot } from 'react-dom/client' // createRoot es la API moderna para renderizar React en el DOM.
import App from './App.jsx' // Se importa el componente raíz de la aplicación.

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
