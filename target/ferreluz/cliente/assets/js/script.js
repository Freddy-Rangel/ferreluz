class ProductManager {
    constructor() {
        this.baseUrl = window.BASE_URL || 'http://localhost:8084/ferreluz-backend';
        this.productos = [];
        this.productosFiltrados = [];
        this.cliente = false; 
        this.init();
    }

    async init() {
        const userData = await this.verificarSesionServidor();

        if (userData && userData.isAuthenticated && userData.rol === 'cliente') {
            console.log('Cliente autenticado, habilitando carrito...');
            this.cliente = true; 
        } else {
            console.log('Vista pública: productos visibles sin sesión.');
        }

        await this.cargarTodosProductos();
        this.configurarEventos();
        this.mostrarProductosRecomendados();
        this.mostrarProductosDestacados();
        this.mostrarTodosProductos();
        await this.actualizarContadorCarrito();
    }

    /**
     * Verifica sesión directamente contra AuthServlet (/auth/session)
     */
    async verificarSesionServidor() {
        try {
            const response = await fetch(`${this.baseUrl}/auth/session`, {
                method: 'GET',
                credentials: 'include'
            });
            if (response.ok) {
                return await response.json();
            } else {
                return null;
            }
        } catch (error) {
            console.error("Error verificando sesión en servidor:", error);
            return null;
        }
    }

    async cargarTodosProductos() {
        try {
            const response = await fetch(`${this.baseUrl}/productos`, { credentials: 'include' });
            if (response.ok) {
                this.productos = await response.json();
                this.productosFiltrados = this.productos.filter(p => 
                    p.activo !== false && (p.cantidad > 0 || p.cantidad === undefined)
                );
            } else {
                this.mostrarError('No se pudieron cargar los productos. Intente más tarde.');
                this.productosFiltrados = [];
            }
        } catch (error) {
            console.error('Error de conexión cargando productos:', error);
            this.mostrarError('Error de conexión al cargar productos.');
            this.productosFiltrados = [];
        }
    }

    mostrarProductosRecomendados() {
        const grid = document.getElementById('gridProductos');
        if (!grid) return;
        
        const productosRecomendados = this.productosFiltrados
            .slice()
            .sort(() => Math.random() - 0.5)
            .slice(0, 4);
        
        this.renderizarProductosEnGrid(grid, productosRecomendados);
    }

    mostrarProductosDestacados() {
        const grid = document.getElementById('gridDestacados');
        if (!grid) return;
        
        const productosDestacados = this.productosFiltrados
            .slice()
            .sort((a, b) => (b.cantidad || 0) - (a.cantidad || 0))
            .slice(0, 4);
        
        this.renderizarProductosEnGrid(grid, productosDestacados);
    }

    mostrarTodosProductos() {
        const grid = document.getElementById('gridTodosProductos');
        if (!grid) return;
        
        this.renderizarProductosEnGrid(grid, this.productosFiltrados);
    }

    renderizarProductosEnGrid(gridElement, productos) {
        if (!gridElement) return;
        
        if (productos.length === 0) {
            gridElement.innerHTML = `
                <div class="sin-resultados">
                    <i class="fas fa-search"></i>
                    <h4>No hay productos disponibles</h4>
                    <p>Intenta ajustar los filtros de búsqueda</p>
                </div>
            `;
            return;
        }
        gridElement.innerHTML = productos.map(producto => this.crearProductoHTML(producto)).join('');
    }
    crearProductoHTML(producto) {
        const disponible = (producto.cantidad > 0) && (producto.activo !== false);
        const textoDisponibilidad = disponible ? `Disponible: ${producto.cantidad} unidades` : 'Agotado';
        
        const precioFormateado = new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0 
        }).format(producto.precio || 0);

        let imagenUrl = '../imagenes/default-product.jpeg'; 
        if (producto.imagenUrl) {
            const path = producto.imagenUrl;
            if (path.startsWith('http') || path.startsWith('https') || path.startsWith('/')) {
                imagenUrl = path; 
            } else {
                imagenUrl = `../imagenes/${path}`;
            }
        } 
        if (imagenUrl === '../imagenes/default-product.jpeg' && producto.categoria) {
            const imagenesCategoria = {
                'Herramientas Manuales': '../imagenes/destornillador.webp',
                'Herramientas Eléctricas': '../imagenes/atirnillador.jpeg',
                'Materiales Eléctricos': '../imagenes/lux.jpg',
                'Iluminación': '../imagenes/fachada.jpeg',
                'Ferretería General': '../imagenes/candado.jpeg'
            };
            imagenUrl = imagenesCategoria[producto.categoria] || imagenUrl;
        }

        return `
            <div class="cuadro-producto" data-producto-id="${producto.id}">
                <div class="producto-imagen">
                    <img src="${imagenUrl}" alt="${producto.nombre}"
                         onerror="this.onerror=null; this.src='../imagenes/default-product.jpeg';">
                    ${!disponible ? '<span class="producto-badge agotado">Agotado</span>' : ''}
                    ${producto.cantidad > 0 && producto.cantidad < 5 ? '<span class="producto-badge oferta">¡Últimas!</span>' : ''}
                </div>
                <div class="producto-info">
                    <h3 class="producto-titulo">${producto.nombre}</h3>
                    ${producto.marca ? `<p class="producto-marca">${producto.marca}</p>` : ''}
                    <p class="producto-codigo">Código: ${producto.codigo || ('PROD-' + producto.id)}</p>
                    <p class="producto-precio">${precioFormateado}</p>
                    <p class="producto-disponibilidad ${!disponible ? 'agotado' : 'disponible'}">
                        <i class="fas ${disponible ? 'fa-check-circle' : 'fa-times-circle'}"></i>
                        ${textoDisponibilidad}
                    </p>
                    <div class="producto-acciones">
                        <button class="btn-agregar-carrito" 
                                onclick="productManager.agregarAlCarrito(${producto.id})"
                                ${!disponible ? 'disabled' : ''}>
                            <i class="fas fa-shopping-cart"></i> Agregar
                        </button>
                        <a href="producto.html?id=${producto.id}" class="btn-ver-detalles">
                            <i class="fas fa-eye"></i> Ver
                        </a>
                    </div>
                </div>
            </div>
        `;
    }

    configurarEventos() {
        const barraBusqueda = document.getElementById('barraBusquedaInput');
        if (barraBusqueda) barraBusqueda.addEventListener('input', () => this.filtrarYBuscar());

        const filtroCategoria = document.getElementById('filtroCategoria');
        if (filtroCategoria) filtroCategoria.addEventListener('change', () => this.filtrarYBuscar());

        const btnBuscar = document.getElementById('btnBuscar');
        if (btnBuscar) btnBuscar.addEventListener('click', () => this.filtrarYBuscar());
    }

    filtrarYBuscar() {
        const barraBusqueda = document.getElementById('barraBusquedaInput');
        const filtroCategoria = document.getElementById('filtroCategoria');
        
        const termino = barraBusqueda ? barraBusqueda.value.toLowerCase() : '';
        const categoria = filtroCategoria ? filtroCategoria.value : '';

        this.productosFiltrados = this.productos.filter(producto => {
            const coincideNombre = producto.nombre.toLowerCase().includes(termino);
            const coincideCodigo = (producto.codigo || '').toLowerCase().includes(termino);
            const coincideDescripcion = (producto.descripcion || '').toLowerCase().includes(termino); 
            const coincideCategoria = !categoria || producto.categoria === categoria;
            return (coincideNombre || coincideCodigo || coincideDescripcion) && coincideCategoria && (producto.activo !== false);
        });

        this.mostrarProductosRecomendados();
        this.mostrarProductosDestacados();
        this.mostrarTodosProductos();
    }
    async agregarAlCarrito(productoId) {
        try {
            // Verificamos sesión en el servidor justo antes de agregar
            const sesion = await this.verificarSesionServidor();
            if (!sesion || !sesion.isAuthenticated || sesion.rol !== 'cliente') {
                this.mostrarMensaje('Debes iniciar sesión como cliente para agregar productos', 'warning');
                setTimeout(() => {
                    window.location.href = '../general/login.html';
                }, 1500);
                return;
            }
            this.mostrarMensaje('Usuario Autenticado', 'success');
            // Si está autenticado, procedemos con el POST al backend
            const response = await fetch(`${this.baseUrl}/carrito?productoId=${productoId}&cantidad=1`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include'
            });

            if (response.ok) {
                this.mostrarMensaje('Producto agregado al carrito', 'success');
                await this.actualizarContadorCarrito();
            } else if (response.status === 401) {
                this.mostrarMensaje('Sesión expirada. Por favor inicia sesión nuevamente.', 'warning');
                setTimeout(() => {
                    window.location.href = '../general/login.html';
                }, 1500);
            } else {
                const errorText = await response.text();
                console.error('Error del servidor:', errorText);
                this.mostrarMensaje(`Error al agregar producto: ${errorText}`, 'error');
            }
        } catch (error) {
            console.error('Error de conexión:', error);
            this.mostrarMensaje('Error de conexión al servidor', 'error');
        }
    }

    /**
     * Obtiene el contenido del carrito y actualiza el contador en la UI.
     * Se ejecuta solo si hay sesión activa (cliente).
     */
    async actualizarContadorCarrito() {
            try {
                const baseUrl = window.BASE_URL || '';
                const response = await fetch(`${baseUrl}/carrito`);
                if (response.ok) {
                    const carrito = await response.json();
                    const contadores = document.querySelectorAll('.contador-carrito');
                    contadores.forEach(contador => {
                        contador.textContent = carrito.length;
                        contador.style.display = carrito.length > 0 ? 'block' : 'none';
                    });
                }
            } catch (error) {
                console.error('Error actualizando contador:', error);
            }
        }
    /**
     * Muestra un mensaje temporal tipo "toast" en la esquina superior derecha.
     */
    mostrarMensaje(mensaje, tipo = 'info') {
        // Remover mensajes anteriores
        document.querySelectorAll('.mensaje-temporal').forEach(msg => {
            msg.remove();
        });

        // Crear un mensaje temporal
        const mensajeDiv = document.createElement('div');
        mensajeDiv.className = 'mensaje-temporal';
        const bgColor =
            tipo === 'success' ? '#28a745' :
            tipo === 'error'   ? '#dc3545' :
            tipo === 'warning' ? '#ffc107' : '#17a2b8';

        mensajeDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            z-index: 10000;
            font-weight: bold;
            background: ${bgColor};
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
            opacity: 0; 
            transition: opacity 0.3s ease, transform 0.3s ease;
            transform: translateX(100%);
        `;
        mensajeDiv.textContent = mensaje;
        
        document.body.appendChild(mensajeDiv);
        
        // Animación de entrada
        setTimeout(() => {
            mensajeDiv.style.opacity = '1';
            mensajeDiv.style.transform = 'translateX(0)';
        }, 10);

        // Animación de salida y remoción
        setTimeout(() => {
            mensajeDiv.style.opacity = '0';
            mensajeDiv.style.transform = 'translateX(100%)';
            setTimeout(() => {
                mensajeDiv.remove();
            }, 300);
        }, 3000);
    }

    /**
     * Muestra un mensaje de error en los contenedores de productos con opción de reintentar.
     */
    mostrarError(mensaje) {
        const grids = ['gridProductos', 'gridDestacados', 'gridTodosProductos'];
        grids.forEach(gridId => {
            const grid = document.getElementById(gridId);
            if (grid) {
                grid.innerHTML = `
                    <div class="error-carga" style="text-align: center; padding: 40px; border: 1px dashed #dc3545; border-radius: 8px; margin: 20px auto; max-width: 480px;">
                        <i class="fas fa-exclamation-triangle" style="font-size: 24px; color: #dc3545;"></i>
                        <h4 style="margin-top: 10px; color: #dc3545;">Error</h4>
                        <p style="margin-bottom: 20px; color: #666;">${mensaje}</p>
                        <button onclick="productManager.init()" class="btn-agregar-carrito" style="background-color: #007bff; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer;">
                            <i class="fas fa-redo"></i> Reintentar
                        </button>
                    </div>
                `;
            }
        });
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM cargado, inicializando ProductManager...');
    // Exponer global para que los onclick funcionen en los templates
    window.productManager = new ProductManager(); 
});
