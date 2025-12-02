// administrador/assets/js/admin.js
class AdminDashboard {
    constructor() {
        this.baseUrl = window.BASE_URL || 'http://localhost:8084/ferreluz-backend';
        this.init();
    }

    async init() {
        const esAdmin = await this.verificarAdmin();
        if (!esAdmin) return;

        this.actualizarInfoUsuario();
        this.cargarEstadisticas();
        this.cargarProductosStockBajo();
        this.configurarNavegacion();
    }

    async verificarAdmin() {
        try {
            const response = await fetch(`${this.baseUrl}/auth/session`, {
                method: "GET",
                credentials: "include"
            });

            if (response.ok) {
                const usuario = await response.json();
                if (usuario.rol !== "administrador") {
                    this.mostrarMensaje("No tienes permisos para acceder al panel de administración", "error");
                    setTimeout(() => {
                        window.location.href = "../cliente/index-cliente.html";
                    }, 2000);
                    return false;
                }
                return true;
            } else {
                window.location.href = "../general/login.html";
                return false;
            }
        } catch (error) {
            console.error("Error verificando sesión:", error);
            window.location.href = "../general/login.html";
            return false;
        }
    }

    actualizarInfoUsuario() {
        const adminNombre = document.getElementById("adminNombre");
        if (adminNombre) {
            adminNombre.textContent = "Administrador";
        }
    }

    mostrarMensaje(mensaje, tipo = "info") {
        const mensajeDiv = document.createElement("div");
        mensajeDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            z-index: 10000;
            font-weight: bold;
            background: ${tipo === "success" ? "#28a745" : tipo === "error" ? "#dc3545" : tipo === "warning" ? "#ffc107" : "#17a2b8"};
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        `;
        mensajeDiv.textContent = mensaje;
        document.body.appendChild(mensajeDiv);
        setTimeout(() => {
            if (mensajeDiv.parentNode) {
                document.body.removeChild(mensajeDiv);
            }
        }, 3000);
    }

    async cargarEstadisticas() {
        try {
            const response = await fetch(`${this.baseUrl}/productos`, {
                method: "GET",
                credentials: "include"
            });
            if (response.ok) {
                const productos = await response.json();
                this.actualizarEstadisticas(productos);
                this.actualizarBadges(productos);
            } else {
                this.mostrarMensaje(`Error ${response.status} al cargar estadísticas.`, "error");
            }
        } catch (error) {
            console.error("Error cargando estadísticas:", error);
            this.mostrarMensaje("Error de conexión al obtener estadísticas.", "error");
        }
    }

    actualizarEstadisticas(productos) {
        const total = productos.length;
        const activos = productos.filter(p => p.activo).length;
        const stockBajo = productos.filter(p => p.cantidad < 5 && p.activo).length;

        document.getElementById("totalProductos").textContent = total;
        document.getElementById("productosActivos").textContent = activos;
        document.getElementById("stockBajo").textContent = stockBajo;

        document.getElementById("ventasHoy").textContent = Math.floor(Math.random() * 50) + 10;
    }

    actualizarBadges(productos) {
        const total = productos.length;
        document.getElementById("badgeProductos").textContent = total;
        document.getElementById("badgeClientes").textContent = "0"; 
    }

    async cargarProductosStockBajo() {
        const container = document.getElementById("stockBajoList");
        if (!container) return;

        container.innerHTML = `<p>Cargando productos...</p>`;

        try {
            const response = await fetch(`${this.baseUrl}/productos`, {
                method: "GET",
                credentials: "include"
            });
            if (response.ok) {
                const productos = await response.json();
                const stockBajo = productos.filter(p => p.cantidad < 10 && p.activo).slice(0, 5);
                this.mostrarProductosStockBajo(stockBajo);
            } else {
                container.innerHTML = `<p>Error al cargar productos (${response.status})</p>`;
            }
        } catch (error) {
            console.error("Error cargando productos con stock bajo:", error);
            container.innerHTML = `<p>Error de conexión al cargar productos</p>`;
        }
    }

    mostrarProductosStockBajo(productos) {
        const container = document.getElementById("stockBajoList");
        if (!container) return;

        if (productos.length === 0) {
            container.innerHTML = `
                <div class="sin-stock-bajo">
                    <i class="fas fa-check-circle"></i>
                    <p>¡Excelente! No hay productos con stock bajo</p>
                </div>
            `;
            return;
        }

        container.innerHTML = productos.map(producto => `
            <div class="stock-item">
                <img src="${this.obtenerImagenUrl(producto)}" 
                     alt="${producto.nombre}"
                     onerror="this.src='../imagenes/default-product.jpeg'">
                <div class="stock-info">
                    <h4>${producto.nombre}</h4>
                    <p>Stock: ${producto.cantidad} unidades</p>
                </div>
                <span class="stock-alert">
                    <i class="fas fa-exclamation-triangle"></i> Bajo
                </span>
            </div>
        `).join("");
    }
    recargarProductos() {
        this.cargarProductos(); 
        this.mostrarMensaje('Productos actualizados', 'success'); 
    }
    obtenerImagenUrl(producto) {
        if (producto.imagenUrl) {
            if (producto.imagenUrl.startsWith("http")) {
                return producto.imagenUrl;
            } else if (producto.imagenUrl.startsWith("/")) {
                return `${this.baseUrl}${producto.imagenUrl}`;
            } else {
                return `${this.baseUrl}/imagenes/${producto.imagenUrl}`;
            }
        }
        return this.obtenerImagenPorCategoria(producto.categoria);
    }

    obtenerImagenPorCategoria(categoria) {
        const imagenes = {
            "Herramientas Manuales": "../imagenes/destornillador.webp",
            "Herramientas Eléctricas": "../imagenes/atirnillador.jpeg",
            "Materiales Eléctricos": "../imagenes/cable.jpg",
            "Iluminación": "../imagenes/lux.jpeg",
            "Ferretería General": "../imagenes/candado.jpeg"
        };
        return imagenes[categoria] || "../imagenes/default-product.jpeg";
    }

    configurarNavegacion() {
        const currentPage = window.location.pathname.split("/").pop();
        const menuItems = document.querySelectorAll(".menu-item");

        menuItems.forEach(item => {
            item.classList.remove("active");
            if (item.getAttribute("href").includes(currentPage)) {
                item.classList.add("active");
            }
        });

        this.configurarMenuResponsive();
    }

    configurarMenuResponsive() {
        const sidebar = document.querySelector(".admin-sidebar");
        const menuToggle = document.createElement("button");
        menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
        menuToggle.className = "menu-toggle";
        menuToggle.style.cssText = `
            position: fixed;
            top: 80px;
            left: 10px;
            z-index: 1001;
            background: var(--primary-color, #007bff);
            color: white;
            border: none;
            border-radius: 5px;
            padding: 10px;
            display: none;
            cursor: pointer;
        `;

        document.body.appendChild(menuToggle);

        menuToggle.addEventListener("click", (e) => {
            e.stopPropagation();
            sidebar.classList.toggle("open");
        });

        document.addEventListener("click", (e) => {
            if (sidebar && !sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                sidebar.classList.remove("open");
            }
        });

        const checkResponsive = () => {
            if (window.innerWidth <= 768) {
                menuToggle.style.display = "block";
            } else {
                menuToggle.style.display = "none";
                sidebar && sidebar.classList.remove("open");
            }
        };

        checkResponsive();
        window.addEventListener("resize", checkResponsive);
    }
}

// Inicializar dashboard cuando el DOM esté listo
document.addEventListener("DOMContentLoaded", () => {
    window.adminDashboard = new AdminDashboard();
});
