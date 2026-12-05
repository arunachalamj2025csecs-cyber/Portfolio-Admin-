package com.portfolio;

import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.Executors;

public class PortfolioServer {
    private static final int PORT = Integer.parseInt(System.getenv().getOrDefault("PORT", "8080"));
    private static final Path WEB_ROOT = Paths.get(".").toAbsolutePath().normalize();

    public static void main(String[] args) throws Exception {
        System.out.println("Initializing MySQL schema for Portfolio Portal...");
        try {
            Db.ensureSchema();
            System.out.println("MySQL connected and schema verified.");
        } catch (SQLException e) {
            System.err.println("WARNING: Could not connect to MySQL on startup: " + e.getMessage());
            System.err.println("Set DB_USER / DB_PASS env vars if MySQL requires credentials.");
        }

        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);
        server.createContext("/api/", PortfolioServer::handleApi);
        server.createContext("/", PortfolioServer::handleStatic);
        server.setExecutor(Executors.newFixedThreadPool(8));
        server.start();

        System.out.println("Portfolio Portal Backend running at http://localhost:" + PORT + "/");
    }

    private static void handleApi(HttpExchange ex) throws IOException {
        addCors(ex.getResponseHeaders());
        if ("OPTIONS".equalsIgnoreCase(ex.getRequestMethod())) {
            ex.sendResponseHeaders(204, -1);
            return;
        }

        String path = ex.getRequestURI().getPath();
        String method = ex.getRequestMethod().toUpperCase();

        try {
            if ("GET".equals(method) && "/api/health".equals(path)) {
                try (Connection ignored = Db.getConnection()) {
                    sendJson(ex, 200, "{\"ok\":true,\"service\":\"portfolio-portal\",\"db\":\"mysql\"}");
                }
                return;
            }

            if ("GET".equals(method) && "/api/portfolio".equals(path)) {
                handleGetPortfolio(ex);
                return;
            }

            if ("POST".equals(method) && "/api/messages".equals(path)) {
                handleCreateMessage(ex);
                return;
            }

            sendJson(ex, 404, "{\"error\":\"Not found\"}");
        } catch (SQLException e) {
            sendJson(ex, 500, "{\"error\":" + JsonUtil.quote("Database error: " + e.getMessage()) + "}");
        } catch (Exception e) {
            sendJson(ex, 500, "{\"error\":" + JsonUtil.quote("Server error: " + e.getMessage()) + "}");
        }
    }

    private static void handleGetPortfolio(HttpExchange ex) throws IOException, SQLException {
        try (Connection conn = Db.getConnection();
             PreparedStatement ps = conn.prepareStatement("SELECT data_json FROM portfolio_state WHERE id = 1");
             ResultSet rs = ps.executeQuery()) {
            if (rs.next()) {
                sendJson(ex, 200, rs.getString("data_json"));
            } else {
                sendJson(ex, 200, "null");
            }
        }
    }

    private static void handleCreateMessage(HttpExchange ex) throws IOException, SQLException {
        Map<String, String> body = JsonUtil.parseFlatObject(readBody(ex));
        String name = body.getOrDefault("name", "").trim();
        String email = body.getOrDefault("email", "").trim();
        String subject = body.getOrDefault("subject", "").trim();
        String message = body.getOrDefault("message", "").trim();

        if (name.isEmpty() || email.isEmpty() || subject.isEmpty() || message.isEmpty()) {
            sendJson(ex, 400, "{\"error\":\"All fields are required.\"}");
            return;
        }

        String id = "msg-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 5);
        try (Connection conn = Db.getConnection();
             PreparedStatement ps = conn.prepareStatement(
                 "INSERT INTO contact_messages (id, sender_name, sender_email, subject, message, is_read) VALUES (?, ?, ?, ?, ?, FALSE)")) {
            ps.setString(1, id);
            ps.setString(2, name);
            ps.setString(3, email);
            ps.setString(4, subject);
            ps.setString(5, message);
            ps.executeUpdate();
        }

        sendJson(ex, 201, "{\"id\":" + JsonUtil.quote(id) + ",\"saved\":true}");
    }

    private static void handleStatic(HttpExchange ex) throws IOException {
        if (!"GET".equalsIgnoreCase(ex.getRequestMethod())) {
            ex.sendResponseHeaders(405, -1);
            return;
        }

        String rawPath = ex.getRequestURI().getPath();
        if ("/".equals(rawPath)) rawPath = "/index.html";
        if (rawPath.startsWith("/")) rawPath = rawPath.substring(1);

        // Block direct access to backend source/out/scripts
        if (rawPath.startsWith("backend/") || rawPath.endsWith(".ps1")) {
            ex.sendResponseHeaders(403, -1);
            return;
        }

        Path target = WEB_ROOT.resolve(rawPath).normalize();
        if (!target.startsWith(WEB_ROOT) || Files.isDirectory(target) || !Files.exists(target)) {
            byte[] notFound = "404 Not Found".getBytes(StandardCharsets.UTF_8);
            ex.sendResponseHeaders(404, notFound.length);
            try (OutputStream os = ex.getResponseBody()) {
                os.write(notFound);
            }
            return;
        }

        String mime = guessMime(target.toString());
        byte[] bytes = Files.readAllBytes(target);
        ex.getResponseHeaders().set("Content-Type", mime);
        ex.sendResponseHeaders(200, bytes.length);
        try (OutputStream os = ex.getResponseBody()) {
            os.write(bytes);
        }
    }

    private static String guessMime(String name) {
        String lower = name.toLowerCase();
        if (lower.endsWith(".html")) return "text/html; charset=utf-8";
        if (lower.endsWith(".css")) return "text/css; charset=utf-8";
        if (lower.endsWith(".js")) return "application/javascript; charset=utf-8";
        if (lower.endsWith(".json")) return "application/json; charset=utf-8";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        return "application/octet-stream";
    }

    private static void addCors(Headers h) {
        h.set("Access-Control-Allow-Origin", "*");
        h.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        h.set("Access-Control-Allow-Headers", "Content-Type");
    }

    private static String readBody(HttpExchange ex) throws IOException {
        try (InputStream is = ex.getRequestBody()) {
            return new String(is.readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    private static void sendJson(HttpExchange ex, int status, String json) throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        ex.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = ex.getResponseBody()) {
            os.write(bytes);
        }
    }
}
