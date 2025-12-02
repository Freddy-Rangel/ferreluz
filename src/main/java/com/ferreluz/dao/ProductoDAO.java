// ProductoDAO.java
package com.ferreluz.dao;

import com.ferreluz.model.Producto;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class ProductoDAO {
    private Connection connection;
    
    public ProductoDAO(Connection connection) {
        this.connection = connection;
    }
    
    public List<Producto> obtenerTodosProductos() throws SQLException {
        List<Producto> productos = new ArrayList<>();
        String sql = "SELECT p.*, c.nombre as nombre_categoria FROM producto p " +
                    "LEFT JOIN categoria c ON p.id_categoria = c.id_categoria " +
                    "WHERE p.activo = 1 " +
                    "ORDER BY p.id_producto DESC";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            
            while (rs.next()) {
                Producto producto = mapearProducto(rs);
                productos.add(producto);
            }
        }
        return productos;
    }
    
    public Producto obtenerProductoPorId(int id) throws SQLException {
        String sql = "SELECT p.*, c.nombre as nombre_categoria FROM producto p " +
                    "LEFT JOIN categoria c ON p.id_categoria = c.id_categoria " +
                    "WHERE p.id_producto = ? AND p.activo = 1";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setInt(1, id);
            ResultSet rs = stmt.executeQuery();
            
            if (rs.next()) {
                return mapearProducto(rs);
            }
        }
        return null;
    }
    
    public boolean crearProducto(Producto producto) throws SQLException {
        String sql = "INSERT INTO producto (nombre, descripcion, precio, stock, id_categoria, " +
                    "imagen_url, nombre_imagen, color, material, marca, peso_kg, dimensiones, " +
                    "garantia_meses, codigo_barras) " +
                    "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            stmt.setString(1, producto.getNombre());
            stmt.setString(2, producto.getDescripcion());
            stmt.setBigDecimal(3, producto.getPrecio());
            stmt.setBigDecimal(4, new java.math.BigDecimal(producto.getCantidad()));
            stmt.setInt(5, producto.getIdCategoria());
            stmt.setString(6, producto.getImagenUrl());
            stmt.setString(7, producto.getNombreImagen());
            stmt.setString(8, producto.getColor());
            stmt.setString(9, producto.getMaterial());
            stmt.setString(10, producto.getMarca());
            stmt.setBigDecimal(11, producto.getPesoKg());
            stmt.setString(12, producto.getDimensiones());
            stmt.setInt(13, producto.getGarantiaMeses());
            stmt.setString(14, producto.getCodigoBarras());
            
            int affectedRows = stmt.executeUpdate();
            
            if (affectedRows > 0) {
                try (ResultSet generatedKeys = stmt.getGeneratedKeys()) {
                    if (generatedKeys.next()) {
                        producto.setId(generatedKeys.getInt(1));
                    }
                }
                return true;
            }
            return false;
        }
    }
    
    public boolean actualizarProducto(Producto producto) throws SQLException {
        String sql = "UPDATE producto SET nombre=?, descripcion=?, precio=?, stock=?, id_categoria=?, " +
                    "imagen_url=?, nombre_imagen=?, color=?, material=?, marca=?, peso_kg=?, dimensiones=?, " +
                    "garantia_meses=?, codigo_barras=? WHERE id_producto=?";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setString(1, producto.getNombre());
            stmt.setString(2, producto.getDescripcion());
            stmt.setBigDecimal(3, producto.getPrecio());
            stmt.setBigDecimal(4, new java.math.BigDecimal(producto.getCantidad()));
            stmt.setInt(5, producto.getIdCategoria());
            stmt.setString(6, producto.getImagenUrl());
            stmt.setString(7, producto.getNombreImagen());
            stmt.setString(8, producto.getColor());
            stmt.setString(9, producto.getMaterial());
            stmt.setString(10, producto.getMarca());
            stmt.setBigDecimal(11, producto.getPesoKg());
            stmt.setString(12, producto.getDimensiones());
            stmt.setInt(13, producto.getGarantiaMeses());
            stmt.setString(14, producto.getCodigoBarras());
            stmt.setInt(15, producto.getId());
            
            return stmt.executeUpdate() > 0;
        }
    }
    
    public boolean eliminarProducto(int id) throws SQLException {
        String sql = "UPDATE producto SET activo = 0 WHERE id_producto = ?";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setInt(1, id);
            return stmt.executeUpdate() > 0;
        }
    }
    
    private Producto mapearProducto(ResultSet rs) throws SQLException {
        Producto producto = new Producto();
        producto.setId(rs.getInt("id_producto"));
        producto.setNombre(rs.getString("nombre"));
        producto.setDescripcion(rs.getString("descripcion"));
        producto.setPrecio(rs.getBigDecimal("precio"));
        producto.setCantidad(rs.getBigDecimal("stock").intValue());
        producto.setImagenUrl(rs.getString("imagen_url"));
        producto.setNombreImagen(rs.getString("nombre_imagen"));
        producto.setColor(rs.getString("color"));
        producto.setMaterial(rs.getString("material"));
        producto.setMarca(rs.getString("marca"));
        producto.setPesoKg(rs.getBigDecimal("peso_kg"));
        producto.setDimensiones(rs.getString("dimensiones"));
        producto.setGarantiaMeses(rs.getInt("garantia_meses"));
        producto.setCodigoBarras(rs.getString("codigo_barras"));
        producto.setActivo(rs.getBoolean("activo"));
        
        producto.setCategoria(rs.getString("nombre_categoria"));
        producto.setCodigo(rs.getString("codigo_barras") != null ? 
                          rs.getString("codigo_barras") : "PROD-" + rs.getInt("id_producto"));
        
        return producto;
    }
    public List<Producto> obtenerTodosProductosAdmin() throws SQLException {
    List<Producto> productos = new ArrayList<>();
    String sql = "SELECT p.*, c.nombre as nombre_categoria FROM producto p " +
                 "LEFT JOIN categoria c ON p.id_categoria = c.id_categoria " +
                 "ORDER BY p.id_producto DESC";

    try (PreparedStatement stmt = connection.prepareStatement(sql);
         ResultSet rs = stmt.executeQuery()) {
        while (rs.next()) {
            productos.add(mapearProducto(rs));
        }
    }
    return productos;
}
}