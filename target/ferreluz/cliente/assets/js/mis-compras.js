//mis-compras.js
class ComprasManager {
    constructor() {
        this.baseUrl = window.BASE_URL || 'http://localhost:8084/ferreluz-backend';
        this.comprasLista = document.getElementById('comprasLista');
        this.comprasVacio = document.getElementById('comprasVacio');
        this.init();
    }

    async init() {
        // Verifica la disponibilidad de un supuesto AuthManager global.
        if (typeof window.authManager === 'undefined') {
            console.error("AuthManager no está disponible. Asegúrese de que esté cargado antes de CarritoManager.");
            this.mostrarMensaje("Error: Fallo de inicialización de seguridad. AuthManager ausente.", 'error');
            return;
        }

        // Se asume que 'verificarAutenticacion' devuelve el objeto de usuario si es exitoso.
        const userData = await window.authManager.verificarAutenticacion('cliente');
        
        if (userData) {
        await this.cargarCompras();
        this.cliente = true;
    }
}

    async cargarCompras() {
        try {
            const response = await fetch(`${this.baseUrl}/compras`);
            if (response.ok) {
                const compras = await response.json();
                this.mostrarCompras(compras);
            } else if (response.status === 401) {
                this.mostrarError('Debes iniciar sesión para ver tus compras');
            } else {
                this.mostrarError('Error cargando el historial de compras');
            }
        } catch (error) {
            console.error('Error cargando compras:', error);
            this.mostrarError('Error de conexión al cargar las compras');
        }
    }

    mostrarCompras(compras) {
        if (!this.comprasLista || !this.comprasVacio) return;
        
        if (compras.length === 0) {
            this.comprasLista.style.display = 'none';
            this.comprasVacio.style.display = 'block';
            return;
        }

        this.comprasLista.style.display = 'block';
        this.comprasVacio.style.display = 'none';
        
        this.comprasLista.innerHTML = compras.map(compra => 
            this.crearCompraHTML(compra)
        ).join('');
    }

    crearCompraHTML(compra) {
        const fecha = new Date(compra.fecha).toLocaleDateString('es-CO');
        const totalFormateado = this.formatearPrecio(compra.total);
        const cantidadProductos = compra.detalles ? compra.detalles.length : 0;

        return `
            <div class="compra-item" data-compra-id="${compra.idCompra}">
                <div class="compra-header">
                    <div class="compra-info">
                        <h4 class="compra-numero">Orden #${compra.idCompra}</h4>
                        <p class="compra-fecha">Realizada el ${fecha}</p>
                    </div>
                    <div class="compra-estado">
                        <span class="estado-badge entregado">Entregado</span>
                    </div>
                </div>
                
                <div class="compra-detalles">
                    <div class="compra-resumen">
                        <div class="resumen-item">
                            <span>Productos:</span>
                            <span>${cantidadProductos} items</span>
                        </div>
                        <div class="resumen-item">
                            <span>Total:</span>
                            <span class="compra-total">${totalFormateado}</span>
                        </div>
                    </div>
                    
                    <div class="compra-acciones">
                        <button class="btn-ver-detalles" onclick="comprasManager.verDetallesCompra(${compra.idCompra})">
                            <i class="fas fa-eye"></i> Ver Detalles
                        </button>
                        <button class="btn-descargar-factura" onclick="comprasManager.descargarFactura(${compra.idCompra})">
                            <i class="fas fa-download"></i> Factura
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    async verDetallesCompra(idCompra) {
        try {
            const response = await fetch(`${this.baseUrl}/compras/${idCompra}`);
            if (response.ok) {
                const compra = await response.json();
                this.mostrarModalDetalles(compra);
            } else {
                this.mostrarMensaje('Error al cargar los detalles de la compra', 'error');
            }
        } catch (error) {
            console.error('Error cargando detalles:', error);
            this.mostrarMensaje('Error al cargar los detalles', 'error');
        }
    }

    mostrarModalDetalles(compra) {
        const modal = document.getElementById('detallesCompraModal');
        const fecha = new Date(compra.fecha).toLocaleDateString('es-CO');
        const totalFormateado = this.formatearPrecio(compra.total);

        if (modal) {
            document.getElementById('modalNumeroOrden').textContent = compra.idCompra;
            document.getElementById('modalFechaCompra').textContent = fecha;
            document.getElementById('modalTotalCompra').textContent = totalFormateado;

            // Mostrar productos
            const productosLista = document.getElementById('modalProductosLista');
            if (productosLista && compra.detalles) {
                productosLista.innerHTML = compra.detalles.map(detalle => 
                    this.crearProductoDetalleHTML(detalle)
                ).join('');
            }

            modal.classList.add('show');
        }
    }

    crearProductoDetalleHTML(detalle) {
        const subtotalFormateado = this.formatearPrecio(detalle.subtotal);
        const precioUnitarioFormateado = this.formatearPrecio(detalle.producto.precio);

        return `
            <div class="producto-detalle">
                <div class="producto-imagen">
                    <img src="${this.obtenerImagenUrl(detalle.producto)}" 
                         alt="${detalle.producto.nombre}"
                         onerror="this.src='assets/imagenes/default-product.jpg'">
                </div>
                <div class="producto-info">
                    <h5>${detalle.producto.nombre}</h5>
                    <p class="producto-precio-unitario">Precio unitario: ${precioUnitarioFormateado}</p>
                    <p class="producto-cantidad">Cantidad: ${detalle.cantidad}</p>
                </div>
                <div class="producto-subtotal">
                    ${subtotalFormateado}
                </div>
            </div>
        `;
    }

    cerrarModalDetalles() {
        const modal = document.getElementById('detallesCompraModal');
        if (modal) {
            modal.classList.remove('show');
        }
    }

    descargarFactura(idCompra) {
        this.mostrarMensaje('Descargando factura...', 'info');
        // En un sistema real, aquí se generaría y descargaría el PDF de la factura
        setTimeout(() => {
            this.mostrarMensaje('Factura descargada exitosamente', 'success');
        }, 1500);
    }

    mostrarMensaje(mensaje, tipo = 'info') {
        const mensajeDiv = document.createElement('div');
        mensajeDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            z-index: 10000;
            font-weight: bold;
            background: ${tipo === 'success' ? '#28a745' : tipo === 'error' ? '#dc3545' : tipo === 'warning' ? '#ffc107' : '#17a2b8'};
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

    formatearPrecio(precio) {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP'
        }).format(precio);
    }

    mostrarError(mensaje) {
        if (this.comprasLista) {
            this.comprasLista.innerHTML = `
                <div class="error-carga">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h4>Error</h4>
                    <p>${mensaje}</p>
                    <button onclick="comprasManager.cargarCompras()" class="btn-reintentar">
                        <i class="fas fa-redo"></i> Reintentar
                    </button>
                </div>
            `;
        }
    }

    obtenerImagenUrl(producto) {
        if (producto.imagenUrl) {
            if (producto.imagenUrl.startsWith('http')) {
                return producto.imagenUrl;
            } else if (producto.imagenUrl.startsWith('/')) {
                return `${this.baseUrl}${producto.imagenUrl}`;
            } else {
                return `${this.baseUrl}/assets/imagenes/${producto.imagenUrl}`;
            }
        }
        return this.obtenerImagenPorCategoria(producto.categoria);
    }

    obtenerImagenPorCategoria(categoria) {
        const imagenes = {
            'Herramientas Manuales': 'assets/imagenes/destornillador.webp',
            'Herramientas Eléctricas': 'assets/imagenes/atirnillador.jpeg',
            'Materiales Eléctricos': 'assets/imagenes/candado.jpeg',
            'Iluminación': 'assets/imagenes/lux.jpeg',
            'Ferretería General': 'assets/imagenes/candado.jpeg'
        };
        return imagenes[categoria] || 'assets/imagenes/default-product.jpg';
    }
}

// Inicializar compras manager
document.addEventListener('DOMContentLoaded', () => {
    window.comprasManager = new ComprasManager();
});