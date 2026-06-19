import { Link, useNavigate } from 'react-router-dom'
import Cookies from 'js-cookie'

export default function Navbar() {
  const navigate = useNavigate()

  function handleLogout() {
    Cookies.remove('jwt_token')
    navigate('/login')
  }

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand" aria-label="Go to dashboard home">
        Go Business
      </Link>
      <div className="navbar-right">
        <nav aria-label="Primary">
          <Link to="/">Home</Link>
        </nav>
        <button className="btn-logout" onClick={handleLogout}>
          Log out
        </button>
      </div>
    </header>
  )
}
