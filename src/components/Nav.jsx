
import { Link } from 'react-router' 

const Nav = () => {
  return (
    <nav className="bg-blue-600 text-white shadow-md">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <div className="text-lg font-bold">FrontendE2</div>

        {/* Se usa una lista horizontal para los enlaces de navegación. */}
        <ul className="flex space-x-4">
          <li>
            <Link to="/Dashboard" className="hover:text-gray-200">
              Dashboard
            </Link>
          </li>
          <li>
            <Link to="/Tasks" className="hover:text-gray-200">
              Tasks
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  )
}

export default Nav
