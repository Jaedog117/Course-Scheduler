// src/utils/auth.js
// Small helpers for the JWT that the AuthServer gives us after login.
// The token lives in localStorage under 'accessToken'.

export const getToken = () => localStorage.getItem('accessToken');

export const clearToken = () => localStorage.removeItem('accessToken');

// Reads the payload ({ id, name, iat, exp }) out of the token without a library.
// This only READS the token for display and expiry; the servers do the real verification.
export const getTokenPayload = () => {
    const token = getToken();
    if (!token) return null;
    try {
        const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(atob(base64));
    } catch {
        return null;
    }
};

// True when there is a token that has not expired yet
export const isLoggedIn = () => {
    const payload = getTokenPayload();
    return !!payload && (!payload.exp || payload.exp * 1000 > Date.now());
};
