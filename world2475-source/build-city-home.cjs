const esbuild = require('esbuild');
const fs = require('node:fs');
const path = require('node:path');
esbuild.build({
  absWorkingDir: __dirname,
  entryPoints: ['src/overhaul/cityHomePortrait.js'],
  outfile: '../public/world2475/scripts/overhaul/city-home.bundle.js',
  nodePaths: [path.resolve(path.dirname(require.resolve('three')), '../..')],
  bundle: true, format: 'esm', target: 'es2022', minify: true,
  plugins: [{ name: 'portrait-asset-base', setup(build) {
    build.onLoad({filter: /fleet3dArtModels\.js$/}, args => ({
      contents: fs.readFileSync(args.path, 'utf8').replace("fetch(roots[kind]+'manifest.json')", "fetch(new URL('../..'+roots[kind]+'manifest.json', location.href))"),
      resolveDir: path.dirname(args.path), loader: 'js'
    }));
  }}]
}).catch(() => process.exitCode = 1);
