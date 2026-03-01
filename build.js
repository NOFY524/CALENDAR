const esbuild = require("esbuild");

esbuild.build({
    entryPoints: [
        "src/content/content.ts",
        "src/background/service-worker.ts",
        "src/sidepanel/sidepanel.ts",
        "src/editor/editor.ts"
    ],
    outdir: "dist",
    bundle: true,
    platform: "browser",
    target: "ES2020"
})