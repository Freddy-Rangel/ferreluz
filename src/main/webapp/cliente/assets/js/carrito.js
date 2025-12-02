class CarritoManager {
    constructor() {
        this.baseUrl = window.BASE_URL || "http://localhost:8084/ferreluz-backend";
        this.carritoActual = [];
        this.carritoItems = document.getElementById("carritoItems");
        this.contadorProductos = document.querySelector(".productos-seleccionados-contador");
        this.costoTotal = document.querySelector(".costo-total");
        this.ivaTotal = document.getElementById("ivaTotal");
        this.envioTotal = document.querySelector(".costo-envio");
        this.granTotal = document.querySelector(".gran-total");
        this.totalPagado = document.getElementById("totalPagado");
        this.numeroOrden = document.getElementById("numeroOrden");
        this.fechaEntrega = document.getElementById("fechaEntrega");
        this.modalCompra = document.getElementById("compra-exitosa-modal");
        this.init();
    }

    async init() {
        await this.cargarCarrito();
    }

    async cargarCarrito() {
        try {
            const response = await fetch(`${this.baseUrl}/carrito`, {
                method: "GET",
                credentials: "include"
            });

            if (response.ok) {
                const carrito = await response.json();
                this.carritoActual = carrito;
                this.mostrarCarrito(carrito);
                this.actualizarResumen(carrito);
            } else {
                this.mostrarCarrito([]);
                this.actualizarResumen([]);
            }
        } catch (error) {
            console.error("Error al cargar carrito:", error);
            this.mostrarCarrito([]);
        }
    }

    mostrarCarrito(carrito) {
        if (!this.carritoItems) return;

        if (carrito.length === 0) {
            this.carritoItems.innerHTML = `<p>Tu carrito está vacío</p>`;
            return;
        }

        this.carritoItems.innerHTML = carrito.map(item => `
            <div class="carrito-item">
                <img src="${this.baseUrl}${item.producto.imagenUrl || '/imagenes/default-product.jpeg'}" alt="${item.producto.nombre}">
                <div>
                    <h4>${item.producto.nombre}</h4>
                    <p>Precio: $${item.producto.precio}</p>
                    <p>Cantidad: ${item.cantidad}</p>
                </div>
            </div>
        `).join("");
    }

    actualizarResumen(carrito) {
        const subtotal = carrito.reduce((acc, item) => acc + item.producto.precio * item.cantidad, 0);
        const cantidad = carrito.reduce((acc, item) => acc + item.cantidad, 0);
        const iva = subtotal * 0.19;
        const envio = document.getElementById("envio-express")?.checked ? 15000 : 0;
        const total = subtotal + iva + envio;

        this.contadorProductos.textContent = cantidad;
        this.costoTotal.textContent = `$${subtotal.toFixed(2)}`;
        this.ivaTotal.textContent = `$${iva.toFixed(2)}`;
        this.envioTotal.textContent = `$${envio.toFixed(2)}`;
        this.granTotal.textContent = `$${total.toFixed(2)}`;
    }

    async vaciarCarrito() {
        try {
            const response = await fetch(`${this.baseUrl}/carrito/vaciar`, {
                method: "DELETE",
                credentials: "include"
            });
            if (response.ok) {
                console.log("Carrito vaciado");
                await this.cargarCarrito();
            }
        } catch (error) {
            console.error("Error al vaciar carrito:", error);
        }
    }

    async procesarPago() {
        try {
            const payload = {
                carrito: this.carritoActual.map(item => ({
                    producto: {
                        id: item.producto.id,
                        nombre: item.producto.nombre,
                        precio: item.producto.precio,
                        imagenUrl: item.producto.imagenUrl,
                        categoria: item.producto.categoria,
                        cantidad: item.cantidad
                    },
                    cantidad: item.cantidad
                })),
                total: this.carritoActual.reduce((acc, item) => acc + item.producto.precio * item.cantidad, 0)
            };

            const response = await fetch(`${this.baseUrl}/compras`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                const result = await response.json();
                this.mostrarModalCompra(result.idCompra, payload.total);
                await this.vaciarCarrito();
            } else {
                const error = await response.text();
                alert("Error al procesar compra: " + error);
            }
        } catch (error) {
            console.error("Error al procesar pago:", error);
            alert("Error de conexión al procesar el pago.");
        }
    }

    mostrarModalCompra(idCompra, total) {
        this.numeroOrden.textContent = idCompra;
        this.totalPagado.textContent = `$${total.toFixed(2)}`;
        const fecha = new Date();
        fecha.setDate(fecha.getDate() + 3);
        this.fechaEntrega.textContent = fecha.toLocaleDateString();
        this.modalCompra.style.display = "block";
    }

    cerrarModal() {
        this.modalCompra.style.display = "none";
    }

    verOrden() {
        window.location.href = "orden.html";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    window.carritoManager = new CarritoManager();
});
