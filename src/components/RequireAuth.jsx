import React from 'react';
import {Navigate} from 'react-router-dom';
import {isLoggedIn, clearToken} from '../utils/auth';

// Wrap any route that needs a login. No (or expired) token -> back to /login.
// "replace" swaps the history entry so the Back button does not bounce the user
// between the protected page and the login page in a loop.
const RequireAuth = ({children}) => {
    if (!isLoggedIn()) {
        clearToken(); // throw away an expired token
        return <Navigate to="/login" replace/>;
    }
    return children;
};

export default RequireAuth;
