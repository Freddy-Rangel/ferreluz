package com.ferreluz.Controller;

import com.ferreluz.dao.CompraDAO;
import com.ferreluz.model.Compra;
import com.ferreluz.model.CarritoItem;
import com.ferreluz.model.Producto;
import com.ferreluz.model.Usuario;
import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;

import javax.servlet.*;
import javax.servlet.http.*;
import javax.servlet.annotation.*;
import java.io.IOException;
import java.lang.reflect.Type;
import java.math.BigDecimal;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@WebServlet("/compras/*")
public class CompraServlet extends HttpServlet {
    private CompraDAO compraDAO;
    private Gson gson;

    @Override
    public void init() throws ServletException {
        compraDAO = new CompraDAO();
        gson = new Gson();
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        try {
            // Verificar autenticación usando la sesión del servidor
            HttpSession session = request.getSession(false);
            if (session == null || session.getAttribute("usuarioObj") == null || session.getAttribute("autenticado") == null) {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                response.getWriter().write("{\"error\": \"Debe iniciar sesión\"}");
                return;
            }

            // Obtener usuario de la sesión
            Usuario usuario = (Usuario) session.getAttribute("usuarioObj");

            // Leer datos del carrito desde el cuerpo de la petición
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = request.getReader().readLine()) != null) {
                sb.append(line);
            }
            String requestBody = sb.toString();

            System.out.println("Datos recibidos para compra: " + requestBody);

            // Parsear JSON
            Type type = new TypeToken<Map<String, Object>>(){}.getType();
            Map<String, Object> datos = gson.fromJson(requestBody, type);

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> itemsCarritoData = (List<Map<String, Object>>) datos.get("carrito");

            List<CarritoItem> itemsCarrito = new ArrayList<>();
            BigDecimal totalCalculado = BigDecimal.ZERO;

            for (Map<String, Object> itemData : itemsCarritoData) {
                Map<String, Object> productoData = (Map<String, Object>) itemData.get("producto");
                Producto producto = new Producto();

                Object idObj = productoData.get("id");
                Object precioObj = productoData.get("precio");
                Object stockObj = productoData.get("cantidad");

                if (idObj == null) {
                    throw new IllegalArgumentException("El producto no tiene ID");
                }

                producto.setId(((Double) idObj).intValue());
                producto.setNombre((String) productoData.get("nombre"));
                producto.setPrecio(new BigDecimal(precioObj.toString()));

                if (stockObj != null) {
                    if (stockObj instanceof Double) {
                        producto.setCantidad(((Double) stockObj).intValue());
                    } else if (stockObj instanceof Integer) {
                        producto.setCantidad((Integer) stockObj);
                    } else {
                        producto.setCantidad(Integer.parseInt(stockObj.toString()));
                    }
                }

                if (productoData.get("categoria") != null) {
                    producto.setCategoria((String) productoData.get("categoria"));
                }
                if (productoData.get("imagenUrl") != null) {
                    producto.setImagenUrl((String) productoData.get("imagenUrl"));
                }
                if (productoData.get("codigo") != null) {
                    producto.setCodigo((String) productoData.get("codigo"));
                }

                CarritoItem item = new CarritoItem();
                item.setProducto(producto);
                item.setCantidad(((Double) itemData.get("cantidad")).intValue());

                itemsCarrito.add(item);
                totalCalculado = totalCalculado.add(item.getSubtotal());
            }

            BigDecimal totalRequest = new BigDecimal(datos.get("total").toString());
            BigDecimal diferencia = totalCalculado.subtract(totalRequest).abs();

            if (diferencia.compareTo(new BigDecimal("0.01")) > 0) {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                response.getWriter().write("{\"error\": \"El total no coincide con los productos. Calculado: " + totalCalculado + ", Recibido: " + totalRequest + "\"}");
                return;
            }

            Compra compra = new Compra();
            compra.setTotal(totalCalculado);
            compra.setIdCliente(usuario.getId());

            int idCompra = compraDAO.crearCompra(compra, itemsCarrito);

            response.setStatus(HttpServletResponse.SC_CREATED);
            response.getWriter().write("{\"idCompra\": " + idCompra + ", \"mensaje\": \"Compra realizada exitosamente\"}");

        } catch (SQLException e) {
            e.printStackTrace();
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().write("{\"error\": \"Error al procesar la compra: " + e.getMessage() + "\"}");
        } catch (Exception e) {
            e.printStackTrace();
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().write("{\"error\": \"Error en los datos de la compra: " + e.getMessage() + "\"}");
        }
    }


    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        try {
            // Verificar autenticación
            HttpSession session = request.getSession(false);
            if (session == null || session.getAttribute("user") == null) {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                response.getWriter().write("{\"error\": \"Debe iniciar sesión\"}");
                return;
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> userMap = (Map<String, Object>) session.getAttribute("user");
            Usuario usuario = new Usuario();
            usuario.setId(((Double) userMap.get("id")).intValue());
            usuario.setNombre((String) userMap.get("nombre"));
            usuario.setEmail((String) userMap.get("email"));
            usuario.setRol((String) userMap.get("rol"));
            usuario.setUsuario((String) userMap.get("usuario"));
            List<Compra> compras = compraDAO.obtenerComprasPorCliente(usuario.getId());

            response.getWriter().write(gson.toJson(compras));

        } catch (SQLException e) {
            e.printStackTrace();
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().write("{\"error\": \"Error al obtener las compras\"}");
        }
    }
}