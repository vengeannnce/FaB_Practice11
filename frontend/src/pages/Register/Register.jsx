import React, { useState } from 'react';
import { api } from '../../api';
import { useNavigate } from 'react-router-dom';
import './Register.scss';

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        email: '',
        first_name: '',
        last_name: '',
        password: '',
        role: 'user'
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            // Бэкенд должен возвращать role при регистрации
            await api.registerUser(formData);
            alert('Регистрация успешна! Теперь вы можете войти.');
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.error || 'Ошибка регистрации');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-page">
            <h1 className="page-title">Регистрация пользователя</h1>
            <div className="register-card">
                <form onSubmit={handleSubmit} className="form-container">
                    <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
                    <input type="text" name="first_name" placeholder="Имя" value={formData.first_name} onChange={handleChange} required />
                    <input type="text" name="last_name" placeholder="Фамилия" value={formData.last_name} onChange={handleChange} required />
                    <input type="password" name="password" placeholder="Пароль" value={formData.password} onChange={handleChange} required />
                    
                    {/* ← Поле выбора роли */}
                    <select name="role" value={formData.role} onChange={handleChange} required>
                        <option value="user">Пользователь</option>
                        <option value="seller">Продавец</option>
                        <option value="admin">Администратор</option>
                    </select>
                    
                    <button type="submit" disabled={loading}>{loading ? 'Регистрируем...' : 'Зарегистрироваться'}</button>
                    {error && <p className="error-message">{error}</p>}
                </form>
            </div>
        </div>
    );
}