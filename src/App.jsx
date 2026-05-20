
import { BrowserRouter as Router, Routes, Route } from 'react-router' 

 
import Login from './pages/Login'
import Tasks from './pages/Tasks' 
import Dashboard from './pages/Dashboard'

function App() {
  return (
    <>
      <Router>
        <Routes>
          {/* Ruta para la página de login. */}
          <Route path="/" element={<Login />} />
          {/* Ruta para la página principal, solo accesible después de iniciar sesión. */}
          <Route path="/Dashboard" element={<Dashboard />} />
          {/* Ruta para la página de productos. */}
          <Route path="/Tasks" element={<Tasks />} />
        </Routes>
      </Router>
    </>
  )
}

export default App
