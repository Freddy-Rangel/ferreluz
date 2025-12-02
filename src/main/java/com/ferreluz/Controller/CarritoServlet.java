package com.ferreluz.Controller;

import com.ferreluz.dao.CarritoDAO;
import com.ferreluz.dao.ProductoDAO;
import com.ferreluz.model.CarritoItem;
import com.ferreluz.model.Usuario;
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

@WebServlet(name = "CarritoServlet", urlPatterns = {"/carrito", "/carrito/*"})
public class CarritoServlet extends HttpServlet {
    private ProductoDAO productoDAO;
    private CarritoDAO carritoDAO;
    private Gson gson;

    @Override
    public void init() throws ServletException {
        try {
            Connection connection = ConexionDB.obtenerConexion();
            productoDAO = new ProductoDAO(connection);
            carritoDAO = new CarritoDAO(connection);
            gson = new GsonBuilder().setPrettyPrinting().create();
            System.out.println("CarritoServlet inicializado correctamente");
        } catch (SQLException e) {
            throw new ServletException("Error al inicializar DAOs", e);
        }
    }

    /**
     * Obtiene el id del cliente desde la sesión usando usuarioObj.
     */
    private int obtenerIdCliente(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null && Boolean.TRUE.equals(session.getAttribute("autenticado"))) {
            Usuario user = (Usuario) session.getAttribute("usuarioObj");
            if (user != null) {
                System.out.println("Usuario autenticado en sesión: " + user.getUsuario() + " con id=" + user.getId());
                return user.getId();
            } else {
                System.out.println("usuarioObj no encontrado en sesión");
            }
        } else {
            System.out.println("Sesión no válida o no autenticada");
        }
        return -1;
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        try {
            int idCliente = obtenerIdCliente(request);
            if (idCliente == -1) {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                out.write("{\"error\": \"Usuario no autenticado\"}");
                return;
            }

            List<CarritoItem> carrito = carritoDAO.obtenerCarritoPorCliente(idCliente);
            System.out.println("Carrito cargado para cliente id=" + idCliente + " con " + carrito.size() + " items");
            out.write(gson.toJson(carrito));

        } catch (SQLException e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            out.write("{\"error\": \"Error al cargar el carrito\"}");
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
            int idCliente = obtenerIdCliente(request);
            if (idCliente == -1) {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                out.write("{\"error\": \"Usuario no autenticado\"}");
                return;
            }

            String productoIdStr = request.getParameter("productoId");
            String cantidadStr = request.getParameter("cantidad");

            if (productoIdStr != null && cantidadStr != null) {
                int productoId = Integer.parseInt(productoIdStr);
                int cantidad = Integer.parseInt(cantidadStr);

                if (productoDAO.obtenerProductoPorId(productoId) != null) {
                    carritoDAO.agregarProductoAlCarrito(idCliente, productoId, cantidad);
                    List<CarritoItem> carrito = carritoDAO.obtenerCarritoPorCliente(idCliente);
                    System.out.println("Producto " + productoId + " agregado al carrito de cliente id=" + idCliente);
                    out.write("{\"mensaje\": \"Producto agregado al carrito\", \"totalItems\": " + carrito.size() + "}");
                } else {
                    response.setStatus(HttpServletResponse.SC_NOT_FOUND);
                    out.write("{\"error\": \"Producto no encontrado\"}");
                }
            } else {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                out.write("{\"error\": \"Parámetros productoId y cantidad son requeridos\"}");
            }

        } catch (NumberFormatException e) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            out.write("{\"error\": \"Parámetros numéricos inválidos\"}");
        } catch (SQLException e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            out.write("{\"error\": \"Error al agregar producto al carrito\"}");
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
            int idCliente = obtenerIdCliente(request);
            if (idCliente == -1) {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                out.write("{\"error\": \"Usuario no autenticado\"}");
                return;
            }

            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = request.getReader().readLine()) != null) {
                sb.append(line);
            }
            String body = sb.toString();

            String productoIdStr = extractValue(body, "productoId");
            String cantidadStr = extractValue(body, "cantidad");

            if (productoIdStr != null && cantidadStr != null) {
                int productoId = Integer.parseInt(productoIdStr);
                int cantidad = Integer.parseInt(cantidadStr);

                carritoDAO.actualizarCantidad(idCliente, productoId, cantidad);
                System.out.println("Cantidad actualizada para producto " + productoId + " en carrito de cliente id=" + idCliente);
                out.write("{\"mensaje\": \"Cantidad actualizada\"}");

            } else {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                out.write("{\"error\": \"Parámetros productoId y cantidad son requeridos\"}");
            }

        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            out.write("{\"error\": \"Error al actualizar el carrito\"}");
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
            int idCliente = obtenerIdCliente(request);
            if (idCliente == -1) {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                out.write("{\"error\": \"Usuario no autenticado\"}");
                return;
            }

            String pathInfo = request.getPathInfo();

            if (pathInfo != null) {
                if (pathInfo.equals("/vaciar")) {
                    carritoDAO.vaciarCarrito(idCliente);
                    System.out.println("Carrito vaciado para cliente id=" + idCliente);
                    out.write("{\"mensaje\": \"Carrito vaciado\"}");
                } else {
                    String[] splits = pathInfo.split("/");
                    if (splits.length == 2) {
                        int productoId = Integer.parseInt(splits[1]);
                        carritoDAO.eliminarProductoDelCarrito(idCliente, productoId);
                        System.out.println("Producto " + productoId + " eliminado del carrito de cliente id=" + idCliente);
                        out.write("{\"mensaje\": \"Producto eliminado del carrito\"}");
                    } else {
                        response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                        out.write("{\"error\": \"Ruta inválida\"}");
                    }
                }
            } else {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                out.write("{\"error\": \"Acción no especificada\"}");
            }
        } catch (NumberFormatException e) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            out.write("{\"error\": \"ID de producto inválido\"}");
        } catch (SQLException e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            out.write("{\"error\": \"Error interno del servidor\"}");
            e.printStackTrace();
        }
    }

    private String extractValue(String json, String key) {
        String search = "\"" + key + "\":";
        int start = json.indexOf(search);
        if (start == -1) return null;

        start += search.length();
        int end = json.indexOf(",", start);
        if (end == -1) end = json.indexOf("}", start);

        if (end == -1) return null;

        String value = json.substring(start, end).trim();
        if (value.startsWith("\"") && value.endsWith("\"")) {
            value = value.substring(1, value.length() - 1);
        }
        return value;
    }
}
