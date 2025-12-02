// UsuarioDAO.java
package com.ferreluz.dao;

import com.ferreluz.model.Usuario;

import java.sql.*;

public class UsuarioDAO {
    private Connection connection;
    
    public UsuarioDAO(Connection connection) {
        this.connection = connection;
    }
    
    public Usuario autenticarUsuario(String usuario, String contraseña) throws SQLException {
        String sql = "SELECT u.id_usuario, u.nombre, u.email, u.rol, c.usuario, c.contraseña " +
                    "FROM cuenta c " +
                    "LEFT JOIN administrador a ON c.id_cuenta = a.id_cuenta " +
                    "LEFT JOIN cliente cl ON c.id_cuenta = cl.id_cuenta " +
                    "LEFT JOIN (" +
                    "    SELECT id_admin as id_usuario, nombre, correo_electronico as email, 'administrador' as rol, id_cuenta " +
                    "    FROM administrador " +
                    "    UNION ALL " +
                    "    SELECT id_cliente as id_usuario, nombre, correo_electronico as email, 'cliente' as rol, id_cuenta " +
                    "    FROM cliente" +
                    ") u ON c.id_cuenta = u.id_cuenta " +
                    "WHERE c.usuario = ? AND c.contraseña = ? AND c.id_cuenta IS NOT NULL";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setString(1, usuario);
            stmt.setString(2, contraseña); // En un sistema real, la contraseña debería estar hasheada
            
            ResultSet rs = stmt.executeQuery();
            
            if (rs.next()) {
                Usuario usuarioObj = new Usuario();
                usuarioObj.setId(rs.getInt("id_usuario"));
                usuarioObj.setNombre(rs.getString("nombre"));
                usuarioObj.setEmail(rs.getString("email"));
                usuarioObj.setRol(rs.getString("rol"));
                usuarioObj.setUsuario(rs.getString("usuario"));
                return usuarioObj;
            }
        }
        return null;
    }
}