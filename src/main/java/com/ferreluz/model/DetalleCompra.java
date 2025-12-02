package com.ferreluz.model;

import java.math.BigDecimal;

public class DetalleCompra {
    private int idDetalleCompra;
    private BigDecimal cantidad;
    private BigDecimal subtotal;
    private int idProducto;
    private int idCompra;
    private String metodoPago;
    private Producto producto;

    // Constructores
    public DetalleCompra() {}

    public DetalleCompra(int idDetalleCompra, BigDecimal cantidad, BigDecimal subtotal, 
                        int idProducto, int idCompra, String metodoPago) {
        this.idDetalleCompra = idDetalleCompra;
        this.cantidad = cantidad;
        this.subtotal = subtotal;
        this.idProducto = idProducto;
        this.idCompra = idCompra;
        this.metodoPago = metodoPago;
    }

    // Getters y Setters
    public int getIdDetalleCompra() { return idDetalleCompra; }
    public void setIdDetalleCompra(int idDetalleCompra) { this.idDetalleCompra = idDetalleCompra; }

    public BigDecimal getCantidad() { return cantidad; }
    public void setCantidad(BigDecimal cantidad) { this.cantidad = cantidad; }

    public BigDecimal getSubtotal() { return subtotal; }
    public void setSubtotal(BigDecimal subtotal) { this.subtotal = subtotal; }

    public int getIdProducto() { return idProducto; }
    public void setIdProducto(int idProducto) { this.idProducto = idProducto; }

    public int getIdCompra() { return idCompra; }
    public void setIdCompra(int idCompra) { this.idCompra = idCompra; }

    public String getMetodoPago() { return metodoPago; }
    public void setMetodoPago(String metodoPago) { this.metodoPago = metodoPago; }

    public Producto getProducto() { return producto; }
    public void setProducto(Producto producto) { this.producto = producto; }
}