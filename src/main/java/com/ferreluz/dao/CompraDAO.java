package com.ferreluz.dao;

import com.ferreluz.model.Compra;
import com.ferreluz.model.DetalleCompra;
import com.ferreluz.model.CarritoItem;
import com.ferreluz.model.Producto;
import com.ferreluz.util.ConexionDB;
import java.sql.*;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class CompraDAO {
    
    public int crearCompra(Compra compra, List<CarritoItem> itemsCarrito) throws SQLException {
    Connection conn = null;
    PreparedStatement stmtCompra = null;
    PreparedStatement stmtDetalle = null;
    PreparedStatement stmtUpdateStock = null;
    ResultSet generatedKeys = null;
    
    try {
        conn = ConexionDB.obtenerConexion();
        conn.setAutoCommit(false);
        
        // 1. Insertar en tabla compra
        String sqlCompra = "INSERT INTO compra (fecha, total, id_cliente) VALUES (NOW(), ?, ?)";
        stmtCompra = conn.prepareStatement(sqlCompra, Statement.RETURN_GENERATED_KEYS);
        stmtCompra.setBigDecimal(1, compra.getTotal());
        stmtCompra.setInt(2, compra.getIdCliente());
        stmtCompra.executeUpdate();
        
        // Obtener el ID de la compra generada
        generatedKeys = stmtCompra.getGeneratedKeys();
        int idCompra = 0;
        if (generatedKeys.next()) {
            idCompra = generatedKeys.getInt(1);
        }
        
        // 2. Insertar detalles de compra y actualizar stock
        String sqlDetalle = "INSERT INTO detalle_compra (cantidad, subtotal, id_producto, id_compra, metodo_pago) VALUES (?, ?, ?, ?, ?)";
        String sqlUpdateStock = "UPDATE producto SET stock = stock - ? WHERE id_producto = ?";
        
        stmtDetalle = conn.prepareStatement(sqlDetalle);
        stmtUpdateStock = conn.prepareStatement(sqlUpdateStock);
        
        for (CarritoItem item : itemsCarrito) {
            BigDecimal subtotal = item.getSubtotal();
            
            // Insertar detalle
            stmtDetalle.setBigDecimal(1, BigDecimal.valueOf(item.getCantidad()));
            stmtDetalle.setBigDecimal(2, subtotal);
            stmtDetalle.setInt(3, item.getProducto().getId()); // Usar getId() en lugar de getIdProducto()
            stmtDetalle.setInt(4, idCompra);
            stmtDetalle.setString(5, "Transferencia");
            stmtDetalle.addBatch();
            
            // Actualizar stock
            stmtUpdateStock.setBigDecimal(1, BigDecimal.valueOf(item.getCantidad()));
            stmtUpdateStock.setInt(2, item.getProducto().getId()); // Usar getId() en lugar de getIdProducto()
            stmtUpdateStock.addBatch();
        }
        
        stmtDetalle.executeBatch();
        stmtUpdateStock.executeBatch();
        
        conn.commit();
        return idCompra;
        
    } catch (SQLException e) {
        if (conn != null) {
            conn.rollback();
        }
        throw e;
    } finally {
        if (generatedKeys != null) generatedKeys.close();
        if (stmtCompra != null) stmtCompra.close();
        if (stmtDetalle != null) stmtDetalle.close();
        if (stmtUpdateStock != null) stmtUpdateStock.close();
        if (conn != null) conn.close();
    }
}
    
    public List<Compra> obtenerComprasPorCliente(int idCliente) throws SQLException {
        List<Compra> compras = new ArrayList<>();
        String sql = "SELECT c.id_compra, c.fecha, c.total FROM compra c WHERE c.id_cliente = ? ORDER BY c.fecha DESC";
        
        try (Connection conn = ConexionDB.obtenerConexion();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setInt(1, idCliente);
            ResultSet rs = stmt.executeQuery();
            
            while (rs.next()) {
                Compra compra = new Compra();
                compra.setIdCompra(rs.getInt("id_compra"));
                compra.setFecha(rs.getTimestamp("fecha"));
                compra.setTotal(rs.getBigDecimal("total"));
                compra.setIdCliente(idCliente);
                
                // Obtener detalles de la compra
                compra.setDetalles(obtenerDetallesCompra(compra.getIdCompra()));
                
                compras.add(compra);
            }
        }
        return compras;
    }
    
   private List<DetalleCompra> obtenerDetallesCompra(int idCompra) throws SQLException {
    List<DetalleCompra> detalles = new ArrayList<>();
    String sql = "SELECT dc.*, p.nombre, p.precio, p.imagen_url, p.descripcion " +
                "FROM detalle_compra dc " +
                "INNER JOIN producto p ON dc.id_producto = p.id_producto " +
                "WHERE dc.id_compra = ?";
    
    try (Connection conn = ConexionDB.obtenerConexion();
         PreparedStatement stmt = conn.prepareStatement(sql)) {
        
        stmt.setInt(1, idCompra);
        ResultSet rs = stmt.executeQuery();
        
        while (rs.next()) {
            DetalleCompra detalle = new DetalleCompra();
            detalle.setIdDetalleCompra(rs.getInt("id_detalle_compra"));
            detalle.setCantidad(rs.getBigDecimal("cantidad"));
            detalle.setSubtotal(rs.getBigDecimal("subtotal"));
            detalle.setIdProducto(rs.getInt("id_producto"));
            detalle.setIdCompra(rs.getInt("id_compra"));
            detalle.setMetodoPago(rs.getString("metodo_pago"));
            
            // Crear objeto Producto para el detalle
            Producto producto = new Producto();
            producto.setId(rs.getInt("id_producto")); // Usar setId()
            producto.setNombre(rs.getString("nombre"));
            producto.setPrecio(rs.getBigDecimal("precio"));
            producto.setImagenUrl(rs.getString("imagen_url"));
            producto.setDescripcion(rs.getString("descripcion"));
            detalle.setProducto(producto);
            
            detalles.add(detalle);
        }
    }
    return detalles;
}
    
    public Compra obtenerCompraPorId(int idCompra) throws SQLException {
        String sql = "SELECT c.id_compra, c.fecha, c.total, c.id_cliente FROM compra c WHERE c.id_compra = ?";
        
        try (Connection conn = ConexionDB.obtenerConexion();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setInt(1, idCompra);
            ResultSet rs = stmt.executeQuery();
            
            if (rs.next()) {
                Compra compra = new Compra();
                compra.setIdCompra(rs.getInt("id_compra"));
                compra.setFecha(rs.getTimestamp("fecha"));
                compra.setTotal(rs.getBigDecimal("total"));
                compra.setIdCliente(rs.getInt("id_cliente"));
                compra.setDetalles(obtenerDetallesCompra(idCompra));
                
                return compra;
            }
        }
        return null;
    }
}