package com.ferreluz.model;

import com.google.gson.annotations.SerializedName;

/**
 * Modelo simple para recibir datos de registro
 * Gson mapea automáticamente los campos del JSON a este objeto
 */
public class RegistroDTO {
    public String nombre;
    public String email;
    public String telefono;
    public String direccion;
    public String usuario;
    @SerializedName(value = "password", alternate = {"contraseña"})
    public String password;
    // Constructor vacío (requerido por Gson)
    public RegistroDTO() {}
    
    @Override
    public String toString() {
        return "RegistroDTO{" +
                "nombre='" + nombre + '\'' +
                ", email='" + email + '\'' +
                ", telefono='" + telefono + '\'' +
                ", usuario='" + usuario + '\'' +
                '}';
    }
}