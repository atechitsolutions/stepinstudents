import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const frontendRoot = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
    build: {
        rolldownOptions: {
            input: {
                main: resolve(frontendRoot, "index.html"),

                "study-abroad/index": resolve(
                    frontendRoot,
                    "study-abroad/index.html"
                ),

                "online-education/index": resolve(
                    frontendRoot,
                    "online-education/index.html"
                ),

                "community/index": resolve(
                    frontendRoot,
                    "community/index.html"
                ),

                "colleges/index": resolve(
                    frontendRoot,
                    "colleges/index.html"
                ),

                "colleges/ug/index": resolve(
                    frontendRoot,
                    "colleges/ug/index.html"
                ),

                "colleges/pg/index": resolve(
                    frontendRoot,
                    "colleges/pg/index.html"
                ),

                "schools/index": resolve(
                    frontendRoot,
                    "schools/index.html"
                ),

                "admission-partners/index": resolve(
                    frontendRoot,
                    "admission-partners/index.html"
                )
            }
        }
    }
});