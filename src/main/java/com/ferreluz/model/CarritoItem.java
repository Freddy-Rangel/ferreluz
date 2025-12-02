package com.ferreluz.model;

import java.math.BigDecimal;

public class CarritoItem {
    private Producto producto;
    private int cantidad;

    public CarritoItem() {}

    public CarritoItem(Producto producto, int cantidad) {
        this.producto = producto;
        this.cantidad = cantidad;
    }

    // Getters y Setters
    public Producto getProducto() { return producto; }
    public void setProducto(Producto producto) { this.producto = producto; }
    
    public int getCantidad() { return cantidad; }
    public void setCantidad(int cantidad) { this.cantidad = cantidad; }
    
    public BigDecimal getSubtotal() {
        if (producto != null && producto.getPrecio() != null) {
            return producto.getPrecio().multiply(BigDecimal.valueOf(cantidad));
        }
        return BigDecimal.ZERO;
    }
    
    // Método para verificar si es el mismo producto
    public boolean esMismoProducto(Producto otroProducto) {
        return this.producto != null && otroProducto != null && 
               this.producto.getId() == otroProducto.getId();
    }
}