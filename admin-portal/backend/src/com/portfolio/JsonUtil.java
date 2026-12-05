package com.portfolio;

import java.util.LinkedHashMap;
import java.util.Map;

public class JsonUtil {

    public static String quote(String s) {
        if (s == null) return "null";
        StringBuilder sb = new StringBuilder("\"");
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            switch (c) {
                case '"' -> sb.append("\\\"");
                case '\\' -> sb.append("\\\\");
                case '\b' -> sb.append("\\b");
                case '\f' -> sb.append("\\f");
                case '\n' -> sb.append("\\n");
                case '\r' -> sb.append("\\r");
                case '\t' -> sb.append("\\t");
                default -> {
                    if (c < 0x20) {
                        sb.append(String.format("\\u%04x", (int) c));
                    } else {
                        sb.append(c);
                    }
                }
            }
        }
        sb.append('"');
        return sb.toString();
    }

    /**
     * Parses a flat JSON object into a String->String map (handles strings, booleans, numbers).
     */
    public static Map<String, String> parseFlatObject(String json) {
        Map<String, String> map = new LinkedHashMap<>();
        if (json == null) return map;
        String s = json.trim();
        if (!s.startsWith("{") || !s.endsWith("}")) return map;

        int i = 1;
        int n = s.length() - 1;
        while (i < n) {
            i = skipWs(s, i, n);
            if (i >= n) break;
            if (s.charAt(i) == ',') { i++; continue; }
            if (s.charAt(i) != '"') break;

            int[] keyEnd = new int[1];
            String key = readString(s, i, keyEnd);
            i = skipWs(s, keyEnd[0], n);
            if (i >= n || s.charAt(i) != ':') break;
            i = skipWs(s, i + 1, n);

            if (i < n && s.charAt(i) == '"') {
                int[] valEnd = new int[1];
                String val = readString(s, i, valEnd);
                map.put(key, val);
                i = valEnd[0];
            } else {
                int start = i;
                while (i < n && s.charAt(i) != ',' && s.charAt(i) != '}') i++;
                map.put(key, s.substring(start, i).trim());
            }
        }
        return map;
    }

    private static int skipWs(String s, int i, int n) {
        while (i < n && Character.isWhitespace(s.charAt(i))) i++;
        return i;
    }

    private static String readString(String s, int start, int[] outEnd) {
        StringBuilder sb = new StringBuilder();
        int i = start + 1;
        while (i < s.length()) {
            char c = s.charAt(i++);
            if (c == '"') {
                outEnd[0] = i;
                return sb.toString();
            }
            if (c == '\\' && i < s.length()) {
                char esc = s.charAt(i++);
                switch (esc) {
                    case '"' -> sb.append('"');
                    case '\\' -> sb.append('\\');
                    case '/' -> sb.append('/');
                    case 'b' -> sb.append('\b');
                    case 'f' -> sb.append('\f');
                    case 'n' -> sb.append('\n');
                    case 'r' -> sb.append('\r');
                    case 't' -> sb.append('\t');
                    case 'u' -> {
                        if (i + 4 <= s.length()) {
                            sb.append((char) Integer.parseInt(s.substring(i, i + 4), 16));
                            i += 4;
                        }
                    }
                    default -> sb.append(esc);
                }
            } else {
                sb.append(c);
            }
        }
        outEnd[0] = i;
        return sb.toString();
    }
}
