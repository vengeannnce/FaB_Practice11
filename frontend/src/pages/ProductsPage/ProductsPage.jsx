import React, { useEffect, useState } from 'react';
import { api } from '../../api';
import ProductList from '../../components/ProductList';
import ProductItem from '../../components/ProductItem';
import { useNavigate } from 'react-router-dom';
import './ProductsPage.scss';

export default function ProductsPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    
    const role = localStorage.getItem('role') || 'user';

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        try {
            const data = await api.getProducts();
            setProducts(data);
            setLoading(false);
        } catch (err) {
            setError('Ошибка загрузки товаров');
            setLoading(false);
        }
    };

    return (
        <div className="products-page">
            <h1>Список товаров</h1>
            
            {(role === 'seller' || role === 'admin') && (
                <button onClick={() => navigate('/products/create')}>
                    Создать товар
                </button>
            )}
            
            <ProductList products={products} />
        </div>
    );
}