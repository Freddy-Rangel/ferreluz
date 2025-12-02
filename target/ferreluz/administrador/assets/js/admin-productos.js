class AdminProductos {
    constructor() {
        this.baseUrl = window.BASE_URL || 'http://localhost:8084/ferreluz-backend';
        this.productos = [];
        this.productosFiltrados = [];
        this.paginaActual = 1;
        this.productosPorPagina = 8;
        this.filtros = {
            busqueda: '',
            categoria: '',
            estado: '',
            stock: ''
        };
        this.init();
    }

    async init() {
        const esAdmin = await this.verificarAdmin();
        if (!esAdmin) return;

        this.cargarProductos();
        this.configurarFiltros();
        this.configurarFormulario();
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
                    this.mostrarMensaje("No tienes permisos para acceder a gestión de productos", "error");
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

    async cargarProductos() {
        this.mostrarCargando();
        try {
            const response = await fetch(`${this.baseUrl}/productos`, {
                method: "GET",
                credentials: "include"
            });
            if (response.ok) {
                this.productos = await response.json();
                this.productosFiltrados = [...this.productos];
                this.mostrarProductos();
                this.actualizarEstadisticasMini();
            } else {
                this.mostrarError(`Error ${response.status} al cargar productos`);
            }
        } catch (error) {
            console.error("Error cargando productos:", error);
            this.mostrarError("Error de conexión al obtener productos");
        }
    }
    //Dejo en funcion este metodo si pueden encontrar un lugar en donde implementarlo
//    actualizarBadges(productos){
//       const total = productos.length;
//       document.getElementById("badgeProductos").textContent = total;
//       document.getElementById("badgeClientes").textContent = "0"; 
//    }

    mostrarProductos() {
    const container = document.getElementById("listaProductos");
    if (!container) return;

    const productosPagina = this.obtenerProductosPagina();
    if (productosPagina.length === 0) {
        container.innerHTML = `
            <div class="sin-resultados">
                <i class="fas fa-box-open"></i>
                <h4>No hay productos</h4>
                <p>Intenta ajustar los filtros o añadir un nuevo producto</p>
            </div>`;
        return;
    }

    container.innerHTML = productosPagina.map(p => `
        <div class="producto-card">
            <img src="${this.obtenerImagenUrl(p)}" alt="${p.nombre}" 
                 onerror="this.src='../imagenes/default-product.jpeg'">
            <div class="producto-info">
                <h3>${p.nombre}</h3>
                <p>${p.descripcion || ''}</p>
                <p><strong>Precio:</strong> $${p.precio}</p>
                <p><strong>Stock:</strong> ${p.cantidad}</p>
                <p><strong>Categoría:</strong> ${p.categoria}</p>
            </div>
            <div class="producto-acciones">
                <button onclick="adminProductos.editarProducto(${p.id})" class="btn-edit">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button onclick="adminProductos.eliminarProducto(${p.id})" class="btn-delete">
                    <i class="fas fa-trash"></i> Deshabilutar
                </button>
            </div>
        </div>
    `).join("");

    this.mostrarPaginacion();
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

    configurarFiltros() {
        const busquedaInput = document.getElementById("busqueda");
        if (busquedaInput) {
            busquedaInput.addEventListener("input", e => {
                this.filtros.busqueda = e.target.value.toLowerCase();
                this.aplicarFiltros();
            });
        }
    }

    aplicarFiltros() {
        this.productosFiltrados = this.productos.filter(p => {
            const coincideBusqueda = !this.filtros.busqueda || p.nombre.toLowerCase().includes(this.filtros.busqueda);
            return coincideBusqueda;
        });
        this.paginaActual = 1;
        this.mostrarProductos();
    }

    obtenerProductosPagina() {
        const inicio = (this.paginaActual - 1) * this.productosPorPagina;
        const fin = inicio + this.productosPorPagina;
        return this.productosFiltrados.slice(inicio, fin);
    }

    mostrarPaginacion() {
        const paginacion = document.getElementById("paginacion");
        if (!paginacion) return;

        const totalPaginas = Math.ceil(this.productosFiltrados.length / this.productosPorPagina);
        if (totalPaginas <= 1) { paginacion.innerHTML = ''; return; }

        let html = '';
        for (let i = 1; i <= totalPaginas; i++) {
            html += i === this.paginaActual
                ? `<button class="btn-page active">${i}</button>`
                : `<button class="btn-page" onclick="adminProductos.cambiarPagina(${i})">${i}</button>`;
        }
        paginacion.innerHTML = html;
    }

    cambiarPagina(pagina) {
        this.paginaActual = pagina;
        this.mostrarProductos();
    }

    configurarFormulario() {
        const formulario = document.getElementById("formProducto");
        if (formulario) {
            formulario.addEventListener("submit", e => {
                e.preventDefault();
                this.guardarProducto();
            });
        }
    }

    async guardarProducto() {
        try {
            const productoData = this.obtenerDatosFormulario();
            const response = await fetch(`${this.baseUrl}/productos`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(productoData)
            });
            if (response.ok) {
                this.mostrarMensaje("Producto guardado exitosamente", "success");
                setTimeout(() => window.location.href = "productos.html", 1000);
            } else {
                this.mostrarMensaje("Error al guardar producto", "error");
            }
        } catch (error) {
            console.error("Error guardando producto:", error);
            this.mostrarMensaje("Error de conexión al guardar producto", "error");
        }
    }

    obtenerDatosFormulario() {
        return {
            nombre: document.getElementById("nombre")?.value?.trim(),
            descripcion: document.getElementById("descripcion")?.value?.trim(),
            precio: parseFloat(document.getElementById("precio")?.value),
            cantidad: parseInt(document.getElementById("cantidad")?.value),
            categoria: document.getElementById("categoria")?.value,
            codigoBarras: document.getElementById("codigoBarras")?.value?.trim(),
            marca: document.getElementById("marca")?.value?.trim(),
            color: document.getElementById("color")?.value?.trim(),
            material: document.getElementById("material")?.value?.trim(),
            dimensiones: document.getElementById("dimensiones")?.value?.trim(),
            pesoKg: document.getElementById("peso")?.value ? parseFloat(document.getElementById("peso").value) : null,
            garantiaMeses: parseInt(document.getElementById("garantiaMeses")?.value) || 0,
            imagenUrl: document.getElementById("imagenUrl")?.value?.trim() || "/assets/imagenes/default-product.jpg",
            activo: true
        };
    }

    mostrarCargando() {
        const container = document.getElementById("listaProductos");
        if (container) {
            container.innerHTML = `<p>Cargando productos...</p>`;
        }
    }

    mostrarError(mensaje) {
        const container = document.getElementById("listaProductos");
        if (container) {
            container.innerHTML = `<p>${mensaje}</p>`;
        }
    }

    mostrarMensaje(mensaje, tipo = "info") {
        const mensajeDiv = document.createElement("div");
        mensajeDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding:        15px 20px;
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

    async editarProducto(id) {
        try {
            const response = await fetch(`${this.baseUrl}/productos/${id}`, {
                method: "GET",
                credentials: "include"
            });
            if (response.ok) {
                const producto = await response.json();
                this.mostrarMensaje("Redirigiendo a edición...", "info");
                // Aquí podrías redirigir a una página de edición
                console.log("Producto a editar:", producto);
            } else {
                this.mostrarMensaje("Error cargando producto para editar", "error");
            }
        } catch (error) {
            console.error("Error:", error);
            this.mostrarMensaje("Error de conexión al editar producto", "error");
        }
    }

    async eliminarProducto(id) {
        if (!confirm("¿Estás seguro de eliminar este producto?")) return;
        try {
            const response = await fetch(`${this.baseUrl}/productos/${id}`, {
                method: "DELETE",
                credentials: "include"
            });
            if (response.ok) {
                this.mostrarMensaje("Producto eliminado exitosamente", "success");
                await this.cargarProductos();
            } else {
                this.mostrarMensaje("Error al eliminar producto", "error");
            }
        } catch (error) {
            console.error("Error:", error);
            this.mostrarMensaje("Error de conexión al eliminar producto", "error");
        }
    }

    actualizarEstadisticasMini() {
        const total = this.productos.length;
        const activos = this.productos.filter(p => p.activo).length;
        const stockBajo = this.productos.filter(p => p.cantidad < 5 && p.activo).length;
        const agotados = this.productos.filter(p => p.cantidad === 0 && p.activo).length;

        document.getElementById("totalProductosMini")?.replaceChildren(document.createTextNode(total));
        document.getElementById("productosActivosMini")?.replaceChildren(document.createTextNode(activos));
        document.getElementById("stockBajoMini")?.replaceChildren(document.createTextNode(stockBajo));
        document.getElementById("stockAgotadoMini")?.replaceChildren(document.createTextNode(agotados));
        document.getElementById("badgeProductos").textContent = total;
    }

    recargarProductos() {
        this.cargarProductos();
        this.mostrarMensaje("Productos actualizados", "success");
    }
}

// Inicializar gestión de productos
document.addEventListener("DOMContentLoaded", () => {
    window.adminProductos = new AdminProductos();
});
