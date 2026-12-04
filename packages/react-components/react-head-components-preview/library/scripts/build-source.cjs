const { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist/source');
const manifest = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
// The published headless pin lacks /carousel. Keep the workspace-only entry and family out of the copy-out.
const workspaceOnly = new Set([
  path.resolve(root, manifest.exports['./carousel']),
  path.join(root, 'src/components/Carousel'),
]);
delete manifest.exports['./carousel'];
mkdirSync(output, { recursive: true });

// Remove only previous build entries, never the source or a caller-provided path.
for (const entry of readdirSync(output)) {
  rmSync(path.join(output, entry), { recursive: true, force: true });
}

cpSync(path.join(root, 'src'), path.join(output, 'src'), {
  recursive: true,
  filter: source =>
    !workspaceOnly.has(source) && !/\.(test|cy)\.[jt]sx?$/.test(source) && path.basename(source) !== 'testing',
});
writeFileSync(path.join(output, 'package.json'), `${JSON.stringify(manifest, null, 2)}\n`);
cpSync(path.join(root, 'README.md'), path.join(output, 'README.md'));
cpSync(path.resolve(root, '../../../../LICENSE'), path.join(output, 'LICENSE'));
console.log(`Source recipes and CSS Modules copied to ${path.relative(root, output)}`);
