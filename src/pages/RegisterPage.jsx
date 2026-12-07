import React, {useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';

const AUTH_URL = import.meta.env.VITE_AUTH_URL;

const RegisterPage = () => {
    const navigate = useNavigate();
    const [userName, setUserName] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);
        try {
            const res = await fetch(`${AUTH_URL}/register`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({userName, password}),
            });
            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                setError(data.error || 'Registration failed');
                return;
            }

            navigate('/login');
        } catch {
            setError('Could not reach the AuthServer. Make sure it is running on port 3001.');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="card p-4 shadow-sm my-4 mx-auto" style={{maxWidth: '26rem'}}>
            <h2 className="fw-bold mb-3">Register</h2>

            {error && <div className="alert alert-danger" role="alert">{error}</div>}

            <form onSubmit={handleSubmit}>
                <div className="mb-3">
                    <label htmlFor="userName" className="form-label fw-semibold">Username</label>
                    <input
                        id="userName"
                        className="form-control"
                        value={userName}
                        onChange={e => setUserName(e.target.value)}
                        autoComplete="username"
                        maxLength={50}
                        required
                    />
                </div>
                <div className="mb-3">
                    <label htmlFor="password" className="form-label fw-semibold">Password</label>
                    <input
                        id="password"
                        type="password"
                        className="form-control"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        autoComplete="new-password"
                        required
                    />
                </div>
                <button type="submit" className="btn btn-dark w-100" disabled={isSubmitting}>
                    {isSubmitting ? 'Creating account...' : 'Create Account'}
                </button>
            </form>

            <p className="text-secondary mt-3 mb-0">
                Already have an account? <Link to="/login">Log in</Link>
            </p>
        </div>
    );
};

export default RegisterPage;
