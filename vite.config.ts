import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

// Local dev middleware for /api/presence so multiple devices on LAN/localhost see live presence
function localPresencePlugin(): Plugin {
  const TTL_MS = 28_000;
  const sessions = new Map<string, { lastSeen: number; location: string }>();
  let totalVisits = 0;

  return {
    name: "katto-local-presence",
    configureServer(server) {
      server.middlewares.use("/api/presence", (req, res) => {
        const prune = () => {
          const now = Date.now();
          sessions.forEach((info, sid) => {
            if (now - info.lastSeen > TTL_MS) sessions.delete(sid);
          });
        };

        let raw = "";
        req.on("data", (chunk) => {
          raw += chunk;
        });
        req.on("end", () => {
          prune();
          let body: { id?: string; location?: string; action?: string; newVisit?: boolean } = {};
          try {
            if (raw) body = JSON.parse(raw);
          } catch {
            // ignore
          }

          const id = String(body.id || "").slice(0, 64);
          const location = String(body.location || "Online").slice(0, 64);

          if (body.action === "leave" && id) {
            sessions.delete(id);
          } else if (id) {
            sessions.set(id, { lastSeen: Date.now(), location });
          }

          if (body.newVisit) {
            totalVisits += 1;
          } else if (totalVisits === 0) {
            totalVisits = Math.max(1, sessions.size);
          }

          const peers = Array.from(sessions.entries()).map(([sid, info]) => ({
            id: sid,
            location: info.location,
          }));

          res.setHeader("Content-Type", "application/json");
          res.setHeader("Cache-Control", "no-store");
          res.end(
            JSON.stringify({
              online: Math.max(1, peers.length),
              visits: Math.max(totalVisits, peers.length),
              peers,
            })
          );
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localPresencePlugin()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@assets": path.resolve(import.meta.dirname, "client", "public", "assets"),
    },
  },
  css: {
    postcss: {
      plugins: [],
    },
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist"),
    emptyOutDir: true,
    target: "es2020",
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom", "wouter"],
          "framer-vendor": ["framer-motion"],
          "three-vendor": ["three", "@react-three/fiber", "@react-three/drei"],
        },
      },
    },
  },
  server: {
    port: 5000,
    strictPort: false,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});
