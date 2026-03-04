import React from "react";
import ProductItem from "./ProductItem";

export default function ProductList({ users, onEdit, onDelete }) {
    if (!users || !users.length) {
        return <div className="empty">Пользователей пока нет</div>;
    }

    return (
        <div className="list">
            {users.map((u) => (
                <ProductItem
                    key={u.id}
                    user={u}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            ))}
        </div>
    );
}