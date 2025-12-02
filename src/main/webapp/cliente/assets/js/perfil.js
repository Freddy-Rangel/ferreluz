// cliente/assets/js/perfil.js
class PerfilManager {
    constructor() {
        this.baseUrl = window.BASE_URL || 'http://localhost:8084/ferreluz-backend';
        this.usuario = null;
        this.init();
    }

    init() {
        this.verificarAutenticacion();
        this.cargarInformacionUsuario();
        this.configurarEventos();
        this.mostrarSeccion('informacion-personal');
    }

    verificarAutenticacion() {
        const usuarioStr = localStorage.getItem('usuario');
        if (usuarioStr) {
            try {
                this.usuario = JSON.parse(usuarioStr);
            } catch (e) {
                this.usuario = null;
            }
        } else {
            this.usuario = null;
        }
        
        if (!this.usuario) {
            this.mostrarMensaje('Debes iniciar sesión para acceder al perfil', 'warning');
            setTimeout(() => {
                window.location.href = '../general/login.html';
            }, 2000);
            return false;
        }
        
        return true;
    }

    cargarInformacionUsuario() {
        if (!this.usuario) return;

        // Actualizar información básica
        document.getElementById('perfilNombre').textContent = this.usuario.nombre;
        document.getElementById('perfilEmail').textContent = this.usuario.email;
        document.getElementById('infoNombre').textContent = this.usuario.nombre;
        document.getElementById('infoEmail').textContent = this.usuario.email;

        // Cargar información adicional del usuario (simulada)
        this.cargarInformacionAdicional();
    }

    cargarInformacionAdicional() {
        // Información simulada - en un sistema real vendría del backend
        const infoAdicional = {
            telefono: '+57 300 123 4567',
            nacimiento: '1990-01-15',
            miembroDesde: '2023',
            totalPedidos: '5',
            ultimoAcceso: new Date().toLocaleDateString('es-CO')
        };

        document.getElementById('infoTelefono').textContent = infoAdicional.telefono;
        document.getElementById('infoNacimiento').textContent = this.formatearFecha(infoAdicional.nacimiento);
        document.getElementById('miembroDesde').textContent = infoAdicional.miembroDesde;
        document.getElementById('totalPedidos').textContent = infoAdicional.totalPedidos;
        document.getElementById('infoUltimoAcceso').textContent = infoAdicional.ultimoAcceso;
    }

    mostrarSeccion(seccionId) {
        // Ocultar todas las secciones
        const secciones = document.querySelectorAll('.seccion-card');
        secciones.forEach(seccion => {
            seccion.style.display = 'none';
        });

        // Mostrar sección seleccionada
        const seccion = document.getElementById(`seccion-${seccionId}`);
        if (seccion) {
            seccion.style.display = 'block';
        }

        // Actualizar navegación activa
        const navLinks = document.querySelectorAll('.nav-perfil a');
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${seccionId}`) {
                link.classList.add('active');
            }
        });

        // Cargar datos específicos de la sección
        this.cargarDatosSeccion(seccionId);
    }

    cargarDatosSeccion(seccionId) {
        switch(seccionId) {
            case 'historial-pedidos':
                this.cargarHistorialPedidos();
                break;
            case 'direcciones':
                this.cargarDirecciones();
                break;
        }
    }

    cargarHistorialPedidos() {
        // Simular carga de pedidos - en un sistema real vendría del backend
        const pedidos = [
            {
                id: 'ORD-001',
                fecha: '2024-01-15',
                total: 185000,
                estado: 'completado',
                productos: 3
            },
            {
                id: 'ORD-002', 
                fecha: '2024-01-10',
                total: 75000,
                estado: 'proceso',
                productos: 2
            }
        ];

        const tabla = document.getElementById('tabla-pedidos');
        
        if (pedidos.length === 0) {
            tabla.innerHTML = `
                <tr>
                    <td colspan="5">
                        <div class="sin-pedidos">
                            <i class="fas fa-shopping-bag"></i>
                            <h3>No hay pedidos realizados</h3>
                            <p>Cuando realices tu primer pedido, aparecerá aquí.</p>
                            <a href="index-cliente.html" class="btn-continuar-comprando">
                                <i class="fas fa-shopping-cart"></i> Comenzar a Comprar
                            </a>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tabla.innerHTML = pedidos.map(pedido => `
            <tr>
                <td>${pedido.id}</td>
                <td>${this.formatearFecha(pedido.fecha)}</td>
                <td>${this.formatearPrecio(pedido.total)}</td>
                <td>
                    <span class="estado-pedido estado-${pedido.estado}">
                        ${this.obtenerTextoEstado(pedido.estado)}
                    </span>
                </td>
                <td>
                    <button class="btn-ver-detalle" onclick="perfilManager.verDetallePedido('${pedido.id}')">
                        <i class="fas fa-eye"></i> Ver Detalle
                    </button>
                </td>
            </tr>
        `).join('');
    }

    cargarDirecciones() {
        // Simular carga de direcciones - en un sistema real vendría del backend
        const direcciones = [
            {
                id: 1,
                nombre: 'Casa Principal',
                direccion: 'Calle 123 #45-67',
                ciudad: 'Bogotá',
                departamento: 'Cundinamarca',
                telefono: '+57 300 123 4567',
                principal: true
            }
        ];

        const lista = document.getElementById('lista-direcciones');
        lista.innerHTML = direcciones.map(dir => `
            <div class="direccion-card">
                <div class="direccion-info">
                    <h4>${dir.nombre} ${dir.principal ? '<span class="perfil-badge">Principal</span>' : ''}</h4>
                    <p>${dir.direccion}</p>
                    <p>${dir.ciudad}, ${dir.departamento}</p>
                    <p>Teléfono: ${dir.telefono}</p>
                </div>
                <div class="direccion-acciones">
                    <button class="btn-editar" onclick="perfilManager.editarDireccion(${dir.id})">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                    <button class="btn-eliminar" onclick="perfilManager.eliminarDireccion(${dir.id})" ${dir.principal ? 'disabled' : ''}>
                        <i class="fas fa-trash"></i> Eliminar
                    </button>
                </div>
            </div>
        `).join('');
    }

    toggleEdicion(seccion) {
        const elementos = document.querySelectorAll(`#seccion-${seccion} .info-value, #seccion-${seccion} .form-input`);
        const acciones = document.getElementById(`acciones-${seccion}`);
        
        elementos.forEach((elemento, index) => {
            if (elemento.classList.contains('info-value')) {
                elemento.style.display = 'none';
                elementos[index + 1].style.display = 'block';
                
                // Copiar valor actual al input
                const input = elementos[index + 1];
                input.value = elemento.textContent;
            }
        });

        if (acciones) {
            acciones.style.display = 'flex';
        }

        document.getElementById(`seccion-${seccion}`).classList.add('modo-edicion');
    }

    cancelarEdicion(seccion) {
        const elementos = document.querySelectorAll(`#seccion-${seccion} .info-value, #seccion-${seccion} .form-input`);
        const acciones = document.getElementById(`acciones-${seccion}`);
        
        elementos.forEach((elemento, index) => {
            if (elemento.classList.contains('info-value')) {
                elemento.style.display = 'block';
                elementos[index + 1].style.display = 'none';
            }
        });

        if (acciones) {
            acciones.style.display = 'none';
        }

        document.getElementById(`seccion-${seccion}`).classList.remove('modo-edicion');
    }

    async guardarInformacionPersonal() {
        const nuevoNombre = document.getElementById('inputNombre').value;
        const nuevoEmail = document.getElementById('inputEmail').value;
        const nuevoTelefono = document.getElementById('inputTelefono').value;
        const nuevaNacimiento = document.getElementById('inputNacimiento').value;

        try {
            // Simular guardado en backend
            this.mostrarMensaje('Información actualizada correctamente', 'success');
            
            // Actualizar interfaz
            document.getElementById('infoNombre').textContent = nuevoNombre;
            document.getElementById('infoEmail').textContent = nuevoEmail;
            document.getElementById('infoTelefono').textContent = nuevoTelefono || 'No especificado';
            document.getElementById('infoNacimiento').textContent = nuevaNacimiento ? this.formatearFecha(nuevaNacimiento) : 'No especificada';
            
            // Actualizar header
            document.getElementById('perfilNombre').textContent = nuevoNombre;
            document.getElementById('perfilEmail').textContent = nuevoEmail;

            this.cancelarEdicion('informacion-personal');

        } catch (error) {
            console.error('Error guardando información:', error);
            this.mostrarMensaje('Error al guardar la información', 'error');
        }
    }

    agregarDireccion() {
        this.mostrarMensaje('Funcionalidad en desarrollo - Agregar dirección', 'info');
    }

    editarDireccion(id) {
        this.mostrarMensaje(`Funcionalidad en desarrollo - Editar dirección ${id}`, 'info');
    }

    eliminarDireccion(id) {
        if (confirm('¿Estás seguro de eliminar esta dirección?')) {
            this.mostrarMensaje(`Dirección ${id} eliminada`, 'success');
            // Recargar direcciones
            this.cargarDirecciones();
        }
    }

    verDetallePedido(idPedido) {
        this.mostrarMensaje(`Mostrando detalle del pedido ${idPedido}`, 'info');
        // En un sistema real, redirigiría a la página de detalle del pedido
    }

    cambiarContrasena() {
        const nuevaContrasena = prompt('Ingresa tu nueva contraseña:');
        if (nuevaContrasena) {
            if (nuevaContrasena.length >= 6) {
                this.mostrarMensaje('Contraseña actualizada correctamente', 'success');
            } else {
                this.mostrarMensaje('La contraseña debe tener al menos 6 caracteres', 'error');
            }
        }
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

    formatearFecha(fecha) {
        if (!fecha) return 'No especificada';
        return new Date(fecha).toLocaleDateString('es-CO');
    }

    formatearPrecio(precio) {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP'
        }).format(precio);
    }

    obtenerTextoEstado(estado) {
        const estados = {
            'completado': 'Completado',
            'proceso': 'En Proceso',
            'pendiente': 'Pendiente'
        };
        return estados[estado] || estado;
    }

    configurarEventos() {
        // Validación de formularios
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                // Validaciones específicas del formulario
            });
        });
    }
}

// Inicializar perfil manager
document.addEventListener('DOMContentLoaded', () => {
    window.perfilManager = new PerfilManager();
});