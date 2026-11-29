
import { defineConfig } from "vite";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";

const htmlFiles = readdirSync(resolve(__dirname, "www"))
    .filter(file => file.endsWith(".html"));

const input = Object.fromEntries(
    htmlFiles.map(file => [
        file.replace(".html", ""),
        resolve(__dirname, "www", file)
    ])
);

export default defineConfig({
    root: "www",
    build: {
        outDir: "../dist",
        emptyOutDir: true,
        rollupOptions: {
            input
        }
    }
});