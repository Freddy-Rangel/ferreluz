package com.ferreluz.Controller;

import javax.servlet.*;
import javax.servlet.annotation.*;
import javax.servlet.http.*;
import java.io.*;
import java.nio.file.*;

@WebServlet(name = "UploadServlet", urlPatterns = {"/upload"})
@MultipartConfig(
    maxFileSize = 1024 * 1024 * 5, // 5MB
    maxRequestSize = 1024 * 1024 * 10 // 10MB
)
public class UploadServlet extends HttpServlet {
    
    private static final String UPLOAD_DIR = "assets/imagenes/productos";
    
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        PrintWriter out = response.getWriter();
        
        try {
            // Obtener la parte del archivo
            Part filePart = request.getPart("imagen");
            String productoId = request.getParameter("productoId");
            
            if (filePart == null || filePart.getSize() == 0) {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                out.write("{\"error\": \"No se ha proporcionado ninguna imagen\"}");
                return;
            }
            
            // Obtener el nombre original del archivo
            String fileName = getFileName(filePart);
            String fileExtension = getFileExtension(fileName);
            
            // Validar extensión
            if (!isValidImageExtension(fileExtension)) {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                out.write("{\"error\": \"Formato de imagen no válido. Use JPG, JPEG o PNG\"}");
                return;
            }
            
            // Crear nombre único para el archivo
            String uniqueFileName = generateUniqueFileName(productoId, fileExtension);
            
            // Obtener la ruta real del servidor
            String appPath = request.getServletContext().getRealPath("");
            String uploadPath = appPath + File.separator + UPLOAD_DIR;
            
            // Crear directorio si no existe
            Files.createDirectories(Paths.get(uploadPath));
            
            // Guardar archivo
            String filePath = uploadPath + File.separator + uniqueFileName;
            try (InputStream fileContent = filePart.getInputStream()) {
                Files.copy(fileContent, Paths.get(filePath), StandardCopyOption.REPLACE_EXISTING);
            }
            
            // URL accesible para el archivo
            String fileUrl = "/" + UPLOAD_DIR + "/" + uniqueFileName;
            
            // Devolver respuesta exitosa
            out.write("{\"mensaje\": \"Imagen subida exitosamente\", \"url\": \"" + fileUrl + "\", \"nombreArchivo\": \"" + uniqueFileName + "\"}");
            
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            out.write("{\"error\": \"Error al subir la imagen: " + e.getMessage() + "\"}");
            e.printStackTrace();
        }
    }
    
    private String getFileName(Part part) {
        String contentDisposition = part.getHeader("content-disposition");
        String[] tokens = contentDisposition.split(";");
        for (String token : tokens) {
            if (token.trim().startsWith("filename")) {
                return token.substring(token.indexOf('=') + 1).trim().replace("\"", "");
            }
        }
        return null;
    }
    
    private String getFileExtension(String fileName) {
        if (fileName == null) return "";
        int lastDot = fileName.lastIndexOf('.');
        return (lastDot == -1) ? "" : fileName.substring(lastDot + 1).toLowerCase();
    }
    
    private boolean isValidImageExtension(String extension) {
        return extension.equals("jpg") || extension.equals("jpeg") || extension.equals("png");
    }
    
    private String generateUniqueFileName(String productoId, String extension) {
        String timestamp = String.valueOf(System.currentTimeMillis());
        if (productoId != null && !productoId.isEmpty()) {
            return "producto_" + productoId + "_" + timestamp + "." + extension;
        }
        return "producto_" + timestamp + "." + extension;
    }
}