import React, { useState } from "react";
import { api } from "../../api";
import "./Login.scss";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await api.loginUser({ email, password });
            // После успешного входа редирект или очистка формы
            alert("Вы успешно вошли!");
            window.location.reload(); 
        } catch (err) {
            setError("Неверный логин или пароль");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <h1>Вход в систему</h1>
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <input
                    type="password"
                    placeholder="Пароль"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                <button type="submit" disabled={loading}>
                    {loading ? "Входим..." : "Войти"}
                </button>
                {error && <p className="error">{error}</p>}
            </form>
        </div>
    );
}