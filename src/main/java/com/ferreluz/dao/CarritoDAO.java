package com.ferreluz.dao;

import com.ferreluz.model.CarritoItem;
import com.ferreluz.model.Producto;
import com.ferreluz.util.ConexionDB;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class CarritoDAO {
    private Connection connection;

    public CarritoDAO(Connection connection) {
        this.connection = connection;
    }

    public List<CarritoItem> obtenerCarritoPorCliente(int idCliente) throws SQLException {
        List<CarritoItem> carrito = new ArrayList<>();
        String sql = "SELECT c.id_carrito, c.cantidad, p.*, cat.nombre as categoria_nombre " +
                    "FROM carrito c " +
                    "JOIN producto p ON c.id_producto = p.id_producto " +
                    "JOIN categoria cat ON p.id_categoria = cat.id_categoria " +
                    "WHERE c.id_cliente = ? AND c.activo = 1 " +
                    "ORDER BY c.fecha_agregado DESC";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setInt(1, idCliente);
            ResultSet rs = stmt.executeQuery();
            
            while (rs.next()) {
                Producto producto = mapearProducto(rs);
                CarritoItem item = new CarritoItem(producto, rs.getInt("cantidad"));
                carrito.add(item);
            }
        }
        return carrito;
    }

    public void agregarProductoAlCarrito(int idCliente, int idProducto, int cantidad) throws SQLException {
        String sql = "INSERT INTO carrito (id_cliente, id_producto, cantidad) VALUES (?, ?, ?) " +
                    "ON DUPLICATE KEY UPDATE cantidad = cantidad + VALUES(cantidad)";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setInt(1, idCliente);
            stmt.setInt(2, idProducto);
            stmt.setInt(3, cantidad);
            stmt.executeUpdate();
        }
    }

    public void actualizarCantidad(int idCliente, int idProducto, int cantidad) throws SQLException {
        if (cantidad <= 0) {
            eliminarProductoDelCarrito(idCliente, idProducto);
            return;
        }
        
        String sql = "UPDATE carrito SET cantidad = ? WHERE id_cliente = ? AND id_producto = ?";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setInt(1, cantidad);
            stmt.setInt(2, idCliente);
            stmt.setInt(3, idProducto);
            stmt.executeUpdate();
        }
    }

    public void eliminarProductoDelCarrito(int idCliente, int idProducto) throws SQLException {
        String sql = "DELETE FROM carrito WHERE id_cliente = ? AND id_producto = ?";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setInt(1, idCliente);
            stmt.setInt(2, idProducto);
            stmt.executeUpdate();
        }
    }

    public void vaciarCarrito(int idCliente) throws SQLException {
        String sql = "DELETE FROM carrito WHERE id_cliente = ?";
        
        try (PreparedStatement stmt = connection.prepareStatement(sql)) {
            stmt.setInt(1, idCliente);
            stmt.executeUpdate();
        }
    }

    private Producto mapearProducto(ResultSet rs) throws SQLException {
        Producto producto = new Producto();
        producto.setId(rs.getInt("id_producto"));
        producto.setNombre(rs.getString("nombre"));
        producto.setDescripcion(rs.getString("descripcion"));
        producto.setPrecio(rs.getBigDecimal("precio"));
        producto.setCantidad(rs.getInt("stock")); // stock disponible
        producto.setCategoria(rs.getString("categoria_nombre"));
        producto.setCodigo(rs.getString("codigo_barras"));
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
        return producto;
    }
}