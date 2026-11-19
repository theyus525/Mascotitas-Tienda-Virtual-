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
                <h2>Mascotitas</h2>
                <small>Panel administrativo</small>
            </header>

            <nav class="admin-nav">
                <button class="admin-nav-link active"
                        data-section="productos">
                    📦 Productos
                </button>

                <button class="admin-nav-link"
                        data-section="categorias">
                    🗂️ Categorías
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

    
<!-- Sección de productos -->
<section id="section-productos" class="admin-section">

    <header class="admin-section-heading">
        <h2>Productos</h2>
        <p>Administra el catálogo de Mascotitas.</p>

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
                    <h2>Categorías</h2>
                    <p>Consulta las categorías de tus productos.</p>
                </header>

                <section id="admin-categories-list"
                         class="admin-category-list">
                    Cargando categorías...
                </section>

            </section>

        </main>

    </div>

    <script src="js/admin.js"></script>

</body>
</html>
