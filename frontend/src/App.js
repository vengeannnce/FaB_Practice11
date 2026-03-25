import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { api } from './api';
import './styles/global.css';
import LoginPage from './pages/Login/Login';
import RegisterPage from './pages/Register/Register';
import ProductsPage from './pages/ProductsPage/ProductsPage';
import UsersPage from './pages/UsersPage/UsersPage';
import ProductCreate from './components/ProductCreate/ProductCreate';
import Navigation from './components/Navigation/Navigation';

function PrivateRoute({ children }) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    useEffect(() => {
        const token = localStorage.getItem('accessToken');
        setIsAuthenticated(!!token);
    }, []);
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    return children;
}

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/" element={<PrivateRoute><Navigation /><ProductsPage /></PrivateRoute>} />
                <Route path="/products/create" element={<PrivateRoute><Navigation /><ProductCreate /></PrivateRoute>} />
                <Route path="/users" element={<PrivateRoute><Navigation /><UsersPage /></PrivateRoute>} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
}

export default App;