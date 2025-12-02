// AuthServlet.java 
package com.ferreluz.Controller;

import com.ferreluz.util.ConexionDB;
import com.ferreluz.util.PasswordUtil;
import com.google.gson.Gson;
import com.google.gson.JsonObject;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.HashMap;
import java.util.Map;
import com.ferreluz.model.RegistroDTO;
import com.ferreluz.model.Usuario;
import java.sql.SQLException;

@WebServlet("/auth/*")
public class AuthServlet extends HttpServlet {

    private Gson gson = new Gson();

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        String path = request.getPathInfo();

        if (path == null) {
            response.sendError(HttpServletResponse.SC_NOT_FOUND);
            return;
        }

        switch (path) {
            case "/login":
                handleLogin(request, response);
                break;
            case "/registro":
                handleRegistro(request, response);
                break;
            case "/logout":
                handleLogout(request, response);
                break;
            default:
                response.setStatus(404);
                response.getWriter().write("{\"error\": \"Endpoint no encontrado\"}");
                break;
        }
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String path = request.getPathInfo();
        if ("/session".equals(path)) {
            HttpSession session = request.getSession(false);
            response.setContentType("application/json");
            if (session != null && Boolean.TRUE.equals(session.getAttribute("autenticado"))) {
                Map<String,Object> result = new HashMap<>();
                result.put("isAuthenticated", true);
                result.put("usuario", session.getAttribute("usuario"));
                result.put("rol", session.getAttribute("rol"));
                result.put("nombre", session.getAttribute("nombre"));
                result.put("email", session.getAttribute("email"));
                response.getWriter().write(gson.toJson(result));
            } else {
                response.setStatus(401);
                response.getWriter().write("{\"isAuthenticated\": false}");
            }
        } else {
            response.setStatus(404);
            response.getWriter().write("{\"error\": \"Endpoint no encontrado\"}");
        }
    }


    private void handleLogin(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        try {
            JsonObject jsonData = gson.fromJson(request.getReader(), JsonObject.class);
            String usuario = jsonData.get("usuario").getAsString();
            String password = jsonData.get("password").getAsString();

            try (Connection conn = ConexionDB.obtenerConexion()) {
                String sql = "SELECT id_cuenta, usuario, contraseña, rol FROM cuenta WHERE usuario = ?";
                PreparedStatement stmt = conn.prepareStatement(sql);
                stmt.setString(1, usuario);
                ResultSet rs = stmt.executeQuery();

                if (rs.next()) {
                    String storedHash = rs.getString("contraseña");
                   
                    if (PasswordUtil.verifyPassword(password, storedHash)) {
                        int idCuenta = rs.getInt("id_cuenta");
                        String rol = rs.getString("rol");
                        
                        // Obtener datos adicionales
                        String nombre = obtenerNombre(conn, idCuenta, rol);
                        String email = obtenerEmail(conn, idCuenta, rol);

                        HttpSession session = request.getSession(true);
                        // expira hasta que el usuario cierre sesión
                        session.setMaxInactiveInterval(-1); 

                        // Guardar TODOS los datos en la sesión
                        session.setAttribute("id", idCuenta);
                        session.setAttribute("usuario", usuario);   
                        session.setAttribute("rol", rol);          
                        session.setAttribute("nombre", nombre);    
                        session.setAttribute("email", email);     
                        session.setAttribute("usuarioObj", new Usuario(idCuenta,nombre,email,rol,usuario));
                        session.setAttribute("autenticado", true);

                        // Respuesta de éxito con TODOS los datos
                        Map<String, Object> result = new HashMap<>();
                        result.put("success", true);
                        result.put("message", "Login exitoso");
                        result.put("id", idCuenta);
                        result.put("usuario", usuario);
                        result.put("rol", rol);
                        result.put("nombre", nombre);
                        result.put("email", email);

                        response.getWriter().write(gson.toJson(result));
                    } else {
                        response.setStatus(401);
                        response.getWriter().write("{\"error\": \"Contraseña incorrecta\"}");
                    }
                } else {
                    response.setStatus(404);
                    response.getWriter().write("{\"error\": \"Usuario no encontrado\"}");
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
            response.setStatus(500);
            response.getWriter().write("{\"error\": \"Error del servidor: " + e.getMessage() + "\"}");
        }
    }

    private String obtenerNombre(Connection conn, int idCuenta, String rol) throws SQLException {
        String sql = "";
        if ("cliente".equals(rol)) {
            sql = "SELECT nombre FROM cliente WHERE id_cuenta = ?";
        } else if ("administrador".equals(rol)) {
            sql = "SELECT nombre FROM administrador WHERE id_cuenta = ?";
        } else {
            return null;
        }
        
        try (PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, idCuenta);
            ResultSet rs = stmt.executeQuery();
            if (rs.next()) {
                return rs.getString("nombre");
            }
        }
        return null;
    }

    private String obtenerEmail(Connection conn, int idCuenta, String rol) throws SQLException {
        String sql = "";
        if ("cliente".equals(rol)) {
            sql = "SELECT correo_electronico FROM cliente WHERE id_cuenta = ?";
        } else if ("administrador".equals(rol)) {
            sql = "SELECT correo_electronico FROM administrador WHERE id_cuenta = ?";
        } else {
            return null;
        }
        
        try (PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, idCuenta);
            ResultSet rs = stmt.executeQuery();
            if (rs.next()) {
                return rs.getString("correo_electronico");
            }
        }
        return null;
    }

    private void crearEntidadAsociada(Connection conn, int idCuenta, String nombre, String email, String direccion, String telefono) throws Exception {
        String insertClienteSql = "INSERT INTO cliente (nombre, direccion, telefono, correo_electronico, id_cuenta) VALUES (?, ?, ?, ?, ?)";
        PreparedStatement insertClienteStmt = conn.prepareStatement(insertClienteSql);
        insertClienteStmt.setString(1, nombre);
        insertClienteStmt.setString(2, direccion);
        insertClienteStmt.setString(3, telefono);
        insertClienteStmt.setString(4, email);
        insertClienteStmt.setInt(5, idCuenta);
        insertClienteStmt.executeUpdate();
    }

    private void handleRegistro(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        try {
            // Deserializamos directamente al DTO
            RegistroDTO registro = gson.fromJson(request.getReader(), RegistroDTO.class);
            
            String usuario = registro.usuario;
            String password = registro.password;
            String email = registro.email;
            String nombre = registro.nombre;
            String direccion = registro.direccion;
            String telefono = registro.telefono;

            try (Connection conn = ConexionDB.obtenerConexion()) {
                // Solo verificar por usuario (la tabla cuenta NO tiene email)
                String checkUserSql = "SELECT COUNT(*) FROM cuenta WHERE usuario = ?";
                PreparedStatement checkStmt = conn.prepareStatement(checkUserSql);
                checkStmt.setString(1, usuario);
                ResultSet rs = checkStmt.executeQuery();

                if (rs.next() && rs.getInt(1) > 0) {
                    response.setStatus(400);
                    response.getWriter().write("{\"error\": \"El usuario ya existe\"}");
                    return;
                }

                // 1. Crear entrada en la tabla cuenta
                String hashedPassword = PasswordUtil.hashPassword(password);
                // Solo columnas que EXISTEN en la tabla cuenta
                String insertCuentaSql = "INSERT INTO cuenta (usuario, contraseña, rol, fec_creacion) VALUES (?, ?, 'cliente', NOW())";
                
                PreparedStatement insertStmt = conn.prepareStatement(insertCuentaSql, Statement.RETURN_GENERATED_KEYS);
                insertStmt.setString(1, usuario);
                insertStmt.setString(2, hashedPassword);
                insertStmt.executeUpdate();

                // 2. Obtener el id_cuenta generado
                int idCuenta = -1;
                try (ResultSet generatedKeys = insertStmt.getGeneratedKeys()) {
                    if (generatedKeys.next()) {
                        idCuenta = generatedKeys.getInt(1);
                    }
                }

                if (idCuenta == -1) {
                    throw new RuntimeException("No se pudo obtener el ID de la cuenta generada.");
                }
                
                // 3. Crear entrada en la tabla cliente usando el id_cuenta
                crearEntidadAsociada(conn, idCuenta, nombre, email, direccion, telefono);

                response.setStatus(201);
                response.getWriter().write("{\"success\": true, \"message\": \"Usuario registrado exitosamente\"}");
                
            }
        } catch (Exception e) {
            e.printStackTrace();
            response.setStatus(500);
            response.getWriter().write("{\"error\": \"Error del servidor: " + e.getMessage() + "\"}");
        }
    }

    private void handleLogout(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }

        response.getWriter().write("{\"success\": true, \"message\": \"Sesión cerrada\"}");
    }
}