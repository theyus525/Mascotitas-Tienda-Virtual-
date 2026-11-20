const API_ADMIN = "api/admin_productos.php";
const API_PEDIDOS = "api/admin_pedidos.php";
const API_GUARDAR_PRODUCTO = "api/admin_guardar_producto.php";
const API_ACTUALIZAR_PRODUCTO = "api/admin_actualizar_producto.php";
const API_ESTADO_PRODUCTO = "api/admin_estado_producto.php";
const productId = document.getElementById("product-id");
const API_ACTUALIZAR_CATEGORIA = "api/admin_actualizar_categoria.php";
const API_GUARDAR_CATEGORIA = "api/admin_guardar_categoria.php";
const API_ESTADO_CATEGORIA = "api/admin_estado_categoria.php";

const productList = document.getElementById("admin-products-list");
const categoryList = document.getElementById("admin-categories-list");
const orderList = document.getElementById("admin-orders-list");
const orderDialog = document.getElementById("order-dialog");
const orderDetails = document.getElementById("order-details");
const orderStatus = document.getElementById("order-status");
const saveOrderStatusButton = document.getElementById("save-order-status");

let adminProducts = [];
let adminCategories = [];
let adminOrders = [];

const productDialog = document.getElementById("product-dialog");
const productForm = document.getElementById("product-form");
const productCategory = document.getElementById("product-category");
const categoryDialog = document.getElementById("category-dialog");
const categoryForm = document.getElementById("category-form");
const categoryId = document.getElementById("category-id");
const categoryName = document.getElementById("category-name");

async function loadAdminData() {
    try {
        const response = await fetch(API_ADMIN, {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store"
        });

        const data = await response.json();

        if (!response.ok || !data.ok) {
            throw new Error(data.mensaje || "No se pudieron cargar los datos.");
        }

       adminProducts = data.productos;
       adminCategories = data.categorias;

       renderAdminProducts();
       renderAdminCategories();
       renderAdminStats();
       renderCategoryOptions();

    } catch (error) {
        console.error("Error en administración:", error);

        productList.innerHTML = `
            <tr>
                <td colspan="6">
                    No fue posible cargar los productos.
                </td>
            </tr>
        `;
    }
}

// Cargar todos los pedidos desde PHP.
async function loadAdminOrders() {

    orderList.innerHTML = `
        <tr>
            <td colspan="7">Cargando pedidos...</td>
        </tr>
    `;

    try {

        const response = await fetch(API_PEDIDOS);
        const data = await response.json();

        if (!response.ok || !data.ok) {
            throw new Error(data.mensaje || "No fue posible cargar los pedidos.");
        }

        adminOrders = data.pedidos;

        if (!data.pedidos.length) {
            orderList.innerHTML = `
                <tr>
                    <td colspan="7">Todavía no hay pedidos registrados.</td>
                </tr>
            `;
            return;
        }

        orderList.innerHTML = data.pedidos.map(pedido => {

    const fecha = new Date(
        pedido.createdAt.replace(" ", "T")
    ).toLocaleString("es-CO");

    const total = Number(pedido.total).toLocaleString("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    });

    const entrega = pedido.deliveryType === "domicilio"
        ? "Domicilio"
        : "Recogida";

    return `
        <tr>
            <td>#${Number(pedido.id)}</td>
            <td>${escapeAdminHTML(pedido.customerName)}</td>
            <td>${escapeAdminHTML(fecha)}</td>
            <td>${entrega}</td>
            <td>${total}</td>
            <td>${escapeAdminHTML(pedido.estado)}</td>
            <td>
                <button
                    type="button"
                    class="admin-view-order"
                    data-order-id="${Number(pedido.id)}"
                >
                    Ver detalles
                </button>
            </td>
        </tr>
    `;

}).join("");

    } catch (error) {

        console.error("Error cargando pedidos:", error);

        orderList.innerHTML = `
            <tr>
                <td colspan="7">
                    No fue posible cargar los pedidos.
                </td>
            </tr>
        `;
    }
}

function showAdminOrderDetails(id) {

    const pedido = adminOrders.find(
        item => Number(item.id) === Number(id)
    );

    orderDetails.dataset.orderId = pedido.id;

    if (!pedido) {
        alert("No se encontró el pedido.");
        return;
    }

    const fecha = new Date(
        pedido.createdAt.replace(" ", "T")
    ).toLocaleString("es-CO");

    const productosHTML = pedido.items.map(item => `
        <tr>
            <td>${escapeAdminHTML(item.name)}</td>
            <td>${Number(item.quantity)}</td>
            <td>${formatAdminCurrency(item.price)}</td>
            <td>${formatAdminCurrency(item.subtotal)}</td>
        </tr>
    `).join("");

    orderDetails.innerHTML = `
        <h3>Pedido #${Number(pedido.id)}</h3>

        <h4>Información del cliente</h4>
        <p><strong>Nombre:</strong> ${escapeAdminHTML(pedido.customerName)}</p>
        <p><strong>Correo:</strong> ${escapeAdminHTML(pedido.customerEmail)}</p>
        <p><strong>Teléfono:</strong> ${escapeAdminHTML(pedido.telefono)}</p>

        <h4>Información de entrega</h4>
        <p><strong>Tipo:</strong> ${escapeAdminHTML(pedido.deliveryType)}</p>
        <p><strong>Dirección:</strong> ${escapeAdminHTML(pedido.direccion || "No aplica")}</p>
        <p><strong>Barrio:</strong> ${escapeAdminHTML(pedido.barrio || "No aplica")}</p>

        <h4>Productos</h4>
        <table class="admin-table">
            <thead>
                <tr>
                    <th>Producto</th>
                    <th>Cantidad</th>
                    <th>Precio</th>
                    <th>Subtotal</th>
                </tr>
            </thead>
            <tbody>
                ${productosHTML}
            </tbody>
        </table>

        <h4>Resumen del pedido</h4>
        <p><strong>Fecha:</strong> ${escapeAdminHTML(fecha)}</p>
        <p><strong>Estado:</strong> ${escapeAdminHTML(pedido.estado)}</p>
        <p><strong>Método de pago:</strong> ${escapeAdminHTML(pedido.payment)}</p>
        <p><strong>Subtotal:</strong> ${formatAdminCurrency(pedido.subtotal)}</p>
        <p><strong>Envío:</strong> ${formatAdminCurrency(pedido.envio)}</p>
        <p><strong>Total:</strong> ${formatAdminCurrency(pedido.total)}</p>
        <p><strong>Notas:</strong> ${escapeAdminHTML(pedido.notas || "Sin notas")}</p>
    `;

    orderStatus.value = pedido.estado;

    orderDialog.showModal();
}

async function updateAdminOrderStatus() {

    const pedidoId = Number(
        orderDetails.dataset.orderId
    );

    const nuevoEstado = orderStatus.value;

    if (!pedidoId) {
        alert("No se pudo identificar el pedido.");
        return;
    }

    saveOrderStatusButton.disabled = true;

    try {
        const response = await fetch("api/admin_estado_pedido.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: pedidoId,
                estado: nuevoEstado
            })
        });

        const data = await response.json();

        if (!response.ok || !data.ok) {
            throw new Error(data.mensaje || "No se pudo actualizar el estado.");
        }

        alert("¡Estado del pedido actualizado correctamente!");

        await loadAdminOrders();

        showAdminOrderDetails(pedidoId);

    } catch (error) {
        console.error("Error al actualizar el pedido:", error);
        alert(error.message);

    } finally {
        saveOrderStatusButton.disabled = false;
    }
}

// Evitar insertar texto HTML procedente de la base de datos.
function escapeAdminHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);

}

function renderAdminProducts() {
    if (!adminProducts.length) {
        productList.innerHTML = `
            <tr><td colspan="6">No hay productos registrados.</td></tr>
        `;
        return;
    }

    productList.innerHTML = adminProducts.map(product => `
        <tr>
            <td>
                ${escapeAdminHTML(product.emoji || "🐾")}
                ${escapeAdminHTML(product.nombre)}
            </td>
            <td>${escapeAdminHTML(product.nombre_categoria)}</td>
            <td>${formatAdminCurrency(product.precio)}</td>
            <td>${Number(product.stock)}</td>
            <td>${Number(product.estado) === 1 ? "Activo" : "Inactivo"}</td>
            <td>
                <button type="button"
                        class="admin-edit-btn"
                        data-edit-id="${Number(product.id)}">
                    Editar
                </button>

                <button type="button"
                        class="admin-toggle-btn"
                        data-toggle-id="${Number(product.id)}"
                        data-toggle-state="${Number(product.estado) === 1 ? 0 : 1}">
                    ${Number(product.estado) === 1 ? "Desactivar" : "Activar"}
                </button>

                <button type="button"
                        class="admin-delete-btn"
                        data-delete-id="${Number(product.id)}">
                    Eliminar
                </button>
            </td>
        </td>    
    `).join("");
}

function editAdminProduct(id) {
    const product = adminProducts.find(
        item => Number(item.id) === Number(id)
    );

    if (!product) {
        alert("No se encontró el producto.");
        return;
    }

    productForm.reset();

    productId.value = product.id;

    document.getElementById("product-name").value = product.nombre || "";
    document.getElementById("product-category").value = product.categoria_id;
    document.getElementById("product-description").value = product.descripcion || "";
    document.getElementById("product-details").value = product.detalles || "";
    document.getElementById("product-price").value = product.precio;
    document.getElementById("product-stock").value = product.stock;
    document.getElementById("product-pet").value = product.mascota || "otras";
    document.getElementById("product-emoji").value = product.emoji || "";
    document.getElementById("product-badge").value = product.etiqueta || "";

    productDialog.querySelector("h2").textContent = "Editar producto";

    productDialog.showModal();
}

function renderAdminCategories() {
    if (!adminCategories.length) {
        categoryList.innerHTML = `
            <p>No hay categorías registradas.</p>
        `;
        return;
    }

    categoryList.innerHTML = adminCategories.map(category => `
        <article class="admin-category-card">
            <strong>${escapeAdminHTML(category.nombre)}</strong>

            <p>${escapeAdminHTML(category.slug)}</p>

            <small>
                ${Number(category.estado) === 1 ? "Activa" : "Inactiva"}
            </small>

            <section class="admin-category-actions">
                <button type="button"
                        class="admin-edit-btn"
                        data-edit-category="${Number(category.id)}">
                    Editar
                </button>

                <button type="button"
                        class="admin-toggle-btn"
                        data-toggle-category="${Number(category.id)}"
                        data-toggle-state="${Number(category.estado) === 1 ? 0 : 1}">
                    ${Number(category.estado) === 1 ? "Desactivar" : "Activar"}
                </button>
            </section>
        </article>
    `).join("");
}

function editAdminCategory(id) {
    const category = adminCategories.find(
        item => Number(item.id) === Number(id)
    );

    if (!category) {
        alert("No se encontró la categoría.");
        return;
    }

    categoryForm.reset();

    categoryId.value = category.id;
    categoryName.value = category.nombre;

    document.getElementById("category-dialog-title").textContent =
        "Editar categoría";

    categoryDialog.showModal();
}

function openNewCategoryDialog() {
    categoryForm.reset();

    categoryId.value = "";

    document.getElementById("category-dialog-title").textContent =
        "Agregar categoría";

    categoryDialog.showModal();
}

async function saveNewCategory(event) {
    event.preventDefault();

    const formData = new FormData(categoryForm);

    try {
        const response = await fetch(API_GUARDAR_CATEGORIA, {
            method: "POST",
            credentials: "same-origin",
            body: formData
        });

        const data = await response.json();

        if (!response.ok || !data.ok) {
            throw new Error(
                data.mensaje || "No se pudo crear la categoría."
            );
        }

        alert(data.mensaje);

        categoryDialog.close();
        categoryForm.reset();

        await loadAdminData();

    } catch (error) {
        console.error("Error al crear categoría:", error);
        alert(error.message);
    }
}

async function toggleAdminCategory(id, estado) {

    const accion = Number(estado) === 1 ? "activar" : "desactivar";

    if (!confirm(`¿Seguro que deseas ${accion} esta categoría?`)) {
        return;
    }

    const formData = new FormData();

    formData.append("id", id);
    formData.append("estado", estado);

    try {

        const response = await fetch(API_ESTADO_CATEGORIA, {
            method: "POST",
            credentials: "same-origin",
            body: formData
        });

        const data = await response.json();

        if (!response.ok || !data.ok) {
            throw new Error(
                data.mensaje || "No se pudo cambiar el estado de la categoría."
            );
        }

        alert(data.mensaje);

        await loadAdminData();

    } catch (error) {

        console.error("Error al cambiar estado de categoría:", error);
        alert(error.message);

    }
}

async function saveAdminCategory(event) {
    event.preventDefault();

    const formData = new FormData(categoryForm);

    try {
        const response = await fetch(API_ACTUALIZAR_CATEGORIA, {
            method: "POST",
            credentials: "same-origin",
            body: formData
        });

        const data = await response.json();

        if (!response.ok || !data.ok) {
            throw new Error(
                data.mensaje || "No se pudo actualizar la categoría."
            );
        }

        alert(data.mensaje);

        categoryDialog.close();
        categoryForm.reset();

        await loadAdminData();

    } catch (error) {
        console.error("Error al actualizar categoría:", error);
        alert(error.message);
    }
}

function renderCategoryOptions() {
    productCategory.innerHTML = `
        <option value="">Selecciona una categoría</option>
    `;

    const activeCategories = adminCategories.filter(
        category => Number(category.estado) === 1
    );

    activeCategories.forEach(category => {
        const option = document.createElement("option");

        option.value = category.id;
        option.textContent = category.nombre;

        productCategory.appendChild(option);
    });
}

async function saveAdminProduct(event) {
    event.preventDefault();

    const formData = new FormData(productForm);

    try {
       const url = productId.value
           ? API_ACTUALIZAR_PRODUCTO
           : API_GUARDAR_PRODUCTO;

        const response = await fetch(url, {
            method: "POST",
            credentials: "same-origin",
            body: formData
        });

        const data = await response.json();

        if (!response.ok || !data.ok) {
            throw new Error(data.mensaje || "No se pudo guardar el producto.");
        }

        alert(data.mensaje);

        productDialog.close();
        productForm.reset();

        // Actualizar la tabla y las estadísticas.
        await loadAdminData();

    } catch (error) {
        console.error("Error al guardar producto:", error);
        alert(error.message);
    }
}

function renderAdminStats() {
    document.getElementById("total-products").textContent =
        adminProducts.length;

    document.getElementById("active-products").textContent =
        adminProducts.filter(p => Number(p.estado) === 1).length;

    document.getElementById("out-of-stock").textContent =
        adminProducts.filter(p => Number(p.stock) === 0).length;
}

function formatAdminCurrency(value) {
    return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    }).format(Number(value) || 0);
}

function escapeAdminHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Navegación entre secciones.
document.querySelectorAll(".admin-nav-link[data-section]").forEach(button => {

    button.addEventListener("click", async () => {

        const section = button.dataset.section;

        document.querySelectorAll(".admin-section").forEach(item => {
            item.hidden = item.id !== `section-${section}`;
        });

        document.querySelectorAll(".admin-nav-link[data-section]").forEach(item => {
            item.classList.toggle("active", item === button);
        });

        // Cargar pedidos cuando se abra su sección.
        if (section === "pedidos") {
            await loadAdminOrders();
        }

    });

});

// Abrir formulario para agregar productos.
document.getElementById("btn-new-product").addEventListener("click", () => {
    productForm.reset();
    productId.value = "";

    productDialog.querySelector("h2").textContent = "Agregar producto";

    productDialog.showModal();
});

// Cerrar formulario con la X.
document.getElementById("close-product-dialog").addEventListener("click", () => {
    productDialog.close();
});

// Cerrar formulario con el botón Cancelar.
document.getElementById("cancel-product").addEventListener("click", () => {
    productDialog.close();
});

// Detectar los clics en los botones Editar.


// Detectar los clics en los botones de productos.
productList.addEventListener("click", async event => {

    // Detectar el botón Editar.
    const editButton = event.target.closest(".admin-edit-btn");

    if (editButton) {
        editAdminProduct(editButton.dataset.editId);
        return;
    }

    // Detectar el botón Eliminar.
    const deleteButton = event.target.closest(".admin-delete-btn");

    if (deleteButton) {
        const id = deleteButton.dataset.deleteId;

        if (!confirm("¿Estás seguro de que deseas eliminar este producto?")) {
            return;
        }

        const formData = new FormData();
        formData.append("id", id);

        try {
            const response = await fetch("api/admin_eliminar_producto.php", {
                method: "POST",
                credentials: "same-origin",
                body: formData
            });

            const data = await response.json();

            if (!response.ok || !data.ok) {
                throw new Error(data.mensaje || "No se pudo eliminar el producto.");
            }

            alert(data.mensaje);
            await loadAdminData();

        } catch (error) {
            console.error("Error al eliminar producto:", error);
            alert(error.message);
        }

        return;
    }

    // Detectar el botón Activar o Desactivar.
    const toggleButton = event.target.closest(".admin-toggle-btn");

    if (!toggleButton) return;

    const id = toggleButton.dataset.toggleId;
    const estado = toggleButton.dataset.toggleState;

    const accion = estado === "1" ? "activar" : "desactivar";

    if (!confirm(`¿Seguro que deseas ${accion} este producto?`)) {
        return;
    }

    const formData = new FormData();
    formData.append("id", id);
    formData.append("estado", estado);

    try {
        const response = await fetch(API_ESTADO_PRODUCTO, {
            method: "POST",
            credentials: "same-origin",
            body: formData
        });

        const data = await response.json();

        if (!response.ok || !data.ok) {
            throw new Error(data.mensaje || "No se pudo cambiar el estado.");
        }

        alert(data.mensaje);
        await loadAdminData();

    } catch (error) {
        console.error("Error al cambiar estado:", error);
        alert(error.message);
    }
});

// Abrir los detalles al hacer clic en un pedido.
orderList.addEventListener("click", event => {
    const button = event.target.closest(".admin-view-order");

    if (!button) return;

    console.log("Pedido seleccionado:", button.dataset.orderId);

    showAdminOrderDetails(button.dataset.orderId);
});

// Cerrar el diálogo con la X.
document.getElementById("close-order-dialog").addEventListener("click", () => {
    orderDialog.close();
});

// Cerrar el diálogo con el botón Cerrar.
document.getElementById("cancel-order-dialog").addEventListener("click", () => {
    orderDialog.close();
});

saveOrderStatusButton.addEventListener("click", updateAdminOrderStatus);

// Detectar los clics en los botones de categorías.

categoryList.addEventListener("click", event => {

    // Detectar el botón Editar categoría.
    const editButton = event.target.closest("[data-edit-category]");

    if (editButton) {
        editAdminCategory(editButton.dataset.editCategory);
        return;
    }

    // Detectar el botón Activar o Desactivar categoría.
    const toggleButton = event.target.closest("[data-toggle-category]");

    if (toggleButton) {
        const id = toggleButton.dataset.toggleCategory;
        const estado = toggleButton.dataset.toggleState;

        toggleAdminCategory(id, estado);
    }

});


// Escuchar el envío del formulario de categorías.
categoryForm.addEventListener("submit", event => {
    if (categoryId.value) {
        saveAdminCategory(event);
    } else {
        saveNewCategory(event);
    }
});

// Abrir formulario para agregar una categoría.
document.getElementById("add-category-button")
    .addEventListener("click", openNewCategoryDialog);

// Cerrar el formulario de categorías.
document.getElementById("close-category-dialog")
    .addEventListener("click", () => {
        categoryDialog.close();
    });

document.getElementById("cancel-category")
    .addEventListener("click", () => {
        categoryDialog.close();
    });

// Cierre de sesión (pendiente de conectar con PHP).

document.getElementById("admin-logout").addEventListener("click", async () => {

    const confirmar = confirm("¿Estás seguro de que deseas cerrar sesión?");

    if (!confirmar) return;

    try {
        const response = await fetch("api/logout.php", {
            method: "POST"
        });

        const data = await response.json();

        if (!response.ok || !data.ok) {
            throw new Error(data.mensaje || "No se pudo cerrar la sesión.");
        }

        window.location.href = "index.html";

    } catch (error) {
        console.error("Error al cerrar sesión:", error);
        alert(error.message);
    }

});


// Escuchar el envío del formulario de productos.
productForm.addEventListener("submit", saveAdminProduct);

// Cargar la información inicial del panel.
loadAdminData();