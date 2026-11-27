"use strict"; // modo estricto de JavaScript

// MASCOTITAS PET SHOP 

const CONFIG = {
    storeName: "Mascotitas Pet Shop",
    storeAddress: "Cl. 33 Sur #50a-12, Bogotá",
    phones: ["318 524 1071", "321 952 8457"],
    shipping: { upTo12Km: 10000, over20Km: 18000 },
    storageKeys: {
        cart: "mascotitas_cart_v1",
        users: "mascotitas_users_v1",
        session: "mascotitas_session_v1",
        orders: "mascotitas_orders_v1",
        pets: "mascotitas_pets_v1"
    }
};

// RUTAS DE IMÁGENES
const IMAGE_PATHS = {
    usuarios: "uploads/usuarios/",
    productos: "uploads/productos/",
    mascotas: "uploads/mascotas/"
};

// Obtener la ruta correcta de una imagen.
function obtenerRutaImagenProducto(imagen) {
    if (!imagen) {
        return "";
    }

    // Si ya es una URL completa, utilizarla directamente.
    if (/^https?:\/\//i.test(imagen)) {
        return imagen;
    }

    // Si es un nombre de archivo antiguo, utilizar la ruta local.
    return IMAGE_PATHS.productos + imagen;
}

//CATÁLOGO

const BASE_PRODUCTS = [
    { id: 1, name: "Alimento para perro adulto", category: "comida", pet: "perros", price: 65000, emoji: "🥣", badge: "Popular", description: "Alimento para la alimentación diaria.", details: "Presentación de demostración. Verifica peso, marca e ingredientes antes de publicar.", image: "" },
    { id: 2, name: "Juguete mordedor", category: "jugueteria", pet: "perros", price: 18000, emoji: "🦴", badge: "Diversión", description: "Un juguete para sus momentos de juego.", details: "Selecciona el tamaño apropiado para tu mascota.", image: "" },
    { id: 3, name: "Pelota para mascotas", category: "jugueteria", pet: "perros", price: 12000, emoji: "🎾", badge: "Favorito", description: "Ideal para jugar y compartir.", details: "Confirma materiales, medidas y disponibilidad.", image: "" },
    { id: 4, name: "Premios para perro", category: "premios", pet: "perros", price: 15000, emoji: "🦴", badge: "Premios", description: "Una recompensa para sus buenos momentos.", details: "Revisa ingredientes y recomendaciones de consumo.", image: "" },
    { id: 5, name: "Alimento para gato adulto", category: "comida", pet: "gatos", price: 42000, emoji: "🐟", badge: "Esencial", description: "Alimentación diaria para gatos adultos.", details: "Completa la información de marca y contenido.", image: "" },
    { id: 6, name: "Rascador para gato", category: "jugueteria", pet: "gatos", price: 55000, emoji: "🐈", badge: "Diversión", description: "Un espacio para jugar y rascar.", details: "Verifica dimensiones y materiales.", image: "" },
    { id: 7, name: "Alimento especial para mascotas", category: "especial", pet: "ambos", price: 78000, emoji: "🌿", badge: "Especial", description: "Opción para necesidades alimentarias específicas.", details: "Consulta la información del fabricante y recomendaciones veterinarias.", image: "" },
    { id: 8, name: "Premios para gato", category: "premios", pet: "gatos", price: 13000, emoji: "🐟", badge: "Premios", description: "Un pequeño gusto para consentirlo.", details: "Verifica ingredientes, tamaño de la porción y disponibilidad.", image: "Img/fancy fest.jpg" }
];

const PRODUCT_NAMES_BY_CATEGORY = {
    perros: [
        "Correa reflectiva para perro", "Arnés ajustable para perro", "Placa de identificación para perro",
        "Comedero antideslizante para perro", "Bebedero portátil para perro", "Impermeable para perro",
        "Camiseta ligera para perro", "Botas protectoras para perro", "Manta de viaje para perro",
        "Toalla absorbente para perro", "Guante removedor de pelo", "Cepillo para pelo corto",
        "Cepillo para pelo largo", "Cortaúñas para perro", "Bolsas para recoger desechos",
        "Dispensador de bolsas", "Protector de asiento para automóvil", "Cinturón de seguridad para perro",
        "Bozal cómodo para perro", "Kit básico de paseo para perro"
    ],
    gatos: [
        "Varita interactiva para gato", "Túnel plegable para gato", "Pelota con cascabel para gato",
        "Ratón de tela para gato", "Rascador vertical compacto", "Rascador de cartón",
        "Hamaca para ventana de gato", "Fuente de agua para gato", "Comedero elevado para gato",
        "Pala para arenero", "Tapete atrapaarena", "Arena aglomerante para gato",
        "Arena vegetal para gato", "Caja de arena cubierta", "Transportadora para gato",
        "Collar con broche de seguridad para gato", "Placa de identificación para gato", "Cepillo para gato",
        "Guante de aseo para gato", "Manta suave para gato"
    ],
    jugueteria: [
        "Pelota resistente para perro", "Mordedor de caucho", "Cuerda para tirar",
        "Frisbee para perro", "Juguete dispensador de premios", "Pelota con sonido",
        "Hueso de juguete", "Pelota luminosa", "Juguete de cuerda pequeño",
        "Juguete de cuerda grande", "Ratón de juguete para gato", "Pelota con cascabel para gato",
        "Caña con plumas", "Túnel de juego para gato", "Circuito de pelotas",
        "Juguete rellenable", "Aro de actividad", "Juguete texturizado",
        "Pelota suave para cachorro", "Juguete interactivo de olfato"
    ],
    comida: [
        "Concentrado para cachorro", "Concentrado para perro adulto", "Concentrado para perro senior",
        "Alimento húmedo para perro", "Croquetas para raza pequeña", "Croquetas para raza mediana",
        "Croquetas para raza grande", "Concentrado para gatito", "Concentrado para gato adulto",
        "Concentrado para gato senior", "Alimento húmedo para gato", "Sobres de pollo para gato",
        "Sobres de pescado para gato", "Alimento para aves domésticas", "Mezcla de semillas para aves",
        "Pellets para conejo", "Heno para roedores", "Alimento para hámster",
        "Alimento en escamas para peces", "Alimento granulado para peces"
    ],
    especial: [
        "Alimento para perro de piel sensible", "Alimento para perro control de peso", "Alimento para perro digestión sensible",
        "Alimento para perro senior especial", "Alimento para cachorro de talla pequeña", "Alimento para gato esterilizado",
        "Alimento para gato de interior", "Alimento para gato control de bolas de pelo", "Alimento para gato digestión sensible",
        "Alimento para gato senior", "Alimento húmedo de recuperación", "Alimento monoproteico para perro",
        "Alimento sin cereales para perro", "Alimento para perro de raza pequeña", "Alimento para gato de raza pequeña",
        "Alimento veterinario control urinario", "Alimento veterinario gastrointestinal", "Alimento para mascota con actividad alta",
        "Fórmula para cachorro sensible", "Fórmula para gatito sensible"
    ],
    premios: [
        "Premios blandos para cachorro", "Galletas para perro adulto", "Bocaditos de pollo para perro",
        "Premios dentales para perro", "Tiras masticables para perro", "Premios de entrenamiento pequeños",
        "Galletas horneadas para perro", "Premios de cordero para perro", "Bocaditos de salmón para gato",
        "Premios crujientes para gato", "Snacks cremosos para gato", "Premios dentales para gato",
        "Galletas de hierba gatera", "Premios para aves domésticas", "Barras de semillas para aves",
        "Snacks de heno para conejo", "Premios vegetales para roedores", "Bocaditos para hámster",
        "Snacks para peces ornamentales", "Pack surtido de premios"
    ],
    aves: [
        "Jaula mediana para ave", "Percha natural para ave", "Columpio para periquito",
        "Bebedero para aves", "Comedero para jaula", "Baño externo para aves",
        "Juguete de madera para ave", "Campana para periquito", "Espejo para ave",
        "Nido para ave pequeña", "Transportadora para ave", "Mezcla de semillas para canario",
        "Mezcla para periquito", "Pellets para aves pequeñas", "Bloque mineral para aves",
        "Calcio para aves", "Papel absorbente para jaula", "Cepillo para limpiar jaula",
        "Cubierta ligera para jaula", "Kit inicial para aves"
    ],
    roedores: [
        "Jaula para hámster", "Rueda de ejercicio para hámster", "Túnel para roedores",
        "Casa de madera para roedores", "Bebedero para hámster", "Comedero para roedores",
        "Sustrato absorbente", "Lecho de papel para roedores", "Heno para conejo",
        "Refugio para conejo", "Juguete para roer", "Pelota para hámster",
        "Transportadora para roedores", "Cepillo para conejo", "Cortaúñas para roedores",
        "Bandeja sanitaria para conejo", "Comedero de heno", "Botella de agua para roedores",
        "Manta para cobaya", "Kit inicial para roedores"
    ],
    peces: [
        "Acuario pequeño", "Filtro para acuario", "Bomba de aire",
        "Piedras decorativas para acuario", "Plantas artificiales para acuario", "Red para peces",
        "Termómetro para acuario", "Calentador para acuario", "Acondicionador de agua",
        "Limpiador de grava", "Alimento en escamas", "Alimento granulado",
        "Alimento para peces de fondo", "Decoración para acuario", "Luz LED para acuario",
        "Manguera para sifonado", "Esponja para filtro", "Kit de mantenimiento de acuario",
        "Comedero automático para peces", "Acuario de iniciación"
    ],
    adiestramiento: [
        "Clicker de entrenamiento", "Correa larga de adiestramiento", "Bolsa para premios",
        "Conos de entrenamiento", "Aro de agilidad", "Valla portátil de entrenamiento",
        "Silbato para perros", "Target de entrenamiento", "Tapete olfativo",
        "Dispensador de premios", "Arnés de entrenamiento", "Correa antitirones",
        "Juguete de recompensa", "Pelota de entrenamiento", "Manta de descanso",
        "Kit de obediencia básica", "Marcador de entrenamiento", "Obstáculo de agilidad",
        "Bolsa de transporte para accesorios", "Kit de adiestramiento inicial"
    ],
    bienestar: [
        "Cepillo de masaje para mascotas", "Cama acolchada para perro", "Cama suave para gato",
        "Manta térmica para mascotas", "Toalla de microfibra", "Guante de aseo",
        "Cepillo quitapelo", "Cortaúñas para mascotas", "Lima para uñas",
        "Champú para mascotas", "Acondicionador para mascotas", "Loción limpiadora de patas",
        "Toallitas de limpieza para mascotas", "Cama ortopédica para perro", "Alfombra refrescante",
        "Comedero lento", "Fuente de agua para mascotas", "Transportadora ventilada",
        "Kit de cuidado del pelaje", "Kit básico de bienestar"
    ],
    eventos: [
        "Kit de cumpleaños para mascota", "Gorro de cumpleaños para mascota", "Bandana festiva",
        "Decoración para fiesta de mascotas", "Plato temático para celebración", "Juguete de celebración",
        "Paquete de premios para evento", "Tarjeta de felicitación para mascota", "Paquete de globos decorativos",
        "Moño festivo para mascota", "Disfraz ligero para mascota", "Paquete de fotografías para evento",
        "Kit de bienvenida para cachorro", "Kit de bienvenida para gatito", "Detalle para adopción",
        "Paquete para reunión de mascotas", "Accesorios para sesión fotográfica", "Bolsa de recuerdos para invitados",
        "Kit de celebración familiar", "Paquete especial para eventos"
    ],
    "otras-mascotas": [
        "Accesorios para mascotas pequeñas", "Comedero para mascotas pequeñas", "Bebedero para mascotas pequeñas",
        "Transportadora para mascotas pequeñas", "Manta para mascotas pequeñas", "Cepillo para mascotas pequeñas",
        "Juguete para mascotas pequeñas", "Kit de limpieza para hábitat", "Refugio para mascotas pequeñas",
        "Accesorios para hábitat de mascotas pequeñas", "Comedero para tortuga", "Bebedero para tortuga",
        "Lámpara UV para reptiles", "Sustrato para reptiles", "Termómetro para terrario",
        "Refugio para tortuga", "Alimento para tortuga", "Vitaminas para reptiles",
        "Kit inicial para reptiles", "Decoración para terrario"
    ]
};

const CATEGORY_LABELS = {
    perros: "Perros", gatos: "Gatos", aves: "Aves", roedores: "Roedores", peces: "Peces",
    "otras-mascotas": "Otras mascotas", comida: "Alimentación", especial: "Comida especial",
    premios: "Premios", jugueteria: "Juguetería", adiestramiento: "Adiestramiento",
    bienestar: "Bienestar", eventos: "Eventos"
};

const CATEGORY_EMOJIS = {
    perros: "🐶", gatos: "🐱", aves: "🐦", roedores: "🐹", peces: "🐟",
    "otras-mascotas": "🐾", comida: "🥣", especial: "🌿", premios: "🦴",
    jugueteria: "🧸", adiestramiento: "🎓", bienestar: "💛", eventos: "🎉"
};

/* Mapeo del HTML al JS */
const HTML_CATEGORY_MAP = {
    "perros": "perros", "gatos": "gatos", "jugueteria": "jugueteria",
    "comida": "comida", "especial": "especial", "premios": "premios",
    "aves": "aves", "roedores": "roedores", "peces": "peces",
    "adiestramiento": "adiestramiento", "bienestar": "bienestar",
    "eventos": "eventos",
    "otras mascotas": "otras-mascotas", "otros": "otros"
};

function getCategoryLabel(c) {
    // Buscar primero el nombre de la categoría que viene de MySQL.
    const category = state.categories.find(
        item => item.slug === c
    );

    // Si existe en MySQL, utilizar su nombre.
    if (category) {
        return category.nombre;
    }

    // Si no, conservar las etiquetas anteriores.
    return CATEGORY_LABELS[c] || "Productos";
}

function getCategoryEmoji(c) { return CATEGORY_EMOJIS[c] || "🐾"; }

function getProductPet(category, index) {
    if (["perros","gatos","aves","roedores","peces"].includes(category)) return category;
    if (category === "otras-mascotas") return "otras";
    if (category === "especial") return index % 2 === 0 ? "perros" : "gatos";
    if (category === "comida" || category === "premios") return index % 2 === 0 ? "perros" : "gatos";
    return "ambos";
}

function getProductPrice(category, index) {
    const ranges = {
        perros: [12000, 85000], gatos: [10000, 75000], aves: [8000, 65000],
        roedores: [7000, 60000], peces: [8000, 95000], "otras-mascotas": [8000, 65000],
        comida: [18000, 110000], especial: [35000, 140000], premios: [7000, 35000],
        jugueteria: [8000, 55000], adiestramiento: [10000, 90000],
        bienestar: [10000, 120000], eventos: [8000, 80000]
    };
    const r = ranges[category] || [10000, 50000];
    const step = 1000;
    const span = Math.max(1, (r[1] - r[0]) / step);
    return r[0] + (Math.floor(index * 7.31) % span) * step;
}

function buildProductCatalog() {
    const products = [...BASE_PRODUCTS];
    let nextId = Math.max(...products.map(p => p.id)) + 1;
    Object.entries(PRODUCT_NAMES_BY_CATEGORY).forEach(([category, names]) => {
        names.forEach((name, index) => {
            if (products.some(p => p.name.toLowerCase() === name.toLowerCase())) return;
            products.push({
                id: nextId++, name, category,
                pet: getProductPet(category, index),
                price: getProductPrice(category, index),
                emoji: getCategoryEmoji(category),
                badge: "", description: `${name}. Consulta disponibilidad en tienda.`,
                details: "Producto de catálogo de demostración. Confirma características, precio e inventario.",
                image: ""
            });
        });
    });
    return products;
}

const PRODUCT_CATALOG = buildProductCatalog();


/* =====================================================
   UTILIDADES
===================================================== */

function $(s, p = document) { return p.querySelector(s); }
function $$(s, p = document) { return Array.from(p.querySelectorAll(s)); }

function escapeHTML(v) {
    return String(v ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
}
function formatCurrency(v) {
    return new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(Number(v) || 0);
}
function getNumber(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function createId(prefix = "item") { return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`; }
function normalizeText(v) { return String(v ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); }
function safeParseJSON(v, fb) { try { return v ? JSON.parse(v) : fb; } catch { return fb; } }
function getStoredValue(k, fb = null) { try { return safeParseJSON(localStorage.getItem(k), fb); } catch { return fb; } }
function setStoredValue(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
function removeStoredValue(k) { try { localStorage.removeItem(k); } catch {} }
function debounce(cb, d = 250) { let t; return function (...a) { clearTimeout(t); t = setTimeout(() => cb.apply(this, a), d); }; }


/* =====================================================
   ESTADO
===================================================== */

const state = {
    products: [...PRODUCT_CATALOG],
    categories: [],
    cart: [],
    currentCategory: "todos",
    currentPet: "todos",
    searchTerm: "",
    sortBy: "default",
    selectedProduct: null,
    currentUser: null,
    currentCalendarDate: new Date(),
    isCatalogExpanded: false,
    collapsedLimit: 8
};


/* =====================================================
   PERSISTENCIA
===================================================== */

function normalizeCartItem(item) {
    if (!item || item.productId === undefined) return null;
    const product = state.products.find(p => String(p.id) === String(item.productId));
    if (!product) return null;
    return { productId: product.id, quantity: Math.max(1, Math.floor(getNumber(item.quantity))) };
}
function loadCart() {
    const saved = getStoredValue(CONFIG.storageKeys.cart, []);
    state.cart = Array.isArray(saved) ? saved.map(normalizeCartItem).filter(Boolean) : [];
}
function saveCart() { setStoredValue(CONFIG.storageKeys.cart, state.cart); }
async function loadCurrentUser() {
    try {
        const resultado = await authRequest("me");

        state.currentUser = resultado.usuario || null;

    } catch (error) {
        state.currentUser = null;
        console.error("Error al recuperar la sesión:", error.message);
    }

    updateUserInterface();
}

function getSavedUsers() { const u = getStoredValue(CONFIG.storageKeys.users, []); return Array.isArray(u) ? u : []; }
function saveUsers(u) { return setStoredValue(CONFIG.storageKeys.users, u); }
function getSavedOrders() { const o = getStoredValue(CONFIG.storageKeys.orders, []); return Array.isArray(o) ? o : []; }
function saveOrders(o) { return setStoredValue(CONFIG.storageKeys.orders, o); }


/* =====================================================
   NOTIFICACIONES
===================================================== */

function showNotification(message, type = "info", duration = 3200) {
    let container = $("#toast-container");
    if (!container) {
        container = document.createElement("div");
        container.id = "toast-container";
        container.className = "toast-container";
        container.setAttribute("aria-live", "polite");
        document.body.appendChild(container);
    }
    const el = document.createElement("div");
    el.className = `notification notification-${type}`;
    const msg = document.createElement("span");
    msg.textContent = String(message);
    const close = document.createElement("button");
    close.type = "button";
    close.className = "notification-close";
    close.setAttribute("aria-label", "Cerrar notificación");
    close.textContent = "×";
    close.addEventListener("click", () => el.remove());
    el.append(msg, close);
    container.appendChild(el);
    setTimeout(() => el.remove(), duration);
}


/* =====================================================
   FILTROS
===================================================== */

function renderCategoryFilter() {
    const select = $("#category-filter");

    if (!select) return;

    // Conservar la categoría seleccionada.
    const selectedCategory = state.currentCategory;

    // Limpiar las opciones anteriores.
    select.innerHTML = `
        <option value="todos">Todas las categorías</option>
    `;

    // Agregar las categorías activas recibidas desde PHP.
    state.categories.forEach(category => {
        const option = document.createElement("option");

        option.value = category.slug;
        option.textContent = category.nombre;

        select.appendChild(option);
    });

    // Restaurar la selección si todavía existe.
    const categoryExists = [...select.options].some(
        option => option.value === selectedCategory
    );

    select.value = categoryExists ? selectedCategory : "todos";

    if (!categoryExists) {
        state.currentCategory = "todos";
    }
}

function getFilteredProducts() {
    let result = [...state.products];

    if (state.currentCategory !== "todos") {
        const cat = HTML_CATEGORY_MAP[state.currentCategory] || state.currentCategory;
        if (cat === "otros") {
            result = result.filter(p => ["adiestramiento","bienestar","eventos","otras-mascotas"].includes(p.category));
        } else if (cat === "otras-mascotas") {
            result = result.filter(p => ["aves","roedores","peces","otras-mascotas"].includes(p.category));
        } else {
            result = result.filter(p => p.category === cat);
        }
    }

    if (state.currentPet !== "todos") {
        result = result.filter(p => p.pet === state.currentPet || p.pet === "ambos");
    }

    if (state.searchTerm) {
        const term = normalizeText(state.searchTerm);
        result = result.filter(p => normalizeText([p.name, p.description, p.details, p.category, p.pet].join(" ")).includes(term));
    }

    switch (state.sortBy) {
        case "price-asc": result.sort((a, b) => a.price - b.price); break;
        case "price-desc": result.sort((a, b) => b.price - a.price); break;
        case "name-asc": result.sort((a, b) => a.name.localeCompare(b.name, "es")); break;
        case "name-desc": result.sort((a, b) => b.name.localeCompare(a.name, "es")); break;
    }
    return result;
}

function resetProductFilters() {
    state.currentCategory = "todos";
    state.currentPet = "todos";
    state.searchTerm = "";
    state.sortBy = "default";
    state.isCatalogExpanded = false;
    const s = $("#product-search"); if (s) s.value = "";
    const c = $("#category-filter"); if (c) c.value = "todos";
    const p = $("#pet-filter"); if (p) p.value = "todos";
    const so = $("#sort-filter"); if (so) so.value = "default";
    renderProducts();
}

function setCategory(category) {
    state.currentCategory = category;
    state.isCatalogExpanded = false;
    $$(".category-card, [data-category]").forEach(btn => {
        const bc = btn.dataset.category;
        btn.classList.toggle("active", bc === category);
    });
    const sel = $("#category-filter");
    if (sel) sel.value = category;
    renderProducts();
}

/* =====================================================
   RENDER DE PRODUCTOS
===================================================== */

function getProductImageMarkup(p) {
    if (p.image) {
        return `<img src="${escapeHTML(obtenerRutaImagenProducto(p.image))}" alt="${escapeHTML(p.name)}" loading="lazy" class="product-image" onerror="this.hidden=true; this.nextElementSibling.hidden=false"><span class="product-emoji-fallback" hidden>${escapeHTML(p.emoji || "🐾")}</span>`;
    }

    return `<span class="product-emoji" aria-hidden="true">${escapeHTML(p.emoji || "🐾")}</span>`;
}

function createProductCard(product) {
    const card = document.createElement("article");
    card.className = "product-card";
    card.dataset.productId = String(product.id);

    card.innerHTML = `
        <div class="product-card-inner">
            <div class="product-face product-front">
                <div class="product-image-area">
                    ${product.badge ? `<span class="product-badge">${escapeHTML(product.badge)}</span>` : ""}
                    ${getProductImageMarkup(product)}
                    <span class="flip-hint">↻ Ver más</span>
                </div>
                <div class="product-info">
                    <span class="product-category">${escapeHTML(getCategoryLabel(product.category))}</span>
                    <h3>${escapeHTML(product.name)}</h3>
                    <p class="product-description">${escapeHTML(product.description || "")}</p>
                    <div class="product-card-footer">
                        <span class="product-price">${formatCurrency(product.price)}</span>
                        <button type="button" class="btn-add-cart" data-action="add-cart" data-product-id="${escapeHTML(product.id)}" aria-label="Agregar ${escapeHTML(product.name)} al carrito">🛒 Agregar</button>
                    </div>
                </div>
            </div>
            <div class="product-face product-back">
                <h3>${escapeHTML(product.name)}</h3>
                <p>${escapeHTML(product.details || "")}</p>
                <span class="product-price">${formatCurrency(product.price)}</span>
                <button type="button" class="btn-add-cart" data-action="add-cart" data-product-id="${escapeHTML(product.id)}">🛒 Agregar al carrito</button>
                <button type="button" class="flip-back-button" data-action="flip-back">← Volver</button>
            </div>
        </div>
    `;
    return card;
}

function renderProducts() {
    const container = $("#product-grid");
    if (!container) return;

    const filtered = getFilteredProducts();
    container.replaceChildren();

    const emptyEl = $("#empty-products");
    const expandBar = $("#catalog-expand-bar");
    const toggleBtn = $("#toggle-catalog");

    if (filtered.length === 0) {
        if (emptyEl) emptyEl.classList.remove("hidden");
        if (expandBar) expandBar.classList.add("hidden");
        updateProductsCount(0);
        return;
    }

    if (emptyEl) emptyEl.classList.add("hidden");

    // Decidir cuántos mostrar
    const showAll = state.isCatalogExpanded;
    const limit = showAll ? filtered.length : Math.min(state.collapsedLimit, filtered.length);
    const visible = filtered.slice(0, limit);

    const fragment = document.createDocumentFragment();
    visible.forEach(p => fragment.appendChild(createProductCard(p)));
    container.appendChild(fragment);

    // Aplicar clase collapsed
    container.classList.toggle("is-collapsed", !showAll && filtered.length > state.collapsedLimit);

    // Botón ver más / ver menos
    if (expandBar && toggleBtn) {
        if (filtered.length > state.collapsedLimit) {
            expandBar.classList.remove("hidden");
            toggleBtn.textContent = showAll
                ? "Ver menos productos"
                : `Ver más productos (${filtered.length - state.collapsedLimit} más)`;
        } else {
            expandBar.classList.add("hidden");
        }
    }

    updateProductsCount(filtered.length, visible.length);
}

function updateProductsCount(total, visible = total) {
    $$("[data-products-count], #products-count, .products-count").forEach(el => {
        if (visible < total) {
            el.textContent = `Mostrando ${visible} de ${total} productos`;
        } else {
            el.textContent = `${total} producto${total === 1 ? "" : "s"}`;
        }
    });
}


/* =====================================================
   CARRITO
===================================================== */

function getProductById(id) { return state.products.find(p => String(p.id) === String(id)) || null; }

function getCartProductEntries() {
    return state.cart.map(item => {
        const p = getProductById(item.productId);
        if (!p) return null;
        return { product: p, quantity: item.quantity, subtotal: p.price * item.quantity };
    }).filter(Boolean);
}
function getCartQuantity() { return state.cart.reduce((t, i) => t + i.quantity, 0); }
function getCartSubtotal() { return getCartProductEntries().reduce((t, e) => t + e.subtotal, 0); }

function addToCart(productId, quantity = 1) {
    const p = getProductById(productId);
    if (!p) { showNotification("Producto no encontrado.", "error"); return; }
    const amount = Math.max(1, Math.floor(getNumber(quantity)));
    const existing = state.cart.find(i => String(i.productId) === String(p.id));
    if (existing) existing.quantity += amount;
    else state.cart.push({ productId: p.id, quantity: amount });
    saveCart();
    renderCart();
    showNotification(`${p.name} agregado al carrito.`, "success");
}

function removeFromCart(productId) {
    state.cart = state.cart.filter(i => String(i.productId) !== String(productId));
    saveCart(); renderCart();
    showNotification("Producto retirado del carrito.", "info");
}

function updateCartQuantity(productId, quantity) {
    const item = state.cart.find(i => String(i.productId) === String(productId));
    if (!item) return;
    const amount = Math.floor(getNumber(quantity));
    if (amount <= 0) { removeFromCart(productId); return; }
    item.quantity = Math.min(amount, 99);
    saveCart(); renderCart();
}

function clearCart() {
    state.cart = [];
    saveCart(); renderCart();
}

function renderCart() {
    renderCartItems();
    updateCartCounters();
    updateCartTotals();
}

function renderCartItems() {
    const container = $("#cart-items");
    if (!container) return;

    const entries = getCartProductEntries();
    container.replaceChildren();

    const emptyEl = $("#empty-cart");
    const summary = $("#cart-summary");

    if (entries.length === 0) {
        if (emptyEl) emptyEl.classList.remove("hidden");
        if (summary) summary.classList.add("hidden");
        return;
    }

    if (emptyEl) emptyEl.classList.add("hidden");
    if (summary) summary.classList.remove("hidden");

    const fragment = document.createDocumentFragment();

    entries.forEach(({ product, quantity, subtotal }) => {
        const el = document.createElement("article");
        el.className = "cart-item";
        el.dataset.productId = String(product.id);

        el.innerHTML = `
            <div class="cart-item-image">
                ${product.image
                    ? `<img src="${escapeHTML(obtenerRutaImagenProducto(product.image))}" alt="${escapeHTML(product.name)}" style="width:100%;height:100%;object-fit:cover;">`
                    : `<span style="font-size:2.4rem;">${escapeHTML(product.emoji || "🐾")}</span>`
                }
            </div>
            <div class="cart-item-info">
                <h3>${escapeHTML(product.name)}</h3>
                <p>${formatCurrency(product.price)} c/u</p>
                <div class="cart-item-bottom">
                    <div class="quantity-control">
                        <button type="button" data-action="decrease-quantity" data-product-id="${escapeHTML(product.id)}" aria-label="Disminuir">−</button>
                        <span>${quantity}</span>
                        <button type="button" data-action="increase-quantity" data-product-id="${escapeHTML(product.id)}" aria-label="Aumentar">+</button>
                    </div>
                    <strong>${formatCurrency(subtotal)}</strong>
                    <button type="button" class="remove-item" data-action="remove-cart" data-product-id="${escapeHTML(product.id)}">Eliminar</button>
                </div>
            </div>
        `;

        fragment.appendChild(el);
    });

    container.appendChild(fragment);
}

function updateCartCounters() {
    const q = getCartQuantity();
    $$("#cart-count, .cart-count").forEach(el => {
        el.textContent = String(q);
    });
}

function updateCartTotals() {
    const subtotal = getCartSubtotal();
    const shippingEl = $("#cart-shipping");
    const totalEl = $("#cart-total");
    const subEl = $("#cart-subtotal");
    const SHIPPING = 0;
    if (subEl) subEl.textContent = formatCurrency(subtotal);
    if (shippingEl) shippingEl.textContent = formatCurrency(SHIPPING);
    if (totalEl) totalEl.textContent = formatCurrency(subtotal + SHIPPING);
}


/* =====================================================
   DIÁLOGOS
===================================================== */

function openDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    document.body.style.overflow = "hidden";
}

function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
    document.body.style.overflow = "";
}

function closeAllDialogs() {
    $$("dialog[open]").forEach(d => closeDialog(d));
}


/* =====================================================
   DETALLE DE PRODUCTO
===================================================== */

function openProductDetails(productId) {
    const p = getProductById(productId);
    if (!p) { showNotification("Producto no encontrado.", "error"); return; }
    const dlg = $("#product-modal");
    const title = $("#product-modal-title");
    const content = $("#product-modal-content");
    if (title) title.textContent = p.name;
    if (content) {
        content.innerHTML = `
            <div class="product-detail-image">${getProductImageMarkup(p)}</div>
            <p class="product-detail-category">${escapeHTML(getCategoryLabel(p.category))}</p>
            <p class="product-detail-description">${escapeHTML(p.description || "")}</p>
            <p class="product-detail-extra">${escapeHTML(p.details || "")}</p>
            <p class="product-detail-price">${formatCurrency(p.price)}</p>
            <button type="button" class="btn-add-cart" data-action="add-cart" data-product-id="${escapeHTML(p.id)}">🛒 Agregar al carrito</button>
        `;
    }
    openDialog(dlg);
}


/* =====================================================
   AUTENTICACIÓN
===================================================== */

function isLoggedIn() { return Boolean(state.currentUser); }


function updateUserInterface() {
    const logged = isLoggedIn();
    const btn = $("#account-button");
    const icon = $("#account-icon");

    if (btn) {
        btn.title = logged
            ? (state.currentUser.name || "Mi cuenta")
            : "Mi cuenta";
    }

    if (icon) {
        if (logged && state.currentUser.photo) {
            icon.innerHTML = `
                <img
                    src="${escapeHTML(state.currentUser.photo)}"
                    alt="Foto de perfil"
                    class="account-profile-photo"
                >
            `;
        } else {
            icon.textContent = "👤";
        }
    }
}


function openAuthDialog(mode = "login") {
    const dlg = $("#auth-dialog");
    if (!dlg) return;
    switchAuthMode(mode);
    openDialog(dlg);
}

function switchAuthMode(mode) {
    const isRegister = mode === "register";
    $$(".auth-tab").forEach(t => {
        const m = t.dataset.authMode;
        const active = m === mode;
        t.classList.toggle("active", active);
        t.setAttribute("aria-pressed", String(active));
    });
    const title = $("#auth-title");
    if (title) title.textContent = isRegister ? "Crear cuenta" : "Bienvenido";
    $("#register-name-field")?.classList.toggle("hidden", !isRegister);
    $("#register-phone-field")?.classList.toggle("hidden", !isRegister);
    $("#register-address-field")?.classList.toggle("hidden", !isRegister);
    $("#register-neighborhood-field")?.classList.toggle("hidden", !isRegister);
    $("#register-photo-field")?.classList.toggle("hidden", !isRegister);
    const submit = $("#auth-submit");
    if (submit) submit.textContent = isRegister ? "Crear cuenta" : "Iniciar sesión";
    const pwd = $("#auth-password");
    if (pwd) pwd.autocomplete = isRegister ? "new-password" : "current-password";
}

// Enviar solicitudes de autenticación al servidor PHP
async function authRequest(accion, datos = {}) {
    const response = await fetch("api/auth.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
        },
        credentials: "same-origin",
        body: JSON.stringify({
            accion: accion,
            ...datos
        })
    });

    const resultado = await response.json();

    if (!response.ok || !resultado.ok) {
        throw new Error(
            resultado.mensaje || "No se pudo completar la solicitud."
        );
    }

    return resultado;
}

async function loginUser(email, password) {
    const correo = String(email || "").trim();

    if (!correo || !password) {
        showNotification(
            "Ingresa correo y contraseña.",
            "warning"
        );
        return false;
    }

    try {
        const resultado = await authRequest("login", {
            correo: correo,
            contrasena: password
        });

        // Guardar en memoria los datos del usuario autenticado
        state.currentUser = resultado.usuario;

        updateUserInterface();
        renderRecommendations();
        closeAllDialogs();

        showNotification(
            `Bienvenido, ${state.currentUser.name || "usuario"}.`,
            "success"
        );

        return true;

    } catch (error) {
        showNotification(error.message, "error");
        return false;
    }
}

async function registerUser(data) {
    const name = String(data.name || "").trim();
    const email = String(data.email || "").trim();
    const password = String(data.password || "");

    if (!name || !email || !password) {
        showNotification("Completa los campos obligatorios.", "warning");
        return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showNotification("Correo inválido.", "warning");
        return false;
    }

    if (password.length < 6) {
        showNotification("La contraseña debe tener al menos 6 caracteres.", "warning");
        return false;
    }

    try {
        await authRequest("registro", {
            nombre: name,
            correo: email,
            contrasena: password,
            telefono: data.phone || "",
            direccion: data.address || "",
            barrio: data.neighborhood || ""
        });

        showNotification("Cuenta creada. Ahora inicia sesión.", "success");
        return true;

    } catch (error) {
        showNotification(error.message, "error");
        return false;
    }
}

async function logout() {
    try {
        await authRequest("logout");

        state.currentUser = null;
        updateUserInterface();
        renderRecommendations();
        closeAllDialogs();

        showNotification("Sesión cerrada.", "success");

    } catch (error) {
        showNotification(error.message, "error");
    }
}

/* =====================================================
   PERFIL
===================================================== */

function openProfileDialog() {
    if (!isLoggedIn()) {
        openAuthDialog("login");
        return;
    }

    const dlg = $("#profile-dialog");
    if (!dlg) return;

    const u = state.currentUser;

    // Mostrar la fotografía del usuario
    const avatar = $("#profile-avatar");

    if (avatar) {
        avatar.src = u.photo || "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";
    }

    $("#profile-display-name").textContent = u.name || "Mi cuenta";
    $("#profile-display-email").textContent = u.email || "";

    $("#profile-name").value = u.name || "";
    $("#profile-email").value = u.email || "";
    $("#profile-phone").value = u.phone || "";
    $("#profile-address").value = u.address || "";
    $("#profile-neighborhood").value = u.neighborhood || "";

    openDialog(dlg);
    switchProfileTab("details");
    renderRecommendations();
}

function switchProfileTab(tab) {
    $$(".profile-tab").forEach(t => {
        const active = t.dataset.profileTab === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
    });
    ["details","pets","orders"].forEach(name => {
        const panel = $(`#profile-panel-${name}`);
        if (panel) panel.classList.toggle("hidden", name !== tab);
    });
    if (tab === "pets") renderPets();
    if (tab === "orders") renderOrderHistory();
}

function getPets() {
    if (!isLoggedIn()) return [];
    const all = getStoredValue(CONFIG.storageKeys.pets, []);
    return Array.isArray(all) ? all.filter(p => p.userId === state.currentUser.id) : [];
}

function renderPets() {
    const list = $("#pet-list");
    if (!list) return;
    const pets = getPets();
    if (pets.length === 0) {
        list.innerHTML = `<p class="muted-text">Aún no has registrado mascotas.</p>`;
        return;
    }
    list.innerHTML = pets.map(p => `
        <div class="pet-card">
            <h4>${escapeHTML(p.name)}</h4>
            <p><strong>Tipo:</strong> ${escapeHTML(p.type)}</p>
            <p><strong>Edad:</strong> ${escapeHTML(p.age || "—")}</p>
            <p><strong>Etapa:</strong> ${escapeHTML(p.stage || "—")}</p>
            ${p.food ? `<p><strong>Alimentación:</strong> ${escapeHTML(p.food)}</p>` : ""}
            ${p.preferences ? `<p><strong>Preferencias:</strong> ${escapeHTML(p.preferences)}</p>` : ""}
            <button type="button" class="btn btn-outline btn-small" data-action="delete-pet" data-pet-id="${escapeHTML(p.id)}">Eliminar</button>
        </div>
    `).join("");
}


async function renderOrderHistory() {
    const box = $("#order-history");
    if (!box) return;

    if (!isLoggedIn()) {
        box.innerHTML = `<p class="muted-text">Inicia sesión para ver tus pedidos.</p>`;
        return;
    }

    // Mostrar un mensaje mientras PHP consulta la base de datos.
    box.innerHTML = `<p class="muted-text">Cargando tus pedidos...</p>`;

    try {
        const response = await fetch("api/mis_pedidos.php", {
            method: "GET",
            headers: {
                "Accept": "application/json"
            },
            credentials: "same-origin",
            cache: "no-store"
        });

        const resultado = await response.json();

        if (!response.ok || !resultado.ok) {
            throw new Error(resultado.mensaje || "No se pudieron cargar tus pedidos.");
        }

        const orders = resultado.pedidos || [];

        if (orders.length === 0) {
            box.innerHTML = `<p class="muted-text">Aún no tienes pedidos registrados.</p>`;
            return;
        }

        box.innerHTML = orders.map(o => `
            <div class="order-history-card">
                <h4>Pedido #${escapeHTML(o.id)}</h4>
                <p><strong>Fecha:</strong> ${new Date(o.createdAt).toLocaleString("es-CO")}</p>
                <p><strong>Total:</strong> ${formatCurrency(o.total)}</p>
                <p><strong>Estado:</strong> ${escapeHTML(o.status)}</p>
                <p><strong>Productos:</strong></p>
                <ul>
                    ${o.items.map(item => `
                        <li>
                            ${escapeHTML(item.name)} -
                            ${item.quantity} unidad(es)
                        </li>
                    `).join("")}
                </ul>
            </div>
        `).join("");

    } catch (error) {
        console.error("Error al cargar el historial:", error);
        box.innerHTML = `<p class="muted-text">No fue posible cargar tus pedidos. Inténtalo nuevamente.</p>`;
    }
}


/* =====================================================
   RECOMENDACIONES PERSONALIZADAS
===================================================== */

const PET_TYPE_TO_CATEGORY = {
    perro: "perros",
    gato: "gatos",
    ave: "aves",
    roedor: "roedores",
    pez: "peces",
    otro: "otras-mascotas"
};

const PET_TYPE_EMOJI = {
    perro: "🐶",
    gato: "🐱",
    ave: "🐦",
    roedor: "🐹",
    pez: "🐟",
    otro: "🐾"
};

const PET_TYPE_LABEL = {
    perro: "Perro",
    gato: "Gato",
    ave: "Ave",
    roedor: "Roedor",
    pez: "Pez",
    otro: "Mascota"
};

const RECOMMENDED_CATEGORIES = ["jugueteria", "comida", "premios", "especial"];

function renderRecommendations() {
    const section = $("#recommendations-section");
    const container = $("#recommendations-container");
    if (!section || !container) return;

    if (!isLoggedIn()) {
        section.classList.add("hidden");
        container.innerHTML = "";
        return;
    }

    const pets = getPets();
    if (pets.length === 0) {
        section.classList.add("hidden");
        container.innerHTML = "";
        return;
    }

    const rows = pets.map(pet => {
        const petType = pet.type;
        const categoryKey = PET_TYPE_TO_CATEGORY[petType] || "otras-mascotas";
        const emoji = PET_TYPE_EMOJI[petType] || "🐾";
        const typeLabel = PET_TYPE_LABEL[petType] || "Mascota";

        let candidates = state.products.filter(p => {
            const matchesCategory = RECOMMENDED_CATEGORIES.includes(p.category);
            const matchesPet =
                p.pet === categoryKey ||
                p.pet === petType ||
                p.pet === "ambos" ||
                p.category === categoryKey;
            return matchesCategory && matchesPet;
        });

        if (candidates.length < 4) {
            candidates = state.products.filter(p =>
                p.pet === categoryKey || p.pet === petType || p.pet === "ambos"
            );
        }

        candidates = candidates.slice(0, 8);

        if (candidates.length === 0) return "";

        const cardsHTML = candidates.map(p => `
            <div class="mini-product-card" data-action="details" data-product-id="${escapeHTML(p.id)}" role="button" tabindex="0">
                <div class="mini-product-emoji">${escapeHTML(p.emoji || "🐾")}</div>
                <span class="mini-product-category">${escapeHTML(getCategoryLabel(p.category))}</span>
                <p class="mini-product-name">${escapeHTML(p.name)}</p>
                <div class="mini-product-footer">
                    <span class="mini-product-price">${formatCurrency(p.price)}</span>
                    <button type="button" class="mini-product-add" data-action="add-cart" data-product-id="${escapeHTML(p.id)}" aria-label="Agregar ${escapeHTML(p.name)}">+</button>
                </div>
            </div>
        `).join("");

        return `
            <div class="pet-recommendation-row">
                <div class="pet-recommendation-title">
                    <span class="pet-emoji">${emoji}</span>
                    <span>Para ${escapeHTML(pet.name)}</span>
                    <span class="pet-type">${escapeHTML(typeLabel)}</span>
                </div>
                <div class="pet-recommendation-scroll">
                    ${cardsHTML}
                </div>
            </div>
        `;
    }).filter(Boolean);

    if (rows.length === 0) {
        section.classList.add("hidden");
        container.innerHTML = "";
        return;
    }

    container.innerHTML = rows.join("");
    section.classList.remove("hidden");
}


/* =====================================================
   CHECKOUT
===================================================== */

function openCheckoutDialog() {
    if (state.cart.length === 0) {
        showNotification("Tu carrito está vacío.", "warning");
        return;
    }

    if (!isLoggedIn()) {
        showNotification("Inicia sesión para continuar.", "warning");
        openAuthDialog("login");
        return;
    }

   closeAllDialogs();

    const dlg = $("#checkout-dialog");

    if (!dlg) {
        console.error("No se encontró el diálogo de compra: #checkout-dialog");
        return;
    }

    const u = state.currentUser;

    $("#checkout-name").value = u.name || "";
    $("#checkout-email").value = u.email || "";
    $("#checkout-phone").value = u.phone || "";
    $("#checkout-address").value = u.address || "";
    $("#checkout-neighborhood").value = u.neighborhood || "";

    renderCheckoutSummary();
    openDialog(dlg);
}

function renderCheckoutSummary() {
    const container = $("#checkout-summary");
    if (!container) return;
    const entries = getCartProductEntries();
    container.innerHTML = entries.map(e => `
        <div class="checkout-summary-item">
            <span>${escapeHTML(e.product.name)} × ${e.quantity}</span>
            <strong>${formatCurrency(e.subtotal)}</strong>
        </div>
    `).join("");
    $("#checkout-subtotal").textContent = formatCurrency(getCartSubtotal());
    $("#checkout-shipping").textContent = formatCurrency(0);
    $("#checkout-total").textContent = formatCurrency(getCartSubtotal());
}


async function handleCheckoutSubmit(event) {

    event.preventDefault();

    // 1. Comprobar que el usuario haya iniciado sesión.
    if (!isLoggedIn()) {
        showNotification("Inicia sesión.", "warning");
        return;
    }

    // 2. Obtener los productos del carrito.
    const entries = getCartProductEntries();

    if (entries.length === 0) {
        showNotification("Carrito vacío.", "warning");
        return;
    }

    // 3. Obtener los datos del formulario.
    const form = event.target;
    const fd = new FormData(form);

    // 4. Preparar los datos que recibirá PHP.
    const datosPedido = {
        nombre: fd.get("name") || state.currentUser.name,
        correo: fd.get("email") || state.currentUser.email,
        telefono: fd.get("phone") || state.currentUser.phone || "",
        tipo_entrega: fd.get("deliveryType") || "domicilio",
        direccion: fd.get("address") || "",
        barrio: fd.get("neighborhood") || "",
        distancia_km: fd.get("distance") || "",
        metodo_pago: fd.get("payment") || "contraentrega",
        notas: fd.get("notes") || "",

        items: entries.map(e => ({
            producto_id: e.product.id,
            cantidad: e.quantity
        }))
    };

    // 5. Enviar el pedido al servidor PHP.
    try {
        const response = await fetch("api/pedidos.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            credentials: "same-origin",
            body: JSON.stringify(datosPedido)
        });

        const resultado = await response.json();

        // 6. Comprobar si PHP guardó correctamente la compra.
        if (!response.ok || !resultado.ok) {
            throw new Error(
                resultado.mensaje || "No se pudo registrar el pedido."
            );
        }

        // 7. Obtener el pedido confirmado por PHP.
        const order = resultado.pedido;

        // 8. Mostrar el recibo y limpiar el carrito.
        renderReceipt(order);
        closeDialog($("#checkout-dialog"));
        clearCart();
        openDialog($("#receipt-dialog"));

        showNotification(
            `Pedido #${order.id} registrado correctamente.`,
            "success"
        );

    } catch (error) {
        console.error("Error al registrar el pedido:", error);
        showNotification(error.message, "error");
    }
}

function renderReceipt(order) {
    const c = $("#receipt-content");
    if (!c) return;
    const rows = order.items.map(i => `
        <tr><td>${escapeHTML(i.name)}</td><td>${i.quantity}</td><td>${formatCurrency(i.unitPrice)}</td><td>${formatCurrency(i.subtotal)}</td></tr>
    `).join("");
    c.innerHTML = `
        <div class="receipt-brand">
            <h2>🐾 Mascotitas Pet Shop</h2>
            <p>${escapeHTML(CONFIG.storeAddress)}</p>
            <p>${CONFIG.phones.join(" · ")}</p>
        </div>
        <div class="receipt-meta">
            <p><strong>Pedido:</strong> ${escapeHTML(order.id)}</p>
            <p><strong>Fecha:</strong> ${new Date(order.createdAt).toLocaleString("es-CO")}</p>
            <p><strong>Cliente:</strong> ${escapeHTML(order.customerName)}</p>
            <p><strong>Correo:</strong> ${escapeHTML(order.customerEmail)}</p>
            <p><strong>Teléfono:</strong> ${escapeHTML(order.phone || "—")}</p>
            <p><strong>Entrega:</strong> ${order.deliveryType === "domicilio" ? "Domicilio" : "Recoger en tienda"}</p>
            ${order.address ? `<p><strong>Dirección:</strong> ${escapeHTML(order.address)}</p>` : ""}
            <p><strong>Pago:</strong> ${escapeHTML(order.payment)}</p>
            ${order.notes ? `<p><strong>Notas:</strong> ${escapeHTML(order.notes)}</p>` : ""}
        </div>
        <table class="receipt-table">
            <thead><tr><th>Producto</th><th>Cant.</th><th>Precio</th><th>Subtotal</th></tr></thead>
            <tbody>${rows}</tbody>
        </table>
        <div class="receipt-total">Total: ${formatCurrency(order.total)}</div>
        <div class="receipt-message">
            <p>Gracias por tu compra. Este recibo es una demostración local: no se procesó ningún pago ni se envió el pedido a la tienda.</p>
        </div>
    `;
}


/* =====================================================
   CALENDARIO DE EVENTOS
===================================================== */

const COLOMBIAN_HOLIDAYS = {
    "01-01": "Año Nuevo",
    "01-06": "Reyes Magos (traslado)",
    "03-24": "Día de San José (traslado)",
    "04-17": "Jueves Santo (aprox.)",
    "04-18": "Viernes Santo (aprox.)",
    "05-01": "Día del Trabajo",
    "06-02": "Ascensión (traslado)",
    "06-23": "Corpus Christi (traslado)",
    "06-30": "Sagrado Corazón (traslado)",
    "07-01": "San Pedro y San Pablo (traslado)",
    "07-20": "Independencia",
    "08-07": "Batalla de Boyacá",
    "08-18": "Asunción (traslado)",
    "10-13": "Día de la Raza (traslado)",
    "11-03": "Todos los Santos (traslado)",
    "11-17": "Independencia de Cartagena (traslado)",
    "12-08": "Inmaculada Concepción",
    "12-25": "Navidad"
};

const EVENT_TEMPLATES = [
    { title: "Encuentro de dueños y mascotas", desc: "Trae a tu mascota y comparte experiencias con otros dueños." },
    { title: "Taller de socialización canina", desc: "Consejos prácticos y juegos para mejorar la convivencia." },
    { title: "Café & Huellas", desc: "Una mañana para conocer otros amantes de las mascotas." },
    { title: "Paseo grupal responsable", desc: "Caminata guiada por el barrio con recomendaciones de cuidado." },
    { title: "Adopta y conoce", desc: "Jornada informativa sobre adopción responsable." },
    { title: "Tarde de juegos para mascotas", desc: "Juegos, premios y diversión para perros y gatos." },
    { title: "Charla de nutrición", desc: "Aprende sobre alimentación saludable para tu mascota." },
    { title: "Fotografía con tu mascota", desc: "Sesión fotográfica y recuerdos para tu familia." },
    { title: "Feria de accesorios", desc: "Muestra de productos y accesorios para mascotas." },
    { title: "Domingo de premios", desc: "Demostración de entrenamiento y entrega de premios." }
];

function isHoliday(date) {
    const key = `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    return COLOMBIAN_HOLIDAYS[key] || null;
}

function generateEventsForMonth(year, month) {
    const events = [];
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let lastEventDate = null;
    let templateIndex = (month * 3) % EVENT_TEMPLATES.length;

    for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(year, month, d);
        const dow = date.getDay();

        if (dow !== 0 && dow !== 6) continue;
        if (isHoliday(date)) continue;

        if (lastEventDate) {
            const diffDays = Math.floor((date - lastEventDate) / (1000 * 60 * 60 * 24));
            if (diffDays < 14) continue;
        }

        const shouldCreate = !lastEventDate || Math.floor((date - lastEventDate) / (1000 * 60 * 60 * 24)) >= 15;

        if (shouldCreate) {
            const tpl = EVENT_TEMPLATES[templateIndex % EVENT_TEMPLATES.length];
            events.push({
                date: new Date(date),
                title: tpl.title,
                desc: tpl.desc,
                time: dow === 6 ? "10:00 a.m." : "11:00 a.m."
            });
            lastEventDate = date;
            templateIndex++;
        }
    }
    return events;
}

const eventsCache = {};

function getEventsForMonth(year, month) {
    const key = `${year}-${month}`;
    if (!eventsCache[key]) {
        eventsCache[key] = generateEventsForMonth(year, month);
    }
    return eventsCache[key];
}

function renderCalendar() {
    const grid = $("#calendar-grid");
    const label = $("#calendar-month-year");
    if (!grid || !label) return;

    const date = state.currentCalendarDate;
    const year = date.getFullYear();
    const month = date.getMonth();

    const monthNames = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
    label.textContent = `${monthNames[month]} ${year}`;

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startDow = firstDay.getDay();

    const events = getEventsForMonth(year, month);
    const eventMap = {};
    events.forEach(e => {
        eventMap[e.date.getDate()] = e;
    });

    const today = new Date();
    const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

    grid.replaceChildren();

    for (let i = 0; i < startDow; i++) {
        const empty = document.createElement("div");
        empty.className = "calendar-day other-month";
        grid.appendChild(empty);
    }

    for (let d = 1; d <= daysInMonth; d++) {
        const cell = document.createElement("div");
        cell.className = "calendar-day";
        const dateObj = new Date(year, month, d);
        const holiday = isHoliday(dateObj);
        const ev = eventMap[d];

        if (isCurrentMonth && today.getDate() === d) cell.classList.add("today");
        if (holiday) cell.classList.add("is-holiday");
        if (ev) cell.classList.add("has-event");

        cell.innerHTML = `
            <span class="day-number">${d}</span>
            ${ev ? `<span class="day-event-label" title="${escapeHTML(ev.title)}">${escapeHTML(ev.title)}</span>` : ""}
        `;

        if (ev) {
            cell.title = `${ev.title} — ${ev.time}\n${ev.desc}`;
            cell.addEventListener("click", () => {
                showNotification(`📅 ${ev.title} — ${ev.time}. ${ev.desc}`, "info", 5000);
            });
        }
        if (holiday) {
            cell.title = `Festivo: ${holiday}`;
        }

        grid.appendChild(cell);
    }

    renderUpcomingEvents();
}

function renderUpcomingEvents() {
    const container = $("#upcoming-events-list");
    if (!container) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const upcoming = [];

    for (let offset = 0; offset < 3; offset++) {
        const d = new Date(today.getFullYear(), today.getMonth() + offset, 1);
        const evs = getEventsForMonth(d.getFullYear(), d.getMonth());
        evs.forEach(e => {
            if (e.date >= today) upcoming.push(e);
        });
    }

    upcoming.sort((a, b) => a.date - b.date);
    const next = upcoming.slice(0, 6);

    if (next.length === 0) {
        container.innerHTML = `<p class="muted-text">No hay eventos próximos.</p>`;
        return;
    }

    const monthNames = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
    const dayNames = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];

    container.innerHTML = next.map(e => `
        <div class="upcoming-event-card">
            <div class="event-date">${dayNames[e.date.getDay()]} ${e.date.getDate()} ${monthNames[e.date.getMonth()]}</div>
            <h4>${escapeHTML(e.title)}</h4>
            <p>${escapeHTML(e.desc)}</p>
            <span class="event-time">🕒 ${escapeHTML(e.time)}</span>
        </div>
    `).join("");
}

function calendarPrevMonth() {
    state.currentCalendarDate = new Date(
        state.currentCalendarDate.getFullYear(),
        state.currentCalendarDate.getMonth() - 1,
        1
    );
    renderCalendar();
}

function calendarNextMonth() {
    state.currentCalendarDate = new Date(
        state.currentCalendarDate.getFullYear(),
        state.currentCalendarDate.getMonth() + 1,
        1
    );
    renderCalendar();
}


/* =====================================================
   MENÚ MÓVIL
===================================================== */

function toggleMainMenu(force) {
    const nav = $("#main-nav");
    const btn = $("#menu-toggle");
    if (!nav) return;
    const open = typeof force === "boolean" ? force : !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    if (btn) btn.setAttribute("aria-expanded", String(open));
}


/* =====================================================
   EVENTOS GLOBALES
===================================================== */

function handleDocumentClick(event) {
    // Categorías (botones de tarjeta)
    const catBtn = event.target.closest(".category-card[data-category]");
    if (catBtn) {
        const cat = catBtn.dataset.category;
        setCategory(cat);
        document.getElementById("productos")?.scrollIntoView({ behavior: "smooth" });
        return;
    }

    // Nav con data-nav-category
    const navCat = event.target.closest("[data-nav-category]");
    if (navCat) {
        const cat = navCat.dataset.navCategory;
        setCategory(cat === "otras mascotas" ? "otras-mascotas" : cat);
        return;
    }

    // Acciones
    const actionEl = event.target.closest("[data-action]");
    if (actionEl) {
        const action = actionEl.dataset.action;
        const pid = actionEl.dataset.productId;
        switch (action) {
            case "add-cart": addToCart(pid); return;
            case "details": openProductDetails(pid); return;
            case "remove-cart": removeFromCart(pid); return;
            case "increase-quantity": {
                const it = state.cart.find(i => String(i.productId) === String(pid));
                if (it) updateCartQuantity(pid, it.quantity + 1);
                return;
            }
            case "decrease-quantity": {
                const it = state.cart.find(i => String(i.productId) === String(pid));
                if (it) updateCartQuantity(pid, it.quantity - 1);
                return;
            }
            case "flip-back": {
                const card = actionEl.closest(".product-card");
                if (card) card.classList.remove("is-flipped");
                return;
            }
            case "delete-pet": {
                const petId = actionEl.dataset.petId;
                const all = getStoredValue(CONFIG.storageKeys.pets, []);
                setStoredValue(CONFIG.storageKeys.pets, all.filter(p => p.id !== petId));
                renderPets();
                renderRecommendations();
                return;
            }
        }
    }

    // Cerrar diálogos
    const closeBtn = event.target.closest("[data-close-dialog]");
    if (closeBtn) {
        closeDialog(document.getElementById(closeBtn.dataset.closeDialog));
        return;
    }

    // Botones específicos
    if (event.target.closest("#open-cart")) { renderCart(); openDialog($("#cart-dialog")); return; }
    if (event.target.closest("#account-button")) { openProfileDialog(); return; }
    if (event.target.closest("#checkout-button")) { openCheckoutDialog(); return; }
    if (event.target.closest("#reset-filters")) { resetProductFilters(); return; }
    if (event.target.closest("#menu-toggle")) { toggleMainMenu(); return; }
    if (event.target.closest("#calendar-prev")) { calendarPrevMonth(); return; }
    if (event.target.closest("#calendar-next")) { calendarNextMonth(); return; }
    if (event.target.closest("#logout-button")) { logout(); return; }
    if (event.target.closest("#print-receipt")) { window.print(); return; }
    if (event.target.closest("#receipt-done")) { closeDialog($("#receipt-dialog")); return; }
    if (event.target.closest("#prepare-email")) {
        const email = state.currentUser?.email || "";
        if (email) {
            window.location.href = `mailto:${email}?subject=Pedido%20Mascotitas%20Pet%20Shop`;
        } else {
            showNotification("Inicia sesión para preparar el correo.", "warning");
        }
        return;
    }

    // Botón ver más / ver menos
    if (event.target.closest("#toggle-catalog")) {
        state.isCatalogExpanded = !state.isCatalogExpanded;
        renderProducts();
        if (!state.isCatalogExpanded) {
            document.getElementById("productos")?.scrollIntoView({ behavior: "smooth" });
        }
        return;
    }

    // Tabs de auth
    const authTab = event.target.closest("[data-auth-mode]");
    if (authTab) { switchAuthMode(authTab.dataset.authMode); return; }

    // Tabs de perfil
    const profTab = event.target.closest("[data-profile-tab]");
    if (profTab) { switchProfileTab(profTab.dataset.profileTab); return; }

    // Cerrar diálogo al hacer clic en backdrop
    if (event.target instanceof HTMLDialogElement && event.target.open) {
        const rect = event.target.getBoundingClientRect();
        const inDialog = event.clientX >= rect.left && event.clientX <= rect.right &&
                         event.clientY >= rect.top && event.clientY <= rect.bottom;
        if (!inDialog) closeDialog(event.target);
    }
}

function handleDocumentInput(event) {
    if (event.target.id === "product-search") {
        state.searchTerm = event.target.value || "";
        state.isCatalogExpanded = false;
        debouncedRender();
    }
}

const debouncedRender = debounce(renderProducts, 180);

function handleDocumentChange(event) {
    const t = event.target;
    if (t.id === "category-filter") { setCategory(t.value); }
    else if (t.id === "pet-filter") { state.currentPet = t.value; state.isCatalogExpanded = false; renderProducts(); }
    else if (t.id === "sort-filter") { state.sortBy = t.value; state.isCatalogExpanded = false; renderProducts(); }
}

async function handleDocumentSubmit(event) {
    console.log("MANEJADOR ORIGINAL DETECTADO:", event.target.id);
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;

if (form.id === "auth-form") {
    event.preventDefault();

    const fd = new FormData(form);
    const mode = $(".auth-tab.active")?.dataset.authMode || "login";

    if (mode === "login") {
        await loginUser(fd.get("email"), fd.get("password"));
    } else {
        const registroExitoso = await registerUser({
            name: fd.get("name"),
            email: fd.get("email"),
            password: fd.get("password"),
            phone: fd.get("phone"),
            address: fd.get("address"),
            neighborhood: fd.get("neighborhood")
        });

        if (registroExitoso) {
            switchAuthMode("login");
            form.reset();
        }
    }

    return;
}

    if (form.id === "checkout-form") {
    await handleCheckoutSubmit(event);
    return;
}

if (form.id === "profile-form") {
    event.preventDefault();

    console.log("Se ejecutó el formulario de perfil");

    const fd = new FormData(form);

    console.log("Fotografía seleccionada:", fd.get("photo"));

    try {
        const response = await fetch("api/perfil.php", {
            method: "POST",
            credentials: "same-origin",
            headers: {
                "Accept": "application/json"
            },
            body: fd
        });

        const resultado = await response.json();

        if (!response.ok || !resultado.ok) {
            throw new Error(
                resultado.mensaje || "No se pudo actualizar el perfil."
            );
        }

        // Actualizar los datos del usuario en JavaScript.
        state.currentUser = resultado.usuario;

        updateUserInterface();
        openProfileDialog();

        showNotification(
            resultado.mensaje || "Perfil actualizado correctamente.",
            "success"
        );

    } catch (error) {
        console.error("Error al actualizar el perfil:", error);
        showNotification(error.message, "error");
    }

    return;
}

    if (form.id === "pet-form") {
        event.preventDefault();
        const fd = new FormData(form);
        const pets = getStoredValue(CONFIG.storageKeys.pets, []);
        pets.push({
            id: createId("pet"), userId: state.currentUser.id,
            name: fd.get("name"), type: fd.get("type"), age: fd.get("age"),
            stage: fd.get("stage"), food: fd.get("food"), preferences: fd.get("preferences")
        });
        setStoredValue(CONFIG.storageKeys.pets, pets);
        form.reset();
        renderPets();
        renderRecommendations();
        showNotification("Mascota registrada. Revisa tus recomendaciones 💛", "success");
        return;
    }
}

function handleGlobalKeydown(event) {
    if (event.key === "Escape") {
        closeAllDialogs();
        toggleMainMenu(false);
    }
}


/* =====================================================
   INICIALIZACIÓN
===================================================== */

async function initializeApp() {
    await loadProductsFromAPI();

    loadCart();
    await loadCurrentUser();

    document.addEventListener("click", handleDocumentClick);
    document.addEventListener("input", handleDocumentInput);
    document.addEventListener("change", handleDocumentChange);
    document.addEventListener("submit", handleDocumentSubmit);
    document.addEventListener("keydown", handleGlobalKeydown);

    renderProducts();
    renderCart();
    updateUserInterface();
    renderRecommendations();
    renderCalendar();

    const yearEl = $("#current-year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    console.info(`${CONFIG.storeName} inicializado. ${state.products.length} productos cargados.`);
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeApp, { once: true });
} else {
    initializeApp();
}
// Cargar los productos desde la API de PHP
async function loadProductsFromAPI() {
    try {
        const response = await fetch("api/productos.php", {
            method: "GET",
            headers: {
                "Accept": "application/json"
            },
            cache: "no-store"
        });

        // Comprobar si la solicitud HTTP funcionó
        if (!response.ok) {
            throw new Error("Error HTTP: " + response.status);
        }

        // Convertir la respuesta JSON en un objeto JavaScript
        const data = await response.json();

        // Comprobar que la API devolvió la lista esperada
        if (data.ok && Array.isArray(data.productos)) {
            state.products = data.productos;
            state.categories = data.categorias || [];

            renderCategoryFilter();

            console.log("Productos cargados desde PHP:", state.products);
            console.log("Categorías cargadas desde PHP:", state.categories);
        } else {
            throw new Error("La respuesta no contiene una lista válida de productos");
        }

    } catch (error) {
        console.error("No se pudieron cargar los productos desde PHP:", error);
        // Si falla PHP, se conserva el catálogo que ya tenía state.products.
    }
}