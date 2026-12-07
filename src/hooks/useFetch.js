import {useState, useEffect} from 'react';
import {useNavigate} from 'react-router-dom';
import {getToken, clearToken} from '../utils/auth';

const useFetch = (url) => {
    const [data, setData] = useState(null);
    const [isPending, setIsPending] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        // Create an AbortController to cancel the fetch if component unmounts
        const abortCont = new AbortController();

        setIsPending(true);
        setError(null);

        // Send the login token (if there is one) with every request.
        // Unprotected routes simply ignore it.
        const token = getToken();

        fetch(url, {
            signal: abortCont.signal,
            headers: {
                'Content-Type': 'application/json',
                ...(token ? {Authorization: `Bearer ${token}`} : {}),
            },
        })
            .then(res => {
                // The server rejected our token (expired or invalid): log out
                if (token && (res.status === 401 || res.status === 403)) {
                    clearToken();
                    navigate('/login', {replace: true});
                    throw Error('Your session has expired. Please log in again.');
                }
                if (!res.ok) {
                    throw Error('Could not fetch the data for that resource');
                }
                return res.json();
            })
            .then(data => {
                setData(data);
                setIsPending(false);
                setError(null);
            })
            .catch(err => {
                if (err.name === 'AbortError') {
                    console.log('fetch aborted');
                } else {
                    setIsPending(false);
                    setError(err.message);
                }
            });

        // Cleanup function
        return () => abortCont.abort();
    }, [url, navigate]);

  return { data, isPending, error };
};

export default useFetch;