const esbuild = require('esbuild');
const path = require('node:path');
esbuild.build({
  absWorkingDir: __dirname,
  entryPoints: ['src/overhaul/heliosHome.js'],
  outfile: '../public/world2475/scripts/overhaul/helios-home.bundle.js',
  nodePaths: [path.resolve(path.dirname(require.resolve('three')), '../..')],
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: true
}).catch(() => { process.exitCode = 1; });
