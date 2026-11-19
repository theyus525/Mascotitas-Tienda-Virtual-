const API_ADMIN = "api/admin_productos.php";
const API_GUARDAR_PRODUCTO = "api/admin_guardar_producto.php";
const API_ACTUALIZAR_PRODUCTO = "api/admin_actualizar_producto.php";
const API_ESTADO_PRODUCTO = "api/admin_estado_producto.php";
const productId = document.getElementById("product-id");

const productList = document.getElementById("admin-products-list");
const categoryList = document.getElementById("admin-categories-list");

let adminProducts = [];
let adminCategories = [];

const productDialog = document.getElementById("product-dialog");
const productForm = document.getElementById("product-form");
const productCategory = document.getElementById("product-category");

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
    categoryList.innerHTML = adminCategories.map(category => `
        <article class="admin-category-card">
            <strong>${escapeAdminHTML(category.nombre)}</strong>
            <p>${escapeAdminHTML(category.slug)}</p>
            <small>${Number(category.estado) === 1 ? "Activa" : "Inactiva"}</small>
        </article>
    `).join("");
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
    button.addEventListener("click", () => {
        const section = button.dataset.section;

        document.querySelectorAll(".admin-section").forEach(item => {
            item.hidden = item.id !== `section-${section}`;
        });

        document.querySelectorAll(".admin-nav-link[data-section]").forEach(item => {
            item.classList.toggle("active", item === button);
        });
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

productList.addEventListener("click", async event => {

    // Detectar el botón Editar.
    const editButton = event.target.closest(".admin-edit-btn");

    if (editButton) {
        editAdminProduct(editButton.dataset.editId);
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

document.getElementById("admin-logout").addEventListener("click", async () => {
    alert("En el siguiente paso conectaremos el cierre de sesión con PHP.");
});

loadAdminData();

// Escuchar el envío del formulario.
productForm.addEventListener("submit", saveAdminProduct);