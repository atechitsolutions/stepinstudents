import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const htmlFiles = [
    "index.html",
    "study-abroad/index.html",
    "online-education/index.html",
    "community/index.html",
    "colleges/index.html",
    "colleges/ug/index.html",
    "colleges/pg/index.html",
    "schools/index.html",
    "admission-partners/index.html",
];

const pwaHead = `
    <!-- StepInStudents PWA integration -->
    <link rel="manifest" href="/manifest.webmanifest">
    <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png">
    <link rel="icon" type="image/png" sizes="192x192" href="/icons/stepinstudents-192.png">
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-title" content="StepInStudents">
    <meta name="apple-mobile-web-app-status-bar-style" content="default">
`;

const pwaScript = `
    <!-- StepInStudents PWA install invitation -->
    <script type="module" src="/src/pwa/pwaInstall.js"></script>
`;

const missing = htmlFiles.filter((file) => !existsSync(path.resolve(file)));
if (missing.length) {
    console.error("PWA integration stopped. These expected HTML entry files were not found:");
    for (const file of missing) console.error(` - ${file}`);
    console.error("Run this script from the frontend project root and confirm the current Vite HTML entry points.");
    process.exit(1);
}

for (const file of htmlFiles) {
    let html = await readFile(file, "utf8");
    let changed = false;

    if (!/<link\s+[^>]*rel=["']manifest["']/i.test(html)) {
        if (!/<\/head>/i.test(html)) throw new Error(`${file} has no closing </head> tag.`);
        html = html.replace(/<\/head>/i, `${pwaHead}\n</head>`);
        changed = true;
    } else {
        // Preserve any existing manifest link, but ensure the installed app uses our stable manifest URL.
        const beforeManifestUpdate = html;
        html = html.replace(/<link\s+([^>]*rel=["']manifest["'][^>]*)>/i, (tag) => {
            if (/href=/i.test(tag)) return tag.replace(/href=["'][^"']*["']/i, 'href="/manifest.webmanifest"');
            return tag.replace(/>$/, ' href="/manifest.webmanifest">');
        });
        if (html !== beforeManifestUpdate) changed = true;
    }

    if (/<meta\s+[^>]*name=["']theme-color["']/i.test(html)) {
        const beforeThemeUpdate = html;
        html = html.replace(/<meta\s+([^>]*name=["']theme-color["'][^>]*)>/i, (tag) => {
            if (/content=/i.test(tag)) return tag.replace(/content=["'][^"']*["']/i, 'content="#14213d"');
            return tag.replace(/>$/, ' content="#14213d">');
        });
        if (html !== beforeThemeUpdate) changed = true;
    } else {
        html = html.replace(/<\/head>/i, '    <meta name="theme-color" content="#14213d">\n</head>');
    }

    // Add individual tags if a previous partial PWA setup already added the manifest.
    const missingHeadTags = [];
    if (!/<link\s+[^>]*rel=["']apple-touch-icon["']/i.test(html)) {
        missingHeadTags.push('<link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png">');
    }
    if (!/<meta\s+[^>]*name=["']mobile-web-app-capable["']/i.test(html)) {
        missingHeadTags.push('<meta name="mobile-web-app-capable" content="yes">');
    }
    if (!/<meta\s+[^>]*name=["']apple-mobile-web-app-capable["']/i.test(html)) {
        missingHeadTags.push('<meta name="apple-mobile-web-app-capable" content="yes">');
    }
    if (!/<meta\s+[^>]*name=["']apple-mobile-web-app-title["']/i.test(html)) {
        missingHeadTags.push('<meta name="apple-mobile-web-app-title" content="StepInStudents">');
    }
    if (!/<meta\s+[^>]*name=["']apple-mobile-web-app-status-bar-style["']/i.test(html)) {
        missingHeadTags.push('<meta name="apple-mobile-web-app-status-bar-style" content="default">');
    }
    if (!/<link\s+[^>]*sizes=["']192x192["']/i.test(html)) {
        missingHeadTags.push('<link rel="icon" type="image/png" sizes="192x192" href="/icons/stepinstudents-192.png">');
    }
    if (missingHeadTags.length) {
        html = html.replace(/<\/head>/i, `    ${missingHeadTags.join("\n    ")}\n</head>`);
        changed = true;
    }

    if (!/src=["']\/src\/pwa\/pwaInstall\.js["']/i.test(html)) {
        if (!/<\/body>/i.test(html)) throw new Error(`${file} has no closing </body> tag.`);
        html = html.replace(/<\/body>/i, `${pwaScript}\n</body>`);
        changed = true;
    }

    if (changed) {
        await writeFile(file, html, "utf8");
        console.log(`Updated ${file}`);
    } else {
        console.log(`Already configured: ${file}`);
    }
}

console.log("\nStepInStudents PWA HTML integration complete.");
console.log("The script preserved existing page titles, descriptions, canonicals, schema and route content.");
