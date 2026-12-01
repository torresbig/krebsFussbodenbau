import { defineConfig } from "astro/config";

/** Statischer Build: src/pages/start.astro wird als start.html ausgegeben. */
export default defineConfig({site:"https://krebs-fussbodenbau.de",output:"static",trailingSlash:"never",build:{format:"file"}});
