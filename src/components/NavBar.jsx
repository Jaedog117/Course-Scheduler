import React from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {isLoggedIn, getTokenPayload, clearToken} from '../utils/auth';

const NavBar = () => {
    const location = useLocation();
    const navigate = useNavigate();

    // NavBar re-renders on every route change, so this stays current after login/logout
    const loggedIn = isLoggedIn();
    const userName = loggedIn ? getTokenPayload()?.name : null;

    const handleLogout = () => {
        clearToken();
        navigate('/login');
    };

    return (
        <nav className="navbar navbar-expand navbar-dark bg-dark shadow-sm">
            <div className="container">
                {/* Brand Title */}
                <Link className="navbar-brand fw-bold" to="/">
                    Aurora CS Course Scheduler
                </Link>

                {/* Links Alignment */}
                <div className="navbar-nav ms-auto">
                    <Link
                        className={`nav-link px-3 fw-semibold ${location.pathname === '/' ? 'active text-white' : ''}`}
                        to="/"
                    >
                        Home
                    </Link>
                    <Link
                        className={`nav-link px-3 fw-semibold ${location.pathname === '/about' ? 'active text-white' : ''}`}
                        to="/about"
                    >
                        About
                    </Link>
                    {loggedIn ? (
                        <>
                            <span className="navbar-text px-3 text-info">Hi, {userName}</span>
                            <button className="nav-link px-3 fw-semibold btn btn-link" onClick={handleLogout}>
                                Logout
                            </button>
                        </>
                    ) : (
                        <Link
                            className={`nav-link px-3 fw-semibold ${location.pathname === '/login' ? 'active text-white' : ''}`}
                            to="/login"
                        >
                            Login
                        </Link>
                    )}
                    <Link
                        className={`nav-link px-3 fw-semibold ${location.pathname === '/register' ? 'active text-white' : ''}`}
                        to="/register"
                    >
                        Register
                    </Link>
                </div>
            </div>
        </nav>
    );
};

export default NavBar;
