//auth.js
class AuthManager {
  constructor() {
    this.baseUrl = window.BASE_URL || "http://localhost:8084/ferreluz-backend";
    console.log("Base URL configurada:", this.baseUrl);
    this.init();
  }

  init() {
    this.configurarLogin();
    this.configurarRegistro();
    this.actualizarEstadoUI(); // Verifica sesión al cargar
  }

  /**
   * ACTUALIZAR ESTADO UI - Consulta al backend si hay sesión activa
   */
  async actualizarEstadoUI() {
    try {
      const response = await fetch(`${this.baseUrl}/auth/session`, {
        method: "GET",
        credentials: "include" 
      });

      if (response.ok) {
        const usuario = await response.json();
        this.mostrarUsuarioLogueado(usuario);
        localStorage.setItem("usuarioData", JSON.stringify(usuario)); // sincroniza localStorage
        console.log("Sesión activa:", usuario);
      } else {
        this.mostrarUsuarioNoLogueado();
        localStorage.removeItem("usuarioData");
        console.log("No hay sesión activa");
      }
    } catch (error) {
      console.error("Error verificando sesión:", error);
      this.mostrarUsuarioNoLogueado();
    }
  }

  mostrarUsuarioLogueado(usuario) {
    const noLogueado = document.getElementById("usuarioNoLogueado");
    const logueado = document.getElementById("usuarioLogueado");
    const userName = document.querySelector(".user-name");

    if (noLogueado) noLogueado.style.display = "none";
    if (logueado) logueado.style.display = "flex";
    if (userName) userName.textContent = usuario.nombre || usuario.usuario;

    console.log("UI actualizada: usuario logueado");
  }

  mostrarUsuarioNoLogueado() {
    const noLogueado = document.getElementById("usuarioNoLogueado");
    const logueado = document.getElementById("usuarioLogueado");

    if (noLogueado) noLogueado.style.display = "flex";
    if (logueado) logueado.style.display = "none";

    console.log("UI actualizada: usuario no logueado");
  }

  /**
   * LOGIN
   */
  async iniciarSesion(usuario, password) {
    try {
      const response = await fetch(`${this.baseUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // 👈 guarda cookie de sesión
        body: JSON.stringify({ usuario, password })
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem("usuarioData", JSON.stringify(data));
        this.mostrarUsuarioLogueado(data);
        this.mostrarMensaje("¡Bienvenido!", "success");

        setTimeout(() => {
          if (data.rol === "administrador") {
            window.location.href = "../administrador/index.html";
          } else {
            window.location.href = "../cliente/index-cliente.html";
          }
        }, 1000);

        return data;
      } else {
        const errorData = await response.json();
        this.mostrarMensaje(errorData.error || "Error en login", "error");
        return null;
      }
    } catch (error) {
      console.error("Error en login:", error);
      this.mostrarMensaje("Error de conexión", "error");
      return null;
    }
  }

  /**
   * LOGOUT
   */
  async cerrarSesion() {
    try {
      await fetch(`${this.baseUrl}/auth/logout`, {
        method: "POST",
        credentials: "include"
      });
    } catch (error) {
      console.error("Error en logout:", error);
    } finally {
      localStorage.removeItem("usuarioData");
      this.mostrarUsuarioNoLogueado();
      this.mostrarMensaje("Sesión cerrada", "success");

      setTimeout(() => {
        window.location.href = "../general/login.html";
      }, 1000);
    }
  }

  obtenerUsuarioActual() {
    try {
      const usuarioData = localStorage.getItem("usuarioData");
      return usuarioData ? JSON.parse(usuarioData) : null;
    } catch (error) {
      console.error("Error obteniendo usuario:", error);
      return null;
    }
  }

  estaAutenticado() {
    return this.obtenerUsuarioActual() !== null;
  }

  obtenerRol() {
    const usuario = this.obtenerUsuarioActual();
    return usuario ? usuario.rol : null;
  }

  configurarLogin() {
    const formLogin = document.getElementById("formLogin");
    if (formLogin) {
      formLogin.addEventListener("submit", (e) => {
        e.preventDefault();
        const usuario = document.getElementById("usuario").value.trim();
        const password = document.getElementById("contraseña").value;
        this.iniciarSesion(usuario, password);
      });
    }
  }

  configurarRegistro() {
    const formRegistro = document.getElementById("formRegistro");
    if (formRegistro) {
      formRegistro.addEventListener("submit", (e) => {
        e.preventDefault();
        this.registrarUsuario();
      });
    }
  }

  async registrarUsuario() {
  const nombre = document.getElementById("nombre")?.value.trim();
  const email = document.getElementById("email")?.value.trim();
  const usuario = document.getElementById("usuario")?.value.trim();
  const password = document.getElementById("contraseña")?.value;
  const direccion = document.getElementById("direccion")?.value.trim();
  const telefono = document.getElementById("telefono")?.value;
  const confirmar = document.getElementById("confirmar_contraseña")?.value;

  // Validaciones
  if (!nombre || !email || !usuario || !password || !confirmar) {
    this.mostrarError("Complete todos los campos obligatorios", "mensajeErrorRegistro");
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    this.mostrarError("Ingrese un correo electrónico válido", "mensajeErrorRegistro");
    return;
  }

  const usuarioRegex = /^[a-zA-Z0-9_]+$/;
  if (!usuarioRegex.test(usuario)) {
    this.mostrarError("El usuario solo puede contener letras, números y guiones bajos", "mensajeErrorRegistro");
    return;
  }

  if (password.length < 6) {
    this.mostrarError("La contraseña debe tener al menos 6 caracteres", "mensajeErrorRegistro");
    return;
  }

  if (password !== confirmar) {
    this.mostrarError("Las contraseñas no coinciden", "mensajeErrorRegistro");
    return;
  }

  // Spinner y bloqueo
  const boton = document.querySelector('#formRegistro button[type="submit"]');
  const textoOriginal = boton.innerHTML;
  boton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creando cuenta...';
  boton.disabled = true;

  try {
    const datos = { nombre, email, usuario, password, direccion, telefono };

    const response = await fetch(`${this.baseUrl}/auth/registro`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos)
    });

    const data = await response.json();

    if (response.ok) {
      this.mostrarMensaje("¡Cuenta creada exitosamente! Redirigiendo...", "success");
      document.getElementById("formRegistro").reset();
      setTimeout(() => window.location.href = "../general/login.html", 2000);
    } else {
     this.mostrarMensaje("Error al registro", "error");
    }
  } catch (error) {
    console.error("Error en registro:", error);
    this.mostrarMensaje("Error con el servidor", "error");
  } finally {
    boton.innerHTML = textoOriginal;
    boton.disabled = false;
  }
}

  mostrarMensaje(mensaje, tipo = "info") {
    const notificacion = document.createElement("div");
    const bgColor =
      tipo === "success"
        ? "#28a745"
        : tipo === "error"
        ? "#dc3545"
        : "#17a2b8";

    notificacion.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: ${bgColor};
        color: white;
        border-radius: 8px;
        z-index: 10000;
        font-weight: bold;
      `;
    notificacion.textContent = mensaje;
    document.body.appendChild(notificacion);

    setTimeout(() => {
      notificacion.remove();
    }, 4000);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  console.log("Inicializando AuthManager...");
  window.authManager = new AuthManager();
});
