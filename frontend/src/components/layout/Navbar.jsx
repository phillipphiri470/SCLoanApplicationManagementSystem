import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { username, logout } = useAuth();

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand">
        Spectrum Credit
      </Link>
      <div className="navbar-user">
        <span>{username}</span>
        <button type="button" className="navbar-logout" onClick={logout}>
          Logout
        </button>
      </div>
    </header>
  );
}
