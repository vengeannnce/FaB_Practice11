import React from 'react';
import "./ProductList.scss";

function ProductList({ products, onEdit, onDelete }) {
    return (
        <div className="product-list">
            {products.length === 0 ? (
                <div className="empty-message">Товаров пока нет</div> // ← ИЗМЕНИЛ НА ТОВАРОВ
            ) : (
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Название</th>
                            <th>Категория</th>
                            <th>Описание</th>
                            <th>Цена</th>
                            <th>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map((item) => (
                            <tr key={item.id}>
                                <td>{item.id}</td>
                                <td>{item.title}</td>
                                <td>{item.category}</td>
                                <td>{item.description}</td>
                                <td>${item.price}</td>
                                <td>
                                    <button onClick={() => onEdit(item)}>Редактировать</button>
                                    <button onClick={() => onDelete(item.id)}>Удалить</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default ProductList;