import React, { useState } from 'react';
import { api } from '../../api';
import { useNavigate } from 'react-router-dom';
import './ProductCreate.scss';

export default function ProductCreate() {
    const [formData, setFormData] = useState({
        title: '',
        category: '',
        description: '',
        price: ''
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        try {
            await api.createProduct(formData);
            alert('Товар успешно создан!');
            navigate('/products');
        } catch (err) {
            alert(err.response?.data?.error || 'Ошибка создания товара');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="product-create-page">
            <h1>Добавить новый товар</h1>
            <form onSubmit={handleSubmit} className="create-form">
                <input type="text" name="title" placeholder="Название" value={formData.title} onChange={handleChange} required />
                <input type="text" name="category" placeholder="Категория" value={formData.category} onChange={handleChange} required />
                <textarea name="description" placeholder="Описание" value={formData.description} onChange={handleChange}></textarea>
                <input type="number" name="price" placeholder="Цена" value={formData.price} onChange={handleChange} required />
                <button type="submit" disabled={loading}>{loading ? 'Создаем...' : 'Создать товар'}</button>
                <button type="button" onClick={() => navigate('/products')}>Отмена</button>
            </form>
        </div>
    );
}