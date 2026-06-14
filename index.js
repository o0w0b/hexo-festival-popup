"use strict";

const { join } = require("path");
const { createReadStream } = require("fs");

// -----------------------------
// 静态文件列表
// -----------------------------
const FILES = [
  { disk: join(__dirname, "source/js/lunar.js"), url: "/js/lunar.js" },
  { disk: join(__dirname, "source/js/festival.js"), url: "/js/festival.js" },
  {
    disk: join(__dirname, "source/css/festival.css"),
    url: "/css/festival.css",
  },
];

// -----------------------------
// 注册静态资源生成器
// -----------------------------
hexo.extend.generator.register("festival_assets", () =>
  FILES.map((file) => ({
    path: file.url,
    data: () => createReadStream(file.disk),
  })),
);

// -----------------------------
// 获取 hexo css/js helper
// -----------------------------
const css = hexo.extend.helper.get("css").bind(hexo);
const js = hexo.extend.helper.get("js").bind(hexo);

// -----------------------------
// 注入 弹窗样式 CSS 到 head_end
// -----------------------------
hexo.extend.injector.register("head_end", () => {
  const festivalConfig = hexo.config.festival;
  if (!festivalConfig || !festivalConfig.enable) return "";

  const festival_css = "/css/festival.css";
  return css(festival_css);
});

// -----------------------------
// 注入 插件配置, SweetAlert2 CDN, 农历支持 JS, 节日弹窗 JS 到 body_end
// -----------------------------
hexo.extend.filter.register("after_render:html", function (html, data) {
  const festivalConfig = hexo.config.festival;
  if (!festivalConfig || !festivalConfig.enable) return html;

  const festivalConfigJSON = JSON.stringify(festivalConfig)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e");

  const SWEETALERT2_CDN =
    "https://cdn.jsdelivr.net/npm/sweetalert2@11.26.10/dist/sweetalert2.all.min.js";
  const lunar_js = "/js/lunar.js";
  const festival_js = "/js/festival.js";

  const bodyCloseTag = "</body>";
  const pos = html.lastIndexOf(bodyCloseTag);

  if (pos < 0) return html;

  const scripts = [
    `<script>window.hexo_festival_config=${festivalConfigJSON};</script>`,
    js(SWEETALERT2_CDN, lunar_js, festival_js),
  ].join("\n");

  return (
    html.slice(0, pos) +
    scripts +
    "\n" +
    bodyCloseTag +
    html.slice(pos + bodyCloseTag.length)
  );
});
