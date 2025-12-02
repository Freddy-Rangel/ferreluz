//ProductoServlet.java
package com.ferreluz.Controller;

import com.ferreluz.dao.ProductoDAO;
import com.ferreluz.model.Producto;
import com.ferreluz.util.ConexionDB;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;

import javax.servlet.*;
import javax.servlet.http.*;
import javax.servlet.annotation.*;
import java.io.IOException;
import java.io.PrintWriter;
import java.sql.Connection;
import java.sql.SQLException;
import java.util.List;

@WebServlet(name = "ProductoServlet", urlPatterns = {"/productos", "/productos/*"})
public class ProductoServlet extends HttpServlet {
    private ProductoDAO productoDAO;
    private Gson gson;
    
    @Override
    public void init() throws ServletException {
        try {
            Connection connection = ConexionDB.obtenerConexion();
            productoDAO = new ProductoDAO(connection);
            gson = new GsonBuilder().create();
        } catch (SQLException e) {
            throw new ServletException("Error al inicializar ProductoDAO", e);
        }
    }
    
    @Override
protected void doGet(HttpServletRequest request, HttpServletResponse response) 
        throws ServletException, IOException {

    response.setContentType("application/json");
    response.setCharacterEncoding("UTF-8");
    PrintWriter out = response.getWriter();

    try {
        String pathInfo = request.getPathInfo();

        if (pathInfo == null || pathInfo.equals("/")) {
            // Verificar rol en sesión
            HttpSession session = request.getSession(false);
            boolean esAdmin = false;
            if (session != null && session.getAttribute("rol") != null) {
                esAdmin = "administrador".equals(session.getAttribute("rol"));
            }

            List<Producto> productos = esAdmin
                ? productoDAO.obtenerTodosProductosAdmin()   // nuevo método sin filtro activo
                : productoDAO.obtenerTodosProductos();       // método actual con filtro activo

            out.write(gson.toJson(productos));

        } else {
            String[] splits = pathInfo.split("/");
            if (splits.length == 2) {
                int id = Integer.parseInt(splits[1]);
                Producto producto = productoDAO.obtenerProductoPorId(id);

                if (producto != null) {
                    out.write(gson.toJson(producto));
                } else {
                    response.setStatus(HttpServletResponse.SC_NOT_FOUND);
                    out.write("{\"error\": \"Producto no encontrado\"}");
                }
            } else {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                out.write("{\"error\": \"Ruta inválida\"}");
            }
        }
    } catch (NumberFormatException e) {
        response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
        out.write("{\"error\": \"ID inválido\"}");
    } catch (Exception e) {
        response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
        out.write("{\"error\": \"Error interno del servidor: " + e.getMessage() + "\"}");
        e.printStackTrace();
    }
}

    
    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();
        
        try {
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = request.getReader().readLine()) != null) {
                sb.append(line);
            }
            String requestBody = sb.toString();
            
            Producto producto = gson.fromJson(requestBody, Producto.class);
            
            // Mapear campos de compatibilidad
            producto.setIdCategoria(obtenerIdCategoria(producto.getCategoria()));
            
            // Si no hay imagen URL, usar una por defecto basada en categoría
            if (producto.getImagenUrl() == null || producto.getImagenUrl().isEmpty()) {
                producto.setImagenUrl(obtenerImagenPorDefecto(producto.getCategoria()));
            }
            
            boolean exito = productoDAO.crearProducto(producto);
            
            if (exito) {
                response.setStatus(HttpServletResponse.SC_CREATED);
                out.write("{\"mensaje\": \"Producto creado exitosamente\", \"id\": " + producto.getId() + "}");
            } else {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                out.write("{\"error\": \"No se pudo crear el producto\"}");
            }
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            out.write("{\"error\": \"Error interno del servidor: " + e.getMessage() + "\"}");
            e.printStackTrace();
        }
    }
    
    @Override
    protected void doPut(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();
        
        try {
            String pathInfo = request.getPathInfo();
            if (pathInfo != null && pathInfo.split("/").length == 2) {
                int id = Integer.parseInt(pathInfo.split("/")[1]);
                
                StringBuilder sb = new StringBuilder();
                String line;
                while ((line = request.getReader().readLine()) != null) {
                    sb.append(line);
                }
                String requestBody = sb.toString();
                
                Producto producto = gson.fromJson(requestBody, Producto.class);
                producto.setId(id);
                producto.setIdCategoria(obtenerIdCategoria(producto.getCategoria()));
                
                boolean exito = productoDAO.actualizarProducto(producto);
                
                if (exito) {
                    out.write("{\"mensaje\": \"Producto actualizado exitosamente\"}");
                } else {
                    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                    out.write("{\"error\": \"No se pudo actualizar el producto\"}");
                }
            } else {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                out.write("{\"error\": \"ID de producto no especificado\"}");
            }
        } catch (NumberFormatException e) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            out.write("{\"error\": \"ID inválido\"}");
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            out.write("{\"error\": \"Error interno del servidor: " + e.getMessage() + "\"}");
            e.printStackTrace();
        }
    }
    
    @Override
    protected void doDelete(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();
        
        try {
            String pathInfo = request.getPathInfo();
            if (pathInfo != null && pathInfo.split("/").length == 2) {
                int id = Integer.parseInt(pathInfo.split("/")[1]);
                boolean exito = productoDAO.eliminarProducto(id);
                
                if (exito) {
                    out.write("{\"mensaje\": \"Producto eliminado exitosamente\"}");
                } else {
                    response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                    out.write("{\"error\": \"No se pudo eliminar el producto\"}");
                }
            } else {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                out.write("{\"error\": \"ID de producto no especificado\"}");
            }
        } catch (NumberFormatException e) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            out.write("{\"error\": \"ID inválido\"}");
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            out.write("{\"error\": \"Error interno del servidor: " + e.getMessage() + "\"}");
            e.printStackTrace();
        }
    }
    
    private int obtenerIdCategoria(String nombreCategoria) {
        if (nombreCategoria == null) return 1;
        
        switch(nombreCategoria) {
            case "Herramientas Manuales": return 1;
            case "Herramientas Eléctricas": return 2;
            case "Materiales Eléctricos": return 3;
            case "Iluminación": return 4;
            case "Ferretería General": return 5;
            default: return 1;
        }
    }
    
    private String obtenerImagenPorDefecto(String categoria) {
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