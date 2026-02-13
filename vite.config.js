import { defineConfig } from "vite";
import { dreamlandPlugin } from "vite-plugin-dreamland";
import path from "path";

export default defineConfig({
    publicDir: "static",
    resolve: {
        alias: {
            "dreamland-router": path.resolve(__dirname, "node_modules/dreamland-router/src/index.tsx"),
        },
    },
    plugins: [
        dreamlandPlugin(),
    ],
});
