// Usuario.java
package com.ferreluz.model;

public class Usuario {
    private int id;
    private String nombre;
    private String email;
    private String rol;
    private String usuario;
    
    // Constructores
    public Usuario() {}
    
    public Usuario(int id, String nombre, String email, String rol, String usuario) {
        this.id = id;
        this.nombre = nombre;
        this.email = email;
        this.rol = rol;
        this.usuario = usuario;
    }
    
    // Getters y Setters
    public int getId() { 
        return id; 
    }
    public void setId(int id) { 
        this.id = id; 
    }
    
    public String getNombre() { 
        return nombre; 
    }
    public void setNombre(String nombre) { 
        this.nombre = nombre; 
    }
    
    public String getEmail() { 
        return email; 
    }
    public void setEmail(String email) { 
        this.email = email; 
    }
    
    public String getRol() { 
        return rol; 
    }
    public void setRol(String rol) { 
        this.rol = rol; 
    }
    
    public String getUsuario() { 
        return usuario; 
    }
    public void setUsuario(String usuario) { 
        this.usuario = usuario; 
    }
}