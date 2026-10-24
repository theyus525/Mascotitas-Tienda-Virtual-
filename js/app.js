"use strict";

/* =====================================================
   MASCOTITAS PET SHOP
   Lógica del frontend
===================================================== */


/* =====================================================
   CONFIGURACIÓN
===================================================== */

const CONFIG = {
    storeName: "Mascotitas Pet Shop",

    storeAddress: "Cl. 33 Sur #50a-12, Bogotá",

    phones: [
        "318 524 1071",
        "321 952 8457"
    ],

    shipping: {
        upTo12Km: 10000,
        over20Km: 18000
    },

    storageKeys: {
        cart: "mascotitas_cart_v1",
        users: "mascotitas_users_v1",
        session: "mascotitas_session_v1",
        orders: "mascotitas_orders_v1",
        pets: "mascotitas_pets_v1"
    }
};


/* =====================================================
   PRODUCTOS DE DEMOSTRACIÓN
=====================================================

   Los productos e imágenes son ejemplos.
   Sustituye las imágenes, precios y descripciones
   por los datos reales de Mascotitas Pet Shop.

===================================================== */

const PRODUCTS = [
    {
        id: 1,
        name: "Alimento para perro adulto",
        category: "comida",
        pet: "perros",
        price: 65000,
        emoji: "🥣",
        badge: "Popular",
        description: "Alimento para la alimentación diaria.",
        details: "Presentación de demostración. Verifica el peso, la marca y los ingredientes antes de publicar el producto.",
        image: ""
    },

    {
        id: 2,
        name: "Juguete mordedor",
        category: "jugueteria",
        pet: "perros",
        price: 18000,
        emoji: "🦴",
        badge: "Diversión",
        description: "Un juguete para sus momentos de juego.",
        details: "Accesorio de demostración. Selecciona el tamaño apropiado para tu mascota.",
        image: ""
    },

    {
        id: 3,
        name: "Pelota para mascotas",
        category: "jugueteria",
        pet: "perros",
        price: 12000,
        emoji: "🎾",
        badge: "Favorito",
        description: "Ideal para jugar y compartir.",
        details: "Producto de ejemplo. Confirma materiales, medidas y disponibilidad.",
        image: ""
    },

    {
        id: 4,
        name: "Premios para perro",
        category: "premios",
        pet: "perros",
        price: 15000,
        emoji: "🦴",
        badge: "Premios",
        description: "Una recompensa para sus buenos momentos.",
        details: "Producto de demostración. Revisa ingredientes y recomendaciones de consumo.",
        image: ""
    },

    {
        id: 5,
        name: "Alimento para gato adulto",
        category: "comida",
        pet: "gatos",
        price: 42000,
        emoji: "🐟",
        badge: "Esencial",
        description: "Alimentación diaria para gatos adultos.",
        details: "Presentación de demostración. Completa la información de marca y contenido.",
        image: ""
    },

    {
        id: 6,
        name: "Rascador para gato",
        category: "jugueteria",
        pet: "gatos",
        price: 55000,
        emoji: "🐈",
        badge: "Diversión",
        description: "Un espacio para jugar y rascar.",
        details: "Accesorio de demostración. Verifica las dimensiones y los materiales.",
        image: ""
    },

    {
        id: 7,
        name: "Alimento especial para mascotas",
        category: "especial",
        pet: "ambos",
        price: 78000,
        emoji: "🌿",
        badge: "Especial",
        description: "Opción para necesidades alimentarias específicas.",
        details: "Producto ilustrativo. Consulta la información del fabricante y las recomendaciones veterinarias pertinentes.",
        image: ""
    },

    {
        id: 8,
        name: "Premios para gato",
        category: "premios",
        pet: "gatos",
        price: 13000,
        emoji: "🐟",
        badge: "Premios",
        description: "Un pequeño gusto para consentirlo.",
        details: "Producto de demostración. Verifica ingredientes, tamaño de la porción y disponibilidad.",
        image: "Img/fancy fest.jpg"
    },
];


/* =====================================================
   ESTADO
===================================================== */

let cart = loadJSON(CONFIG.storageKeys.cart, []);
let users = loadJSON(CONFIG.storageKeys.users, []);
let orders = loadJSON(CONFIG.storageKeys.orders, []);
let pets = loadJSON(CONFIG.storageKeys.pets, []);

let currentUserId = loadJSON(CONFIG.storageKeys.session, null);

let currentAuthMode = "login";
let currentReceiptOrder = null;

let selectedAccountPhoto = "";
let selectedProfilePhoto = "";
let selectedPetPhoto = "";


/* =====================================================
   UTILIDADES
===================================================== */

function loadJSON(key, fallback) {
    try {
        const value = localStorage.getItem(key);

        if (value === null) {
            return fallback;
        }

        return JSON.parse(value);
    } catch (error) {
        console.error(`No fue posible leer ${key}:`, error);
        return fallback;
    }
}


function saveJSON(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error(`No fue posible guardar ${key}:`, error);

        showToast(
            "No se pudo guardar la información. Revisa el almacenamiento del navegador.",
            "error"
        );

        return false;
    }
}


function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}


function formatCurrency(amount) {
    return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    }).format(Number(amount) || 0);
}


function createId(prefix = "id") {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return `${prefix}-${window.crypto.randomUUID()}`;
    }

    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}


function getProduct(productId) {
    return PRODUCTS.find(product => product.id === Number(productId));
}


function getCurrentUser() {
    return users.find(user => user.id === currentUserId) || null;
}


function persistCart() {
    saveJSON(CONFIG.storageKeys.cart, cart);
}


function persistUsers() {
    saveJSON(CONFIG.storageKeys.users, users);
}


function persistOrders() {
    saveJSON(CONFIG.storageKeys.orders, orders);
}


function persistPets() {
    saveJSON(CONFIG.storageKeys.pets, pets);
}


function openDialog(id) {
    const dialog = document.getElementById(id);

    if (!dialog) {
        return;
    }

    if (typeof dialog.showModal === "function") {
        if (!dialog.open) {
            dialog.showModal();
        }
    } else {
        dialog.setAttribute("open", "");
    }
}


function closeDialog(id) {
    const dialog = document.getElementById(id);

    if (!dialog) {
        return;
    }

    if (typeof dialog.close === "function" && dialog.open) {
        dialog.close();
    } else {
        dialog.removeAttribute("open");
    }
}


function showToast(message, type = "success") {
    const container = document.getElementById("toast-container");

    if (!container) {
        return;
    }

    const toast = document.createElement("div");

    toast.className = `toast ${type}`;
    toast.textContent = message;

    container.appendChild(toast);

    window.setTimeout(() => {
        toast.remove();
    }, 3500);
}


/* =====================================================
   IMÁGENES
===================================================== */

function getImageMarkup(image, emoji, className = "") {
    const safeEmoji = escapeHTML(emoji || "🐾");

    if (image) {
        return `
            <img
                src="${escapeHTML(image)}"
                alt=""
                class="${escapeHTML(className)}"
                loading="lazy"
            >
        `;
    }

    return `
        <div class="product-placeholder ${escapeHTML(className)}" aria-hidden="true">
            ${safeEmoji}
        </div>
    `;
}


function readImageFile(file, callback) {
    if (!file) {
        callback("");
        return;
    }

    if (!file.type.startsWith("image/")) {
        showToast("Selecciona un archivo de imagen válido.", "error");
        callback("");
        return;
    }

    /*
       Límite de demostración para evitar guardar imágenes enormes
       en localStorage.
    */

    const maxSize = 700 * 1024;

    if (file.size > maxSize) {
        showToast(
            "La imagen supera 700 KB. Usa una imagen más pequeña.",
            "error"
        );

        callback("");
        return;
    }

    const reader = new FileReader();

    reader.onload = () => {
        callback(String(reader.result || ""));
    };

    reader.onerror = () => {
        showToast("No fue posible leer la imagen.", "error");
        callback("");
    };

    reader.readAsDataURL(file);
}


/* =====================================================
   CATÁLOGO
===================================================== */

function getCategoryLabel(category) {
    const labels = {
        perros: "Perros",
        gatos: "Gatos",
        jugueteria: "Juguetería",
        comida: "Comida",
        especial: "Comida especial",
        premios: "Premios"
    };

    return labels[category] || category;
}


function renderProducts() {
    const grid = document.getElementById("product-grid");
    const emptyState = document.getElementById("empty-products");

    const search = (
        document.getElementById("product-search").value || ""
    ).trim().toLocaleLowerCase("es");

    const category = document.getElementById("category-filter").value;

    const filteredProducts = PRODUCTS.filter(product => {
        const searchableText = [
            product.name,
            product.description,
            product.details,
            getCategoryLabel(product.category),
            product.pet
        ].join(" ").toLocaleLowerCase("es");

        const matchesSearch = searchableText.includes(search);

        const matchesCategory =
            category === "todos" ||
            product.category === category ||
            (category === "perros" && product.pet === "perros") ||
            (category === "gatos" && product.pet === "gatos");

        return matchesSearch && matchesCategory;
    });

    grid.innerHTML = "";

    emptyState.classList.toggle(
        "hidden",
        filteredProducts.length !== 0
    );

    filteredProducts.forEach(product => {
        const article = document.createElement("article");

        article.className = "product-card";

        article.innerHTML = `
            <div class="product-card-inner">

                <div class="product-face product-front">

                    <div class="product-image-area">

                        ${getImageMarkup(
                            product.image,
                            product.emoji,
                            "product-image"
                        )}

                        <span class="product-badge">
                            ${escapeHTML(product.badge)}
                        </span>

                        <span class="flip-hint">
                            Ver detalles ↻
                        </span>

                    </div>

                    <div class="product-info">

                        <span class="product-category">
                            ${escapeHTML(getCategoryLabel(product.category))}
                        </span>

                        <h3>${escapeHTML(product.name)}</h3>

                        <p class="product-description">
                            ${escapeHTML(product.description)}
                        </p>

                        <div class="product-card-footer">

                            <span class="product-price">
                                ${formatCurrency(product.price)}
                            </span>

                            <button
                                class="btn btn-primary btn-small"
                                type="button"
                                data-add-product="${product.id}"
                            >
                                Añadir +
                            </button>

                        </div>

                    </div>

                </div>


                <div class="product-face product-back">

                    <span class="eyebrow">Conoce el producto</span>

                    <h3>${escapeHTML(product.name)}</h3>

                    <p>${escapeHTML(product.details)}</p>

                    <span class="product-price">
                        ${formatCurrency(product.price)}
                    </span>

                    <button
                        class="btn btn-primary"
                        type="button"
                        data-add-product="${product.id}"
                    >
                        Añadir al carrito
                    </button>

                    <button
                        class="flip-back-button"
                        type="button"
                        data-flip-back
                    >
                        Volver ↶
                    </button>

                </div>

            </div>
        `;

        grid.appendChild(article);
    });
}


function setCategory(category) {
    const validCategories = [
        "perros",
        "gatos",
        "jugueteria",
        "comida",
        "especial",
        "premios"
    ];

    const normalizedCategory = validCategories.includes(category)
        ? category
        : "todos";

    document.getElementById("category-filter").value = normalizedCategory;

    renderProducts();

    document.getElementById("productos").scrollIntoView({
        behavior: "smooth"
    });

    document.getElementById("main-nav").classList.remove("open");
    document.getElementById("menu-toggle").setAttribute("aria-expanded", "false");
}


/* =====================================================
   CARRITO
===================================================== */

function addToCart(productId) {
    const product = getProduct(productId);

    if (!product) {
        showToast("No encontramos ese producto.", "error");
        return;
    }

    const existingItem = cart.find(item => item.productId === product.id);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            productId: product.id,
            quantity: 1
        });
    }

    persistCart();
    renderCart();

    showToast(`${product.name} se agregó al carrito.`);
}


function changeCartQuantity(productId, delta) {
    const item = cart.find(
        entry => entry.productId === Number(productId)
    );

    if (!item) {
        return;
    }

    item.quantity += Number(delta);

    if (item.quantity <= 0) {
        cart = cart.filter(
            entry => entry.productId !== Number(productId)
        );
    }

    persistCart();
    renderCart();
}


function removeFromCart(productId) {
    cart = cart.filter(
        item => item.productId !== Number(productId)
    );

    persistCart();
    renderCart();

    showToast("Producto eliminado del carrito.");
}


function getCartDetails() {
    return cart
        .map(item => {
            const product = getProduct(item.productId);

            if (!product) {
                return null;
            }

            return {
                ...product,
                quantity: item.quantity,
                lineTotal: product.price * item.quantity
            };
        })
        .filter(Boolean);
}


function getCartSubtotal() {
    return getCartDetails().reduce(
        (total, item) => total + item.lineTotal,
        0
    );
}


function getCartQuantity() {
    return cart.reduce(
        (total, item) => total + item.quantity,
        0
    );
}


function calculateShipping(deliveryType, distanceValue) {
    if (deliveryType === "recogida") {
        return {
            amount: 0,
            status: "confirmed",
            message: "Recogida en tienda: sin costo de envío."
        };
    }

    if (
        distanceValue === "" ||
        distanceValue === null ||
        distanceValue === undefined
    ) {
        return {
            amount: 0,
            status: "pending",
            message: "Ingresa la distancia estimada para calcular el envío."
        };
    }

    const distance = Number(distanceValue);

    if (!Number.isFinite(distance) || distance < 0) {
        return {
            amount: 0,
            status: "invalid",
            message: "La distancia ingresada no es válida."
        };
    }

    if (distance <= 12) {
        return {
            amount: CONFIG.shipping.upTo12Km,
            status: "estimated",
            message: "Tarifa estimada de $10.000 para distancias de hasta 12 km."
        };
    }

    if (distance > 20) {
        return {
            amount: CONFIG.shipping.over20Km,
            status: "estimated",
            message: "Tarifa estimada de $18.000 para distancias superiores a 20 km."
        };
    }

    return {
        amount: 0,
        status: "pending",
        message: "La tarifa para distancias superiores a 12 km y hasta 20 km está pendiente de confirmación."
    };
}


function renderCart() {
    const container = document.getElementById("cart-items");
    const emptyState = document.getElementById("empty-cart");
    const summary = document.getElementById("cart-summary");

    const details = getCartDetails();

    container.innerHTML = "";

    document.getElementById("cart-count").textContent =
        getCartQuantity();

    emptyState.classList.toggle("hidden", details.length > 0);
    summary.classList.toggle("hidden", details.length === 0);

    details.forEach(item => {
        const article = document.createElement("article");

        article.className = "cart-item";

        article.innerHTML = `
            ${getImageMarkup(
                item.image,
                item.emoji,
                "cart-item-image"
            )}

            <div class="cart-item-info">

                <h3>${escapeHTML(item.name)}</h3>

                <p>
                    Precio unitario:
                    ${formatCurrency(item.price)}
                </p>

                <div class="cart-item-bottom">

                    <div class="quantity-control">

                        <button
                            type="button"
                            aria-label="Disminuir cantidad"
                            data-cart-delta="-1"
                            data-product-id="${item.id}"
                        >
                            −
                        </button>

                        <span>${item.quantity}</span>

                        <button
                            type="button"
                            aria-label="Aumentar cantidad"
                            data-cart-delta="1"
                            data-product-id="${item.id}"
                        >
                            +
                        </button>

                    </div>

                    <strong>
                        ${formatCurrency(item.lineTotal)}
                    </strong>

                    <button
                        type="button"
                        class="remove-item"
                        data-remove-product="${item.id}"
                    >
                        Eliminar
                    </button>

                </div>

            </div>
        `;

        container.appendChild(article);
    });

    const subtotal = getCartSubtotal();

    const shipping = calculateShipping("domicilio", "");

    document.getElementById("cart-subtotal").textContent =
        formatCurrency(subtotal);

    document.getElementById("cart-shipping").textContent =
        "Por confirmar";

    document.getElementById("cart-total").textContent =
        formatCurrency(subtotal);

    document.querySelector(".shipping-note").textContent =
        "El total del carrito no incluye el envío hasta confirmar la dirección y la distancia.";

    if (details.length === 0) {
        document.getElementById("cart-subtotal").textContent =
            formatCurrency(0);

        document.getElementById("cart-shipping").textContent =
            formatCurrency(0);

        document.getElementById("cart-total").textContent =
            formatCurrency(0);
    }
}


/* =====================================================
   AUTENTICACIÓN DE DEMOSTRACIÓN
===================================================== */

function setAuthMode(mode) {
    currentAuthMode = mode;

    const isRegister = mode === "register";

    document.getElementById("auth-title").textContent =
        isRegister ? "Crear cuenta" : "Bienvenido";

    document.getElementById("auth-submit").textContent =
        isRegister ? "Crear mi cuenta" : "Iniciar sesión";

    document.getElementById("auth-password").autocomplete =
        isRegister ? "new-password" : "current-password";

    const registerFields = [
        "register-name-field",
        "register-phone-field",
        "register-address-field",
        "register-neighborhood-field",
        "register-photo-field"
    ];

    registerFields.forEach(id => {
        document.getElementById(id).classList.toggle(
            "hidden",
            !isRegister
        );
    });

    document.getElementById("auth-name").required = isRegister;
    document.getElementById("auth-phone").required = isRegister;

    document.querySelectorAll("[data-auth-mode]").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.authMode === mode
        );
    });
}


function openAccount() {
    const user = getCurrentUser();

    if (user) {
        renderProfile();
        openDialog("profile-dialog");
        return;
    }

    document.getElementById("auth-form").reset();

    selectedAccountPhoto = "";

    setAuthMode("login");
    openDialog("auth-dialog");
}


async function hashDemoPassword(password) {
    /*
       Hash para la demostración local.
       NO reemplaza la autenticación del backend.
    */

    if (window.crypto && window.crypto.subtle) {
        try {
            const bytes = new TextEncoder().encode(password);

            const digest = await window.crypto.subtle.digest(
                "SHA-256",
                bytes
            );

            return Array.from(new Uint8Array(digest))
                .map(byte => byte.toString(16).padStart(2, "0"))
                .join("");
        } catch (error) {
            console.warn("No fue posible calcular el hash local.", error);
        }
    }

    throw new Error(
        "No se pudo proteger la contraseña en este navegador."
    );
}


async function handleAuthSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;

    const email = form.elements.email.value.trim().toLowerCase();
    const password = form.elements.password.value;

    if (!email || !password) {
        showToast("Completa el correo y la contraseña.", "error");
        return;
    }

    if (currentAuthMode === "register") {
        const name = form.elements.name.value.trim();
        const phone = form.elements.phone.value.trim();

        if (!name || !phone) {
            showToast("Completa los datos obligatorios.", "error");
            return;
        }

        const exists = users.some(user => user.email === email);

        if (exists) {
            showToast("Ya existe una cuenta con ese correo.", "error");
            return;
        }

        const passwordHash = await hashDemoPassword(password);

        const user = {
            id: createId("user"),
            name,
            email,
            phone,
            address: form.elements.address.value.trim(),
            neighborhood: form.elements.neighborhood.value.trim(),
            photo: selectedAccountPhoto,
            passwordHash,
            createdAt: new Date().toISOString()
        };

        users.push(user);
        persistUsers();

        currentUserId = user.id;
        saveJSON(CONFIG.storageKeys.session, currentUserId);

        closeDialog("auth-dialog");

        renderAccountButton();

        showToast("Tu cuenta de demostración está creada.");

        return;
    }

    const passwordHash = await hashDemoPassword(password);

    const user = users.find(
        item =>
            item.email === email &&
            item.passwordHash === passwordHash
    );

    if (!user) {
        showToast("Correo o contraseña incorrectos.", "error");
        return;
    }

    currentUserId = user.id;

    saveJSON(CONFIG.storageKeys.session, currentUserId);

    closeDialog("auth-dialog");

    renderAccountButton();

    showToast(`¡Bienvenido, ${user.name}!`);
}


/* =====================================================
   PERFIL
===================================================== */

function renderAccountButton() {
    const user = getCurrentUser();

    const button = document.getElementById("account-button");
    const icon = document.getElementById("account-icon");

    if (user && user.photo) {
        icon.innerHTML = `
            <img
                src="${escapeHTML(user.photo)}"
                alt=""
                style="width:34px;height:34px;border-radius:50%;object-fit:cover;"
            >
        `;
    } else {
        icon.textContent = user ? "🐾" : "👤";
    }

    button.title = user ? `Mi cuenta: ${user.name}` : "Iniciar sesión";
}


function renderProfile() {
    const user = getCurrentUser();

    if (!user) {
        return;
    }

    document.getElementById("profile-display-name").textContent =
        user.name;

    document.getElementById("profile-display-email").textContent =
        user.email;

    document.getElementById("profile-name").value =
        user.name || "";

    document.getElementById("profile-email").value =
        user.email || "";

    document.getElementById("profile-phone").value =
        user.phone || "";

    document.getElementById("profile-address").value =
        user.address || "";

    document.getElementById("profile-neighborhood").value =
        user.neighborhood || "";

    document.getElementById("profile-avatar").src =
        user.photo || createAvatarPlaceholder();

    renderPets();
    renderOrderHistory();
}


function createAvatarPlaceholder() {
    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">
            <rect width="100" height="100" rx="50" fill="#F6F0E7"/>
            <text x="50" y="64" font-size="42" text-anchor="middle">🐾</text>
        </svg>
    `;

    return "data:image/svg+xml;charset=UTF-8," +
        encodeURIComponent(svg);
}


function handleProfileSubmit(event) {
    event.preventDefault();

    const user = getCurrentUser();

    if (!user) {
        showToast("Inicia sesión para actualizar tu perfil.", "error");
        return;
    }

    const form = event.currentTarget;

    const newEmail = form.elements.email.value.trim().toLowerCase();

    const emailInUse = users.some(
        otherUser =>
            otherUser.id !== user.id &&
            otherUser.email === newEmail
    );

    if (emailInUse) {
        showToast("Ese correo ya está asociado a otra cuenta.", "error");
        return;
    }

    user.name = form.elements.name.value.trim();
    user.email = newEmail;
    user.phone = form.elements.phone.value.trim();
    user.address = form.elements.address.value.trim();
    user.neighborhood = form.elements.neighborhood.value.trim();

    if (selectedProfilePhoto) {
        user.photo = selectedProfilePhoto;
    }

    persistUsers();

    selectedProfilePhoto = "";

    renderProfile();
    renderAccountButton();

    showToast("Tus datos se actualizaron.");
}


/* =====================================================
   MASCOTAS
===================================================== */

function getUserPets() {
    const user = getCurrentUser();

    if (!user) {
        return [];
    }

    return pets.filter(pet => pet.userId === user.id);
}


function handlePetSubmit(event) {
    event.preventDefault();

    const user = getCurrentUser();

    if (!user) {
        showToast("Inicia sesión para registrar mascotas.", "error");
        return;
    }

    const form = event.currentTarget;

    const pet = {
        id: createId("pet"),
        userId: user.id,

        name: form.elements.name.value.trim(),
        type: form.elements.type.value,
        age: form.elements.age.value.trim(),
        stage: form.elements.stage.value,
        food: form.elements.food.value.trim(),
        preferences: form.elements.preferences.value.trim(),
        photo: selectedPetPhoto,

        createdAt: new Date().toISOString()
    };

    pets.push(pet);

    persistPets();

    selectedPetPhoto = "";

    form.reset();

    renderPets();

    showToast(`${pet.name} fue registrada.`);
}


function renderPets() {
    const container = document.getElementById("pet-list");

    if (!container) {
        return;
    }

    const userPets = getUserPets();

    container.innerHTML = "";

    if (userPets.length === 0) {
        container.innerHTML = `
            <div class="empty-state full-field">
                <span>🐶 🐱</span>
                <h3>Aún no has registrado mascotas</h3>
                <p>Completa el formulario para comenzar.</p>
            </div>
        `;

        return;
    }

    userPets.forEach(pet => {
        const article = document.createElement("article");

        article.className = "pet-card";

        const emoji = pet.type === "gato" ? "🐱" : "🐶";

        article.innerHTML = `
            ${
                pet.photo
                    ? `
                        <img
                            src="${escapeHTML(pet.photo)}"
                            alt="Foto de ${escapeHTML(pet.name)}"
                        >
                    `
                    : `
                        <div class="product-placeholder">
                            ${emoji}
                        </div>
                    `
            }

            <h4>${escapeHTML(pet.name)}</h4>

            <p>
                ${escapeHTML(pet.type)}
                ${pet.age ? ` · ${escapeHTML(pet.age)}` : ""}
            </p>

            <p>
                Etapa: ${escapeHTML(pet.stage)}
            </p>

            ${
                pet.food
                    ? `<p>Alimentación: ${escapeHTML(pet.food)}</p>`
                    : ""
            }

            ${
                pet.preferences
                    ? `<p>Preferencias: ${escapeHTML(pet.preferences)}</p>`
                    : ""
            }

            <button
                type="button"
                class="btn btn-outline btn-small"
                data-delete-pet="${escapeHTML(pet.id)}"
            >
                Eliminar mascota
            </button>
        `;

        container.appendChild(article);
    });
}


function deletePet(petId) {
    const user = getCurrentUser();

    if (!user) {
        return;
    }

    pets = pets.filter(
        pet => !(pet.id === petId && pet.userId === user.id)
    );

    persistPets();

    renderPets();

    showToast("Mascota eliminada.");
}


/* =====================================================
   HISTORIAL DE PEDIDOS
===================================================== */

function getUserOrders() {
    const user = getCurrentUser();

    if (!user) {
        return [];
    }

    return orders.filter(order => order.userId === user.id);
}


function renderOrderHistory() {
    const container = document.getElementById("order-history");

    if (!container) {
        return;
    }

    const userOrders = getUserOrders();

    container.innerHTML = "";

    if (userOrders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <span>🧾</span>
                <h3>Aún no tienes pedidos</h3>
                <p>Cuando realices una compra de demostración, aparecerá aquí.</p>
            </div>
        `;

        return;
    }

    userOrders
        .slice()
        .reverse()
        .forEach(order => {
            const article = document.createElement("article");

            article.className = "order-history-card";

            article.innerHTML = `
                <h4>Pedido ${escapeHTML(order.id)}</h4>

                <p>
                    Fecha:
                    ${new Date(order.createdAt).toLocaleString("es-CO")}
                </p>

                <p>
                    Total estimado:
                    ${formatCurrency(order.total)}
                </p>

                <p>
                    Estado: ${escapeHTML(order.status)}
                </p>

                <button
                    class="btn btn-outline btn-small"
                    type="button"
                    data-view-order="${escapeHTML(order.id)}"
                >
                    Ver recibo
                </button>
            `;

            container.appendChild(article);
        });
}


/* =====================================================
   CHECKOUT
===================================================== */

function openCheckout() {
    if (cart.length === 0) {
        showToast("Agrega productos antes de continuar.", "error");
        return;
    }

    const user = getCurrentUser();
    const form = document.getElementById("checkout-form");

    form.reset();

    if (user) {
        document.getElementById("checkout-name").value =
            user.name || "";

        document.getElementById("checkout-email").value =
            user.email || "";

        document.getElementById("checkout-phone").value =
            user.phone || "";

        document.getElementById("checkout-address").value =
            user.address || "";

        document.getElementById("checkout-neighborhood").value =
            user.neighborhood || "";
    }

    updateDeliveryFields();
    renderCheckoutSummary();

    closeDialog("cart-dialog");

    openDialog("checkout-dialog");
}


function updateDeliveryFields() {
    const deliveryType = document.getElementById("checkout-type").value;

    const addressFields = document.getElementById("delivery-address-fields");

    const addressInput = document.getElementById("checkout-address");
    const distanceInput = document.getElementById("checkout-distance");

    const isHomeDelivery = deliveryType === "domicilio";

    addressFields.classList.toggle("hidden", !isHomeDelivery);

    addressInput.required = isHomeDelivery;
    distanceInput.required = isHomeDelivery;
}


function renderCheckoutSummary() {
    const details = getCartDetails();

    const container = document.getElementById("checkout-summary");

    container.innerHTML = "";

    details.forEach(item => {
        const row = document.createElement("div");

        row.className = "checkout-summary-item";

        row.innerHTML = `
            <span>
                ${escapeHTML(item.name)} × ${item.quantity}
            </span>

            <strong>${formatCurrency(item.lineTotal)}</strong>
        `;

        container.appendChild(row);
    });

    const deliveryType = document.getElementById("checkout-type").value;

    const distance = document.getElementById("checkout-distance").value;

    const shipping = calculateShipping(deliveryType, distance);

    const subtotal = getCartSubtotal();

    document.getElementById("checkout-subtotal").textContent =
        formatCurrency(subtotal);

    document.getElementById("checkout-shipping").textContent =
        shipping.status === "confirmed" || shipping.status === "estimated"
            ? formatCurrency(shipping.amount)
            : "Por confirmar";

    document.getElementById("checkout-total").textContent =
        shipping.status === "confirmed" || shipping.status === "estimated"
            ? formatCurrency(subtotal + shipping.amount)
            : formatCurrency(subtotal) + " + envío pendiente";

    document.getElementById("checkout-shipping-note").textContent =
        shipping.message;
}


function handleCheckoutSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;

    if (cart.length === 0) {
        showToast("El carrito está vacío.", "error");
        closeDialog("checkout-dialog");
        return;
    }

    if (!form.reportValidity()) {
        return;
    }

    const deliveryType = form.elements.deliveryType.value;

    const distance = form.elements.distance.value;

    const shipping = calculateShipping(deliveryType, distance);

    if (shipping.status === "invalid") {
        showToast("Verifica la distancia ingresada.", "error");
        return;
    }

    if (deliveryType === "domicilio") {
        const address = form.elements.address.value.trim();

        if (!address) {
            showToast("Ingresa la dirección de entrega.", "error");
            return;
        }
    }

    const subtotal = getCartSubtotal();

    const shippingAmount = shipping.amount;

    const shippingPending =
        shipping.status === "pending" ||
        shipping.status === "invalid";

    const total = subtotal + shippingAmount;

    const user = getCurrentUser();

    const details = getCartDetails();

    const order = {
        id: createId("MASC"),

        userId: user ? user.id : null,

        customer: {
            name: form.elements.name.value.trim(),
            email: form.elements.email.value.trim(),
            phone: form.elements.phone.value.trim()
        },

        delivery: {
            type: deliveryType,
            address: deliveryType === "domicilio"
                ? form.elements.address.value.trim()
                : CONFIG.storeAddress,

            neighborhood: deliveryType === "domicilio"
                ? form.elements.neighborhood.value.trim()
                : "",

            distanceKm: deliveryType === "domicilio"
                ? Number(distance)
                : null,

            shippingStatus: shipping.status,
            shippingMessage: shipping.message,
            shippingAmount
        },

        payment: form.elements.payment.value,

        notes: form.elements.notes.value.trim(),

        items: details.map(item => ({
            productId: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            lineTotal: item.lineTotal
        })),

        subtotal,
        total,

        status: "Pendiente de confirmación",

        createdAt: new Date().toISOString()
    };

    orders.push(order);

    persistOrders();

    currentReceiptOrder = order;

    renderReceipt(order);

    cart = [];

    persistCart();
    renderCart();

    closeDialog("checkout-dialog");

    openDialog("receipt-dialog");

    showToast("Se generó el pedido de demostración.");
}


/* =====================================================
   RECIBO
===================================================== */

function renderReceipt(order) {
    const container = document.getElementById("receipt-content");

    const deliveryLabel = order.delivery.type === "domicilio"
        ? "Envío a domicilio"
        : "Recogida en tienda";

    const paymentLabels = {
        contraentrega: "Pago contra entrega (por confirmar)",
        transferencia: "Transferencia bancaria (por confirmar)",
        efectivo: "Efectivo en tienda"
    };

    const rows = order.items.map(item => `
        <tr>
            <td>${escapeHTML(item.name)}</td>
            <td>${item.quantity}</td>
            <td>${formatCurrency(item.price)}</td>
            <td>${formatCurrency(item.lineTotal)}</td>
        </tr>
    `).join("");

    const shippingText =
        order.delivery.shippingStatus === "confirmed" ||
        order.delivery.shippingStatus === "estimated"
            ? formatCurrency(order.delivery.shippingAmount)
            : "Por confirmar";

    const totalText =
        order.delivery.shippingStatus === "pending"
            ? `${formatCurrency(order.subtotal)} + envío por confirmar`
            : formatCurrency(order.total);

    container.innerHTML = `
        <div class="receipt-brand">
            <h2>🐾 Mascotitas Pet Shop</h2>
            <p>Resumen de pedido</p>
            <p>${escapeHTML(CONFIG.storeAddress)}</p>
            <p>${escapeHTML(CONFIG.phones.join(" · "))}</p>
        </div>

        <div class="receipt-meta">

            <p>
                <strong>Número de pedido:</strong>
                ${escapeHTML(order.id)}
            </p>

            <p>
                <strong>Fecha:</strong>
                ${new Date(order.createdAt).toLocaleString("es-CO")}
            </p>

            <p>
                <strong>Cliente:</strong>
                ${escapeHTML(order.customer.name)}
            </p>

            <p>
                <strong>Correo:</strong>
                ${escapeHTML(order.customer.email)}
            </p>

            <p>
                <strong>Celular:</strong>
                ${escapeHTML(order.customer.phone)}
            </p>

            <p>
                <strong>Entrega:</strong>
                ${escapeHTML(deliveryLabel)}
            </p>

            ${
                order.delivery.type === "domicilio"
                    ? `
                        <p>
                            <strong>Dirección:</strong>
                            ${escapeHTML(order.delivery.address)}
                        </p>

                        <p>
                            <strong>Barrio:</strong>
                            ${escapeHTML(order.delivery.neighborhood || "No especificado")}
                        </p>
                    `
                    : ""
            }

            <p>
                <strong>Pago seleccionado:</strong>
                ${escapeHTML(paymentLabels[order.payment] || order.payment)}
            </p>

            <p>
                <strong>Estado:</strong>
                ${escapeHTML(order.status)}
            </p>

        </div>

        <table class="receipt-table">
            <thead>
                <tr>
                    <th>Producto</th>
                    <th>Cant.</th>
                    <th>Precio</th>
                    <th>Total</th>
                </tr>
            </thead>

            <tbody>
                ${rows}
            </tbody>
        </table>

        <div class="summary-row">
            <span>Subtotal</span>
            <strong>${formatCurrency(order.subtotal)}</strong>
        </div>

        <div class="summary-row">
            <span>Envío</span>
            <strong>${shippingText}</strong>
        </div>

        <div class="receipt-total">
            Total estimado: ${totalText}
        </div>

        ${
            order.notes
                ? `
                    <div class="receipt-message">
                        <strong>Notas del pedido:</strong>
                        <p>${escapeHTML(order.notes)}</p>
                    </div>
                `
                : ""
        }

        <div class="receipt-message">
            Este documento es un comprobante de demostración.
            No constituye una factura electrónica, una confirmación
            de pago ni una garantía de disponibilidad. La tienda debe
            confirmar el pedido, el envío y el método de pago.
        </div>
    `;
}


function printReceipt() {
    if (!currentReceiptOrder) {
        return;
    }

    window.print();
}


function prepareReceiptEmail() {
    if (!currentReceiptOrder) {
        showToast("No hay un pedido seleccionado.", "error");
        return;
    }

    const order = currentReceiptOrder;

    const subject = `Pedido Mascotitas ${order.id}`;

    const body = [
        `Hola, quisiera confirmar mi pedido ${order.id}.`,
        "",
        `Nombre: ${order.customer.name}`,
        `Correo: ${order.customer.email}`,
        `Celular: ${order.customer.phone}`,
        `Subtotal: ${formatCurrency(order.subtotal)}`,
        `Total estimado: ${formatCurrency(order.total)}`,
        "",
        "Productos:",
        ...order.items.map(item =>
            `- ${item.name} x ${item.quantity}: ${formatCurrency(item.lineTotal)}`
        ),
        "",
        "Este mensaje fue preparado desde el prototipo de Mascotitas Pet Shop."
    ].join("\n");

    /*
       El correo de destino debe configurarse cuando se conozca
       la dirección oficial del negocio.
    */

    const recipient = "";

    const mailto =
        `mailto:${recipient}?subject=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;

    showToast(
        "Se preparó el mensaje en tu aplicación de correo, si está configurada."
    );
}


function viewOrder(orderId) {
    const user = getCurrentUser();

    if (!user) {
        return;
    }

    const order = orders.find(
        item => item.id === orderId && item.userId === user.id
    );

    if (!order) {
        showToast("No encontramos ese pedido.", "error");
        return;
    }

    currentReceiptOrder = order;

    renderReceipt(order);

    openDialog("receipt-dialog");
}


/* =====================================================
   EVENTOS
===================================================== */

function initializeEvents() {

    /* Navegación móvil */

    document.getElementById("menu-toggle").addEventListener("click", () => {
        const nav = document.getElementById("main-nav");

        const isOpen = nav.classList.toggle("open");

        document.getElementById("menu-toggle").setAttribute(
            "aria-expanded",
            String(isOpen)
        );
    });


    /* Búsqueda y filtros */

    document.getElementById("product-search").addEventListener(
        "input",
        renderProducts
    );

    document.getElementById("category-filter").addEventListener(
        "change",
        renderProducts
    );

    document.getElementById("reset-filters").addEventListener("click", () => {
        document.getElementById("product-search").value = "";
        document.getElementById("category-filter").value = "todos";

        renderProducts();
    });


    /* Categorías */

    document.querySelectorAll("[data-category]").forEach(button => {
        button.addEventListener("click", () => {
            setCategory(button.dataset.category);
        });
    });

    document.querySelectorAll("[data-nav-category]").forEach(link => {
        link.addEventListener("click", () => {
            setCategory(link.dataset.navCategory);
        });
    });


    /* Catálogo: añadir y girar tarjetas */

    document.getElementById("product-grid").addEventListener("click", event => {
        const addButton = event.target.closest("[data-add-product]");

        if (addButton) {
            addToCart(addButton.dataset.addProduct);
            return;
        }

        const backButton = event.target.closest("[data-flip-back]");

        if (backButton) {
            const card = backButton.closest(".product-card");

            if (card) {
                card.classList.remove("is-flipped");
            }

            return;
        }

        const card = event.target.closest(".product-card");

        if (card && !event.target.closest("button")) {
            card.classList.toggle("is-flipped");
        }
    });


    /* Carrito */

    document.getElementById("open-cart").addEventListener("click", () => {
        renderCart();
        openDialog("cart-dialog");
    });

    document.getElementById("cart-items").addEventListener("click", event => {
        const quantityButton = event.target.closest("[data-cart-delta]");

        if (quantityButton) {
            changeCartQuantity(
                quantityButton.dataset.productId,
                Number(quantityButton.dataset.cartDelta)
            );

            return;
        }

        const removeButton = event.target.closest("[data-remove-product]");

        if (removeButton) {
            removeFromCart(removeButton.dataset.removeProduct);
        }
    });

    document.getElementById("checkout-button").addEventListener(
        "click",
        openCheckout
    );


    /* Ventanas emergentes */

    document.querySelectorAll("[data-close-dialog]").forEach(button => {
        button.addEventListener("click", () => {
            closeDialog(button.dataset.closeDialog);
        });
    });


    /* Cuenta */

    document.getElementById("account-button").addEventListener(
        "click",
        openAccount
    );

    document.querySelectorAll("[data-auth-mode]").forEach(button => {
        button.addEventListener("click", () => {
            setAuthMode(button.dataset.authMode);
        });
    });

    document.getElementById("auth-form").addEventListener(
        "submit",
        async event => {
            try {
                await handleAuthSubmit(event);
            } catch (error) {
                console.error(error);

                showToast(
                    "No fue posible completar la operación de cuenta.",
                    "error"
                );
            }
        }
    );


    /* Foto durante el registro */

    document.getElementById("auth-photo").addEventListener(
        "change",
        event => {
            const file = event.target.files[0];

            readImageFile(file, image => {
                selectedAccountPhoto = image;
            });
        }
    );


    /* Perfil */

    document.querySelectorAll("[data-profile-tab]").forEach(button => {
        button.addEventListener("click", () => {
            const selectedTab = button.dataset.profileTab;

            document.querySelectorAll("[data-profile-tab]").forEach(tab => {
                tab.classList.toggle("active", tab === button);
            });

            document.querySelectorAll(".profile-panel").forEach(panel => {
                panel.classList.add("hidden");
            });

            document.getElementById(
                `profile-panel-${selectedTab}`
            ).classList.remove("hidden");
        });
    });

    document.getElementById("profile-photo").addEventListener(
        "change",
        event => {
            readImageFile(event.target.files[0], image => {
                selectedProfilePhoto = image;
            });
        }
    );

    document.getElementById("profile-form").addEventListener(
        "submit",
        handleProfileSubmit
    );


    /* Mascotas */

    document.getElementById("pet-photo").addEventListener(
        "change",
        event => {
            readImageFile(event.target.files[0], image => {
                selectedPetPhoto = image;
            });
        }
    );

    document.getElementById("pet-form").addEventListener(
        "submit",
        handlePetSubmit
    );

    document.getElementById("pet-list").addEventListener("click", event => {
        const button = event.target.closest("[data-delete-pet]");

        if (button) {
            deletePet(button.dataset.deletePet);
        }
    });


    /* Historial */

    document.getElementById("order-history").addEventListener(
        "click",
        event => {
            const button = event.target.closest("[data-view-order]");

            if (button) {
                viewOrder(button.dataset.viewOrder);
            }
        }
    );


    /* Cerrar sesión */

    document.getElementById("logout-button").addEventListener("click", () => {
        currentUserId = null;

        saveJSON(CONFIG.storageKeys.session, null);

        selectedAccountPhoto = "";
        selectedProfilePhoto = "";
        selectedPetPhoto = "";

        closeDialog("profile-dialog");

        renderAccountButton();

        showToast("Has cerrado sesión.");
    });


    /* Checkout */

    document.getElementById("checkout-type").addEventListener(
        "change",
        () => {
            updateDeliveryFields();
            renderCheckoutSummary();
        }
    );

    document.getElementById("checkout-distance").addEventListener(
        "input",
        renderCheckoutSummary
    );

    document.getElementById("checkout-form").addEventListener(
        "submit",
        handleCheckoutSubmit
    );


    /* Recibo */

    document.getElementById("print-receipt").addEventListener(
        "click",
        printReceipt
    );

    document.getElementById("prepare-email").addEventListener(
        "click",
        prepareReceiptEmail
    );

    document.getElementById("receipt-done").addEventListener("click", () => {
        closeDialog("receipt-dialog");

        showToast("Gracias por visitar Mascotitas Pet Shop.");
    });


    /* Año actual */

    document.getElementById("current-year").textContent =
        new Date().getFullYear();


    /* Información de entrega */

    document.getElementById("delivery-info-link").addEventListener(
        "click",
        event => {
            event.preventDefault();

            document.getElementById("entregas").scrollIntoView({
                behavior: "smooth"
            });
        }
    );
}


/* =====================================================
   INICIALIZACIÓN
===================================================== */

function initializeApp() {
    /*
       Validar que el carrito guardado contenga productos
       existentes y cantidades positivas.
    */

    cart = cart.filter(item => {
        return (
            getProduct(item.productId) &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0
        );
    });

    persistCart();

    renderProducts();
    renderCart();
    renderAccountButton();

    initializeEvents();
}


document.addEventListener("DOMContentLoaded", initializeApp);