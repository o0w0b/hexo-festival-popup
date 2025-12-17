'use strict';

const { join } = require('path');
const { createReadStream } = require('fs');

const FILES = [
  { disk: join(__dirname, 'source/js/lunar.js'), url: 'js/lunar.js' },
  { disk: join(__dirname, 'source/js/festival.js'), url: 'js/festival.js' },
  { disk: join(__dirname, 'source/css/festival.css'), url: 'css/festival.css' }
];

hexo.extend.generator.register('festival_assets', () =>
  FILES.map(f => ({
    path: f.url,
    data: () => createReadStream(f.disk)
  }))
);

hexo.extend.filter.register('after_render:html', html => {
  if (!hexo.config.festival || !hexo.config.festival.enable) return html;

  const festival_config = JSON.stringify(hexo.config.festival || {});
  const SWEETALERT2_JS = 'https://cdn.jsdelivr.net/npm/sweetalert2@11.26.10';
  const root = hexo.config.root;
  // 弹窗样式
  const festival_css = `<link rel="stylesheet" href="${root}css/festival.css">`;
  // 插件配置
  const plugin_config = `<script>window.hexo_festival_config=${festival_config};</script>`;
  // SweetAlert2
  const sweetalert2_js = `<script src="${SWEETALERT2_JS}"></script>`
  // 农历支持
  const lunar_js = `<script src="${root}js/lunar.js"></script>`;
  // 节日弹窗
  const festival_js = `<script src="${root}js/festival.js"></script>`;

  return html
    .replace('</head>', `${festival_css}\n</head>`)
    .replace('</body>', `${plugin_config}\n${sweetalert2_js}\n${lunar_js}\n${festival_js}\n</body>`);
});