import React, { useState } from 'react';
import { api } from '../../api';
import { useNavigate } from 'react-router-dom';
import './Login.scss';

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    
    // Добавляем отладку для навигации
    const navigate = useNavigate();
    
    console.log("🔵 LoginPage компонент загружен, useNavigate доступен:", typeof navigate === 'function');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            console.log("📩 Запрос на вход...");
            const result = await api.loginUser({ email, password });
            
            console.log("✅ Ответ получен:", result);
            console.log("🔑 accessToken в localStorage:", !!localStorage.getItem('accessToken'));
            console.log("🔑 refreshToken в localStorage:", !!localStorage.getItem('refreshToken'));

            if (result.accessToken && result.refreshToken) {
                console.log("🚀 Вызов navigate('/')...");
                navigate("/");
                console.log("✅ navigate вызван!");
            } else {
                console.error("❌ Сервер вернул неверный формат ответа");
                setError("Ошибка сервера");
            }
        } catch (err) {
            console.error("❌ Ошибка логина:", err.response?.data || err.message);
            setError(err.response?.data?.error || "Неверный логин или пароль");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <h1 className="page-title">Вход в систему</h1>
            <div className="login-card">
                <form onSubmit={handleSubmit} className="form-container">
                    <input type="text" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    <input type="password" placeholder="Пароль" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    <button type="submit" disabled={loading}>{loading ? "Входим..." : "Войти"}</button>
                    {error && <p className="error-message">{error}</p>}
                </form>
            </div>
        </div>
    );
}