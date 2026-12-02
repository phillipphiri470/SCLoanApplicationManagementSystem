import { Link } from 'react-router-dom';
import logo from '../../assets/logo.png';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { username, logout } = useAuth();

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand">
        {/* Decorative: the title next to it already names the company. */}
        <img className="navbar-logo" src={logo} alt="" />
        <span>Spectrum Credit</span>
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
