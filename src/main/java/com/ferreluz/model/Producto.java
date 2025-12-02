//Producto.java
package com.ferreluz.model;

import java.math.BigDecimal;

public class Producto {
    private int id;
    private String nombre;
    private String descripcion;
    private BigDecimal precio;
    private int cantidad;
    private String categoria;
    private String codigo;
    private int idCategoria;
    private String imagenUrl;
    private String nombreImagen;
    private String color;
    private String material;
    private String marca;
    private BigDecimal pesoKg;
    private String dimensiones;
    private int garantiaMeses;
    private String codigoBarras;
    private boolean activo;
    
    // Constructores
    public Producto() {}
    
    public Producto(int id, String nombre, String descripcion, BigDecimal precio, 
                   int cantidad, String categoria, String codigo, int idCategoria,
                   String imagenUrl, String nombreImagen, String color, String material, String marca) {
        this.id = id;
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.precio = precio;
        this.cantidad = cantidad;
        this.categoria = categoria;
        this.codigo = codigo;
        this.idCategoria = idCategoria;
        this.imagenUrl = imagenUrl;
        this.nombreImagen = nombreImagen;
        this.color = color;
        this.material = material;
        this.marca = marca;
        this.activo = true;
    }
    
    // Getters y Setters
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }
    
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }

    public BigDecimal getPrecio() { return precio; }
    public void setPrecio(BigDecimal precio) { this.precio = precio; }

    public int getCantidad() { return cantidad; }
    public void setCantidad(int cantidad) { this.cantidad = cantidad; }

    public String getCategoria() { return categoria; }
    public void setCategoria(String categoria) { this.categoria = categoria; }

    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }

    public int getIdCategoria() { return idCategoria; }
    public void setIdCategoria(int idCategoria) { this.idCategoria = idCategoria; }

    public String getImagenUrl() { 
        if (imagenUrl != null && !imagenUrl.isEmpty()) {
            return imagenUrl;
        }
        // Si no hay imagen específica, usar la basada en categoría
        return obtenerImagenPorCategoria(categoria);
    }
    public void setImagenUrl(String imagenUrl) { this.imagenUrl = imagenUrl; }
    
    public String getNombreImagen() { return nombreImagen; }
    public void setNombreImagen(String nombreImagen) { this.nombreImagen = nombreImagen; }
    
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    
    public String getMaterial() { return material; }
    public void setMaterial(String material) { this.material = material; }
    
    public String getMarca() { return marca; }
    public void setMarca(String marca) { this.marca = marca; }
    
    public BigDecimal getPesoKg() { return pesoKg; }
    public void setPesoKg(BigDecimal pesoKg) { this.pesoKg = pesoKg; }
    
    public String getDimensiones() { return dimensiones; }
    public void setDimensiones(String dimensiones) { this.dimensiones = dimensiones; }
    
    public int getGarantiaMeses() { return garantiaMeses; }
    public void setGarantiaMeses(int garantiaMeses) { this.garantiaMeses = garantiaMeses; }
    
    public String getCodigoBarras() { return codigoBarras; }
    public void setCodigoBarras(String codigoBarras) { this.codigoBarras = codigoBarras; }
    
    public boolean isActivo() { return activo; }
    public void setActivo(boolean activo) { this.activo = activo; }
    
    // Métodos de compatibilidad
    public String getMoneda() { return "COP"; }
    
    public String getTamaño() { 
        return dimensiones != null ? dimensiones : "No especificado"; 
    }
    
    public String getMateriales() { 
        return material != null ? material : "No especificado"; 
    }
    
    public int getGarantiaDias() { 
        return garantiaMeses * 30;
    }
    
    private String obtenerImagenPorCategoria(String categoria) {
        if (categoria == null) return "/assets/imagenes/default-product.jpg";
        
        switch(categoria) {
            case "Herramientas Manuales":
                return "/assets/imagenes/destornillador.webp";
            case "Herramientas Eléctricas":
                return "/assets/imagenes/atirnillador.jpeg";
            case "Materiales Eléctricos":
                return "/assets/imagenes/cable.jpg";
            case "Iluminación":
                return "/assets/imagenes/lux.jpeg";
            case "Ferretería General":
                return "/assets/imagenes/candado.jpeg";
            default:
                return "/assets/imagenes/default-product.jpg";
        }
    }
}