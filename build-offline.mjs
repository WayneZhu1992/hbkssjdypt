import fs from 'node:fs';
import path from 'node:path';

// Inline the original production bundle, preserving all React UI and behavior.
let html = fs.readFileSync('dist/index.html', 'utf8');
html = html.replace(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/g, (_, url) => {
  const js = fs.readFileSync(path.join('dist', url.replace(/^\//, '')), 'utf8');
  return '<script type="module">' + js.replace(/<\/script/gi, '<\\/script') + '</script>';
});
html = html.replace(/<link\b[^>]*href="([^"]+\.css)"[^>]*>/g, (_, url) => {
  return '<style>' + fs.readFileSync(path.join('dist', url.replace(/^\//, '')), 'utf8') + '</style>';
});
fs.writeFileSync('../跨省数据调用平台-离线演示.html', html);
fs.mkdirSync('preview', { recursive: true });
fs.writeFileSync('preview/index.html', html);
fs.writeFileSync('preview/跨省数据调用平台-离线演示.html', html);
console.log('已生成：跨省数据调用平台-离线演示.html（无需网络，可双击打开）');
