import React, { useEffect, useState } from 'react';
import { api } from '../../api';
import { useNavigate } from 'react-router-dom';
import './UsersPage.scss';

export default function UsersPage() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    
    const role = localStorage.getItem('role');
    
    useEffect(() => {
        if (role !== 'admin') {
            navigate('/');
        } else {
            loadUsers();
        }
    }, [navigate]);
    
    const loadUsers = async () => {
        try {
            const data = await api.getUsers();
            setUsers(data);
        } catch (err) {
            alert('Ошибка загрузки пользователей');
        } finally {
            setLoading(false);
        }
    };
    
    const handleUpdateRole = async (userId, newRole) => {
        try {
            await api.updateUser(userId, { role: newRole });
            loadUsers();
        } catch (err) {
            alert('Ошибка обновления роли');
        }
    };
    
    const handleDeleteUser = async (userId) => {
        if (!window.confirm('Удалить пользователя?')) return;
        try {
            await api.deleteUser(userId);
            loadUsers();
        } catch (err) {
            alert('Ошибка удаления пользователя');
        }
    };
    
    if (loading) return <div>Загрузка...</div>;
    
    return (
        <div className="users-page">
            <h1>Управление пользователями</h1>
            <table>
                <thead>
                    <tr>
                        <th>ID</th><th>Email</th><th>Имя</th><th>Фамилия</th>
                        <th>Роль</th><th>Действия</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(user => (
                        <tr key={user.id}>
                            <td>{user.id}</td><td>{user.email}</td>
                            <td>{user.first_name}</td><td>{user.last_name}</td>
                            <td>
                                <select value={user.role} onChange={(e) => handleUpdateRole(user.id, e.target.value)}>
                                    <option value="user">Пользователь</option>
                                    <option value="seller">Продавец</option>
                                    <option value="admin">Администратор</option>
                                </select>
                            </td>
                            <td>
                                <button onClick={() => handleDeleteUser(user.id)}>Удалить</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}