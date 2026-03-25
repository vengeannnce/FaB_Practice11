import React from 'react';
import { Link } from 'react-router-dom';
import './Navigation.scss';

export default function Navigation() {
    const role = localStorage.getItem('role') || 'user';

    const handleLogout = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('role');
        window.location.reload();
    };

    return (
        <nav className="navigation">
            <Link to="/">Главная</Link>
            <Link to="/products">Товары</Link>
            
            {(role === 'seller' || role === 'admin') && (
                <Link to="/products/create">Создать товар</Link>
            )}
            
            {role === 'admin' && (
                <Link to="/users">Пользователи</Link>
            )}
            
            <Link to="#" onClick={handleLogout}>Выйти</Link>
            <div className="user-info">Роль: {role}</div>
        </nav>
    );
}