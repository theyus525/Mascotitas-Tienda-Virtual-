<?php
require_once __DIR__ . '/config/db.php';

// Comprobar que exista una sesión iniciada.
if (empty($_SESSION['usuario']['id'])) {
    header('Location: index.html');
    exit;
}

// Comprobar que el usuario tenga rol de administrador.
if (($_SESSION['usuario']['role'] ?? '') !== 'admin') {
    http_response_code(403);
    exit('Acceso denegado. No tienes permisos para entrar aquí.');
}

header('Content-Type: text/html; charset=utf-8');
?>

<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Administración | Mascotitas Pet Shop</title>
    <link rel="stylesheet" href="css/admin.css">
</head>
<body>

    <!-- Contenedor general -->
    <div class="admin-layout">

        <!-- Menú lateral -->
        <aside class="admin-sidebar">

            
<header class="admin-brand">
    <span class="admin-brand-icon">🐾</span>

    <section>
        <h2>Mascotitas</h2>
        <small>Panel administrativo</small>
    </section>
</header>

<nav class="admin-nav">

    <button class="admin-nav-link active"
            data-section="productos">
        📦 Productos
    </button>

    <button class="admin-nav-link"
            data-section="categorias">
        🏷️ Categorías
    </button>

    <button class="admin-nav-link"
            data-section="pedidos">
        🛒 Pedidos
    </button>

    <a href="index.html" class="admin-nav-link">
        🏠 Volver a la tienda
    </a>

</nav>

<footer class="admin-sidebar-footer">
    <span>Administrador</span>

    <button type="button" id="admin-logout">
        Cerrar sesión
    </button>
</footer>

</aside>

<main class="admin-main">

    <header class="admin-header">
        <section>
            <h1>Panel de administración</h1>
            <p>Gestiona tu tienda Mascotitas Pet Shop.</p>
        </section>

        <span class="admin-status">● Panel activo</span>
    </header>
    
<!-- Sección de productos -->
<section id="section-productos" class="admin-section">

<header class="admin-section-heading">

    <section>
        <h2>Productos</h2>
        <p>Administra el catálogo de Mascotitas.</p>
    </section>

    <button type="button"
            id="btn-new-product"
            class="admin-primary-btn">
        + Agregar producto
    </button>

</header>

    <section class="admin-stats">

        <article class="admin-stat-card">
            <span>Total de productos</span>
            <strong id="total-products">0</strong>
        </article>

        <article class="admin-stat-card">
            <span>Productos activos</span>
            <strong id="active-products">0</strong>
        </article>

        <article class="admin-stat-card">
            <span>Productos sin stock</span>
            <strong id="out-of-stock">0</strong>
        </article>

    </section>

    <div class="admin-table-container">
        <table class="admin-table">

            <thead>
                <tr>
                    <th>Producto</th>
                    <th>Categoría</th>
                    <th>Precio</th>
                    <th>Stock</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                </tr>
            </thead>

            <tbody id="admin-products-list">
                <tr>
                    <td colspan="6">Cargando productos...</td>
                </tr>
            </tbody>

        </table>
    </div>

    <!-- FORMULARIO PARA AGREGAR PRODUCTOS -->
    <dialog id="product-dialog" class="admin-dialog">

        <form id="product-form" enctype="multipart/form-data">
            <input type="hidden" id="product-id" name="id">

            <header class="admin-dialog-header">
                <h2>Agregar producto</h2>

                <button type="button" id="close-product-dialog"
                        aria-label="Cerrar formulario">
                    ✕
                </button>
            </header>

            <label for="product-name">Nombre del producto</label>
            <input type="text" id="product-name" name="nombre"
                   maxlength="160" required>

            <label for="product-category">Categoría</label>
            <select id="product-category" name="categoria_id" required>
                <option value="">Selecciona una categoría</option>
            </select>

            <label for="product-description">Descripción</label>
            <textarea id="product-description" name="descripcion"
                      rows="3"></textarea>

            <label for="product-details">Detalles</label>
            <textarea id="product-details" name="detalles"
                      rows="3"></textarea>

            <label for="product-price">Precio (COP)</label>
            <input type="number" id="product-price" name="precio"
                   min="0" step="100" required>

            <label for="product-stock">Cantidad disponible</label>
            <input type="number" id="product-stock" name="stock"
                   min="0" step="1" required>

            <label for="product-pet">Tipo de mascota</label>
            <select id="product-pet" name="mascota" required>
                <option value="perros">Perros</option>
                <option value="gatos">Gatos</option>
                <option value="aves">Aves</option>
                <option value="peces">Peces</option>
                <option value="roedores">Roedores</option>
                <option value="otras">Otras mascotas</option>
            </select>

            <label for="product-emoji">Emoji del producto</label>
            <input type="text" id="product-emoji" name="emoji"
                   maxlength="12" placeholder="🐾">

            <label for="product-badge">Etiqueta</label>
            <input type="text" id="product-badge" name="etiqueta"
                   maxlength="60" placeholder="Popular, Nuevo...">

            <label for="product-image">Imagen del producto</label>
            <input type="file" id="product-image" name="imagen"
                   accept="image/jpeg,image/png,image/webp">

            <footer class="admin-dialog-actions">
                <button type="button" id="cancel-product">
                    Cancelar
                </button>

                <button type="submit" class="admin-primary-btn">
                    Guardar producto
                </button>
            </footer>

        </form>

    </dialog>

</section>


            <!-- Sección de categorías -->
            <section id="section-categorias"
                     class="admin-section"
                     hidden>

               <header class="admin-section-heading">
                   <section>
                       <h2>Categorías</h2>
                       <p>Administra las categorías de tus productos.</p>
                    </section>

                    <button type="button"
                            id="add-category-button"
                            class="admin-primary-btn">
                        Agregar categoría
                    </button>
                </header>

                <section id="admin-categories-list"
                         class="admin-category-list">
                    Cargando categorías...
                </section>

            </section>

<!-- FORMULARIO PARA AGREGAR Y EDITAR CATEGORÍAS -->
<dialog id="category-dialog" class="admin-dialog">

    <form id="category-form">

        <input type="hidden" id="category-id" name="id">

        <header class="admin-dialog-header">
            <h2 id="category-dialog-title">Agregar categoría</h2>

            <button type="button"
                    id="close-category-dialog"
                    aria-label="Cerrar formulario">
                ✕
            </button>
        </header>

        <label for="category-name">Nombre de la categoría</label>
        <input type="text"
               id="category-name"
               name="nombre"
               maxlength="100"
               required>

        <footer class="admin-dialog-actions">

            <button type="button" id="cancel-category">
                Cancelar
            </button>

            <button type="submit" class="admin-primary-btn">
                Guardar categoría
            </button>

        </footer>

    </form>


</dialog>

<!-- SECCIÓN DE PEDIDOS -->
<section id="section-pedidos" class="admin-section" hidden>

    <header class="admin-section-heading">
        <section>
            <h2>Pedidos</h2>
            <p>Consulta y administra los pedidos de tus clientes.</p>
        </section>
    </header>

    <section class="admin-table-container">

        <table class="admin-table">
            <thead>
                <tr>
                    <th>Pedido</th>
                    <th>Cliente</th>
                    <th>Fecha</th>
                    <th>Entrega</th>
                    <th>Total</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                </tr>
            </thead>

            <tbody id="admin-orders-list">
                <tr>
                    <td colspan="7">Cargando pedidos...</td>
                </tr>
            </tbody>
        </table>

<!-- Ventana para consultar los detalles de un pedido -->
<dialog id="order-dialog" class="admin-dialog">

    <header class="admin-dialog-header">
        <h2>Detalles del pedido</h2>

        <button type="button"
                id="close-order-dialog"
                aria-label="Cerrar detalles">
            ✕
        </button>
    </header>

    <section id="order-details">
        Selecciona un pedido para consultar sus detalles.
    </section>

<div class="order-status-controls">
    <label for="order-status">Cambiar estado del pedido:</label>

    <select id="order-status">
        <option value="pendiente">Pendiente</option>
        <option value="confirmado">Confirmado</option>
        <option value="preparando">Preparando</option>
        <option value="enviado">Enviado</option>
        <option value="entregado">Entregado</option>
        <option value="cancelado">Cancelado</option>
    </select>

    <button type="button" id="save-order-status">
        Guardar estado
    </button>

</div>

    <footer class="admin-dialog-actions">
        <button type="button" id="cancel-order-dialog">
            Cerrar
        </button>
    </footer>

</dialog>

    </section>

</section>

</main>

    </div>

    <script src="js/admin.js"></script>

</body>
</html>
