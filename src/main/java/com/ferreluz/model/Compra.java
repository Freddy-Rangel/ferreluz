package com.ferreluz.model;

import java.math.BigDecimal;
import java.util.Date;
import java.util.List;

public class Compra {
    private int idCompra;
    private Date fecha;
    private BigDecimal total;
    private int idCliente;
    private List<DetalleCompra> detalles;

    // Constructores
    public Compra() {}

    public Compra(int idCompra, Date fecha, BigDecimal total, int idCliente) {
        this.idCompra = idCompra;
        this.fecha = fecha;
        this.total = total;
        this.idCliente = idCliente;
    }

    // Getters y Setters
    public int getIdCompra() { return idCompra; }
    public void setIdCompra(int idCompra) { this.idCompra = idCompra; }

    public Date getFecha() { return fecha; }
    public void setFecha(Date fecha) { this.fecha = fecha; }

    public BigDecimal getTotal() { return total; }
    public void setTotal(BigDecimal total) { this.total = total; }

    public int getIdCliente() { return idCliente; }
    public void setIdCliente(int idCliente) { this.idCliente = idCliente; }

    public List<DetalleCompra> getDetalles() { return detalles; }
    public void setDetalles(List<DetalleCompra> detalles) { this.detalles = detalles; }
}