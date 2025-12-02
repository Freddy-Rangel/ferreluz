// cliente/assets/js/producto.js
class ProductoDetalle {
    constructor() {
        this.baseUrl = window.BASE_URL || 'http://localhost:8084/ferreluz-backend';
        this.productoActual = null;
        this.init();
    }

    async init() {
        await this.cargarProductoDesdeURL();
        this.configurarEventos();
        this.actualizarContadorCarrito();
    }

    async cargarProductoDesdeURL() {
        const urlParams = new URLSearchParams(window.location.search);
        const productoId = urlParams.get('id');
        
        if (productoId) {
            await this.cargarProducto(productoId);
        } else {
            this.mostrarProductoNoEncontrado();
        }
    }

    async cargarProducto(productoId) {
        try {
            const response = await fetch(`${this.baseUrl}/productos/${productoId}`);
            if (response.ok) {
                this.productoActual = await response.json();
                this.mostrarProducto(this.productoActual);
                await this.cargarProductosRelacionados();
            } else {
                this.mostrarProductoNoEncontrado();
            }
        } catch (error) {
            console.error('Error cargando producto:', error);
            this.mostrarProductoNoEncontrado();
        }
    }

    mostrarProducto(producto) {
        const container = document.getElementById('productoContainer');
        
        container.innerHTML = `
            <div class="producto-detalle">
                <div class="producto-galeria">
                    <div class="imagen-principal">
                        <img src="${this.obtenerImagenUrl(producto)}" 
                             alt="${producto.nombre}"
                             onerror="this.src='../imagenes/default-product.jpeg'">
                    </div>
                </div>
                
                <div class="producto-info">
                    <div class="producto-header">
                        <h1 class="producto-titulo">${producto.nombre}</h1>
                        <div class="producto-rating">
                            <div class="estrellas">
                                <i class="fas fa-star"></i>
                                <i class="fas fa-star"></i>
                                <i class="fas fa-star"></i>
                                <i class="fas fa-star"></i>
                                <i class="fas fa-star-half-alt"></i>
                            </div>
                            <span class="rating-text">(4.5) · 128 reseñas</span>
                        </div>
                    </div>
                    
                    <div class="producto-precio-section">
                        <span class="producto-precio">${this.formatearPrecio(producto.precio)}</span>
                        <span class="producto-iva">IVA incluido</span>
                    </div>
                    
                    <div class="producto-stock ${producto.cantidad > 0 ? 'disponible' : 'agotado'}">
                        <i class="fas ${producto.cantidad > 0 ? 'fa-check-circle' : 'fa-times-circle'}"></i>
                        <span>${producto.cantidad > 0 ? `Disponible: ${producto.cantidad} unidades` : 'Producto agotado'}</span>
                    </div>
                    
                    <div class="producto-descripcion">
                        <h3>Descripción</h3>
                        <p>${producto.descripcion || 'Este producto no tiene descripción disponible.'}</p>
                    </div>
                    
                    <div class="producto-caracteristicas">
                        <h3>Características</h3>
                        <div class="caracteristicas-grid">
                            ${producto.marca ? `
                                <div class="caracteristica">
                                    <span class="caracteristica-label">Marca:</span>
                                    <span class="caracteristica-valor">${producto.marca}</span>
                                </div>
                            ` : ''}
                            ${producto.color ? `
                                <div class="caracteristica">
                                    <span class="caracteristica-label">Color:</span>
                                    <span class="caracteristica-valor">${producto.color}</span>
                                </div>
                            ` : ''}
                            ${producto.material ? `
                                <div class="caracteristica">
                                    <span class="caracteristica-label">Material:</span>
                                    <span class="caracteristica-valor">${producto.material}</span>
                                </div>
                            ` : ''}
                            ${producto.dimensiones ? `
                                <div class="caracteristica">
                                    <span class="caracteristica-label">Dimensiones:</span>
                                    <span class="caracteristica-valor">${producto.dimensiones}</span>
                                </div>
                            ` : ''}
                            ${producto.pesoKg ? `
                                <div class="caracteristica">
                                    <span class="caracteristica-label">Peso:</span>
                                    <span class="caracteristica-valor">${producto.pesoKg} kg</span>
                                </div>
                            ` : ''}
                            <div class="caracteristica">
                                <span class="caracteristica-label">Categoría:</span>
                                <span class="caracteristica-valor">${producto.categoria}</span>
                            </div>
                            <div class="caracteristica">
                                <span class="caracteristica-label">Código:</span>
                                <span class="caracteristica-valor">${producto.codigo || ('PROD-' + producto.id)}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="producto-garantia">
                        <i class="fas fa-shield-alt"></i>
                        <div>
                            <strong>Garantía del producto</strong>
                            <p>${producto.garantiaMeses > 0 ? `${producto.garantiaMeses} meses de garantía` : 'Sin garantía'}</p>
                        </div>
                    </div>
                    
                    <div class="producto-acciones">
                        <div class="cantidad-selector">
                            <label for="cantidadProducto">Cantidad:</label>
                            <div class="cantidad-controls">
                                <button type="button" onclick="productoDetalle.disminuirCantidad()">-</button>
                                <input type="number" id="cantidadProducto" value="1" min="1" max="${producto.cantidad}">
                                <button type="button" onclick="productoDetalle.aumentarCantidad()">+</button>
                            </div>
                        </div>
                        <button class="btn-agregar-carrito" onclick="productoDetalle.agregarAlCarrito()" 
                                ${producto.cantidad === 0 ? 'disabled' : ''}>
                            <i class="fas fa-shopping-cart"></i>
                            ${producto.cantidad > 0 ? 'Agregar al Carrito' : 'Producto Agotado'}
                        </button>
                        <button class="btn-comprar-ahora" onclick="productoDetalle.comprarAhora()"
                                ${producto.cantidad === 0 ? 'disabled' : ''}>
                            <i class="fas fa-bolt"></i>
                            Comprar Ahora
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Actualizar breadcrumb
        document.getElementById('breadcrumbCategoria').textContent = producto.categoria;
        document.getElementById('breadcrumbCategoria').href = `index-cliente.html?categoria=${producto.categoria}`;
        document.getElementById('breadcrumbProducto').textContent = producto.nombre;
    }

    async cargarProductosRelacionados() {
        if (!this.productoActual) return;

        try {
            const response = await fetch(`${this.baseUrl}/productos`);
            if (response.ok) {
                const productos = await response.json();
                const relacionados = productos
                    .filter(p => p.categoria === this.productoActual.categoria && p.id !== this.productoActual.id && p.activo)
                    .slice(0, 4);
                
                this.mostrarProductosRelacionados(relacionados);
            }
        } catch (error) {
            console.error('Error cargando productos relacionados:', error);
        }
    }

    mostrarProductosRelacionados(productos) {
        const container = document.getElementById('productosRelacionados');
        
        if (productos.length === 0) {
            container.innerHTML = '<p>No hay productos relacionados disponibles.</p>';
            return;
        }

        container.innerHTML = productos.map(producto => `
            <div class="producto-card">
                <div class="producto-imagen">
                    <img src="${this.obtenerImagenUrl(producto)}" 
                         alt="${producto.nombre}"
                         onerror="this.src='../imagenes/default-product.jpeg'">
                    ${producto.cantidad === 0 ? '<span class="producto-badge agotado">Agotado</span>' : ''}
                </div>
                <div class="producto-contenido">
                    <h3 class="producto-titulo">${producto.nombre}</h3>
                    <p class="producto-precio">${this.formatearPrecio(producto.precio)}</p>
                    <p class="producto-disponibilidad ${producto.cantidad === 0 ? 'agotado' : 'disponible'}">
                        <i class="fas ${producto.cantidad > 0 ? 'fa-check-circle' : 'fa-times-circle'}"></i>
                        ${producto.cantidad > 0 ? 'Disponible' : 'Agotado'}
                    </p>
                    <div class="producto-acciones">
                        <a href="producto.html?id=${producto.id}" class="btn-ver-detalles">
                            <i class="fas fa-eye"></i> Ver detalles
                        </a>
                    </div>
                </div>
            </div>
        `).join('');
    }

    obtenerImagenUrl(producto) {
        if (producto.imagenUrl) {
            if (producto.imagenUrl.startsWith('http')) {
                return producto.imagenUrl;
            } else if (producto.imagenUrl.startsWith('/')) {
                return `${this.baseUrl}${producto.imagenUrl}`;
            } else {
                return `${this.baseUrl}imagenes/${producto.imagenUrl}`;
            }
        }
        return this.obtenerImagenPorCategoria(producto.categoria);
    }

    obtenerImagenPorCategoria(categoria) {
        const imagenes = {
            'Herramientas Manuales': '../imagenes/destornillador.webp',
            'Herramientas Eléctricas': '../imagenes/atirnillador.jpeg',
            'Materiales Eléctricos': '../imagenes/candado.jpeg',
            'Iluminación': '../imagenes/lux.jpeg',
            'Ferretería General': '../imagenes/candado.jpeg'
        };
        return imagenes[categoria] || '../imagenes/default-product.jpeg';
    }

    formatearPrecio(precio) {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP'
        }).format(precio);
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

    aumentarCantidad() {
        const input = document.getElementById('cantidadProducto');
        const max = parseInt(input.max);
        const current = parseInt(input.value);
        
        if (current < max) {
            input.value = current + 1;
        }
    }

    disminuirCantidad() {
        const input = document.getElementById('cantidadProducto');
        const current = parseInt(input.value);
        
        if (current > 1) {
            input.value = current - 1;
        }
    }

    async agregarAlCarrito() {
    if (!this.productoActual) return;

    const cantidad = parseInt(document.getElementById('cantidadProducto').value);

    try {
        const response = await fetch(`${this.baseUrl}/carrito?productoId=${this.productoActual.id}&cantidad=${cantidad}`, {
            method: 'POST',
            credentials: 'include' // ← importante para enviar la cookie de sesión
        });

        if (response.ok) {
            this.mostrarMensaje(`Producto agregado al carrito (${cantidad} unidades)`, 'success');
            this.actualizarContadorCarrito();
        } else if (response.status === 401) {
            this.mostrarMensaje('Debes iniciar sesión para agregar productos al carrito', 'warning');
            setTimeout(() => {
                window.location.href = '../general/login.html';
            }, 2000);
        } else {
            const error = await response.json();
            this.mostrarMensaje('Error: ' + (error.error || error.message), 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        this.mostrarMensaje('Error al agregar al carrito', 'error');
    }
}


    comprarAhora() {
    if (!this.productoActual) return;

    const cantidad = parseInt(document.getElementById('cantidadProducto').value);

    this.agregarAlCarrito().then(() => {
        setTimeout(() => {
            window.location.href = 'carrito.html';
        }, 1000);
    });
}

    async actualizarContadorCarrito() {
        try {
            const response = await fetch(`${this.baseUrl}/carrito`);
            if (response.ok) {
                const carrito = await response.json();
                const contadores = document.querySelectorAll('.contador-carrito');
                contadores.forEach(contador => {
                    contador.textContent = carrito.length;
                    contador.style.display = carrito.length > 0 ? 'flex' : 'none';
                });
            }
        } catch (error) {
            console.error('Error actualizando contador:', error);
        }
    }

    mostrarProductoNoEncontrado() {
        const container = document.getElementById('productoContainer');
        container.innerHTML = `
            <div class="producto-no-encontrado">
                <i class="fas fa-exclamation-triangle"></i>
                <h2>Producto no encontrado</h2>
                <p>El producto que buscas no está disponible o no existe.</p>
                <a href="index-cliente.html" class="btn-continuar-comprando">
                    <i class="fas fa-arrow-left"></i> Volver a la tienda
                </a>
            </div>
        `;
    }

    configurarEventos() {
        // Validar cantidad máxima
        const cantidadInput = document.getElementById('cantidadProducto');
        if (cantidadInput) {
            cantidadInput.addEventListener('change', (e) => {
                const max = parseInt(e.target.max);
                const value = parseInt(e.target.value);
                
                if (value > max) {
                    e.target.value = max;
                    this.mostrarMensaje(`La cantidad máxima disponible es ${max}`, 'warning');
                }
            });
        }
    }
}

// Inicializar detalle de producto
document.addEventListener('DOMContentLoaded', () => {
    window.productoDetalle = new ProductoDetalle();
});