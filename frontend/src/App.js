import React, { useEffect, useState } from 'react';
import ProductsPage from './pages/ProductsPage/ProductsPage';
import LoginPage from './pages/Login/Login';

function App() {
    const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('accessToken'));

    useEffect(() => {
        const handleStorageChange = () => {
            setIsLoggedIn(!!localStorage.getItem('accessToken'));
        };
        
        window.addEventListener('storage', handleStorageChange);
        
        if (!localStorage.getItem('accessToken')) {
        }

        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    return (
        <div className="App">
            {isLoggedIn ? <ProductsPage /> : <LoginPage />}
        </div>
    );
}

export default App;