package com.portfolio;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;

public class Db {
    private static final String HOST = env("DB_HOST", "localhost");
    private static final String PORT = env("DB_PORT", "3306");
    private static final String NAME = env("DB_NAME", "portfolio_db");
    private static final String USER = env("DB_USER", "root");
    private static final String PASS = env("DB_PASS", "");

    private static String env(String key, String fallback) {
        String val = System.getenv(key);
        return (val != null && !val.isEmpty()) ? val : fallback;
    }

    public static Connection getRootConnection() throws SQLException {
        String url = "jdbc:mysql://" + HOST + ":" + PORT + "/?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC";
        return DriverManager.getConnection(url, USER, PASS);
    }

    public static Connection getConnection() throws SQLException {
        String url = "jdbc:mysql://" + HOST + ":" + PORT + "/" + NAME + "?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC";
        return DriverManager.getConnection(url, USER, PASS);
    }

    public static void ensureSchema() throws SQLException {
        try (Connection root = getRootConnection(); Statement st = root.createStatement()) {
            st.executeUpdate("CREATE DATABASE IF NOT EXISTS `" + NAME + "` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
        }

        try (Connection conn = getConnection(); Statement st = conn.createStatement()) {
            st.executeUpdate(
                "CREATE TABLE IF NOT EXISTS portfolio_state (" +
                "  id INT PRIMARY KEY," +
                "  data_json LONGTEXT NOT NULL," +
                "  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP" +
                ")"
            );

            st.executeUpdate(
                "CREATE TABLE IF NOT EXISTS admin_users (" +
                "  id INT PRIMARY KEY," +
                "  username VARCHAR(100) NOT NULL," +
                "  password_hash VARCHAR(255) NOT NULL," +
                "  google_email VARCHAR(255) NOT NULL DEFAULT 'arunachalam.dev@example.com'," +
                "  google_client_id VARCHAR(255) NOT NULL DEFAULT ''," +
                "  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP" +
                ")"
            );

            st.executeUpdate(
                "CREATE TABLE IF NOT EXISTS contact_messages (" +
                "  id VARCHAR(64) PRIMARY KEY," +
                "  sender_name VARCHAR(150) NOT NULL," +
                "  sender_email VARCHAR(255) NOT NULL," +
                "  subject VARCHAR(255) NOT NULL," +
                "  message TEXT NOT NULL," +
                "  is_read BOOLEAN NOT NULL DEFAULT FALSE," +
                "  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP" +
                ")"
            );

            st.executeUpdate(
                "INSERT IGNORE INTO admin_users (id, username, password_hash, google_email, google_client_id) " +
                "VALUES (1, 'admin', 'password123', 'arunachalam.dev@example.com', '')"
            );
        }
    }
}
