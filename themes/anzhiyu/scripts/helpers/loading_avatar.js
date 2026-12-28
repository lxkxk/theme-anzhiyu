// 首页复用站点头像中已有的 JPEG 缩略图，避免把整张大图嵌入每次首页响应。
"use strict";

const fs = require("fs");
const path = require("path");

/** 只读取当前本地头像的内嵌预览。换图后没有小预览时，沿用配置的图片地址。 */
hexo.extend.helper.register("loading_avatar", function (src) {
  const fallback = this.url_for(src);
  if (src !== "/static/site/avatar.jpg") {
    return fallback;
  }

  const file = path.join(hexo.source_dir, "static/site/avatar.jpg");
  if (!fs.existsSync(file)) {
    return fallback;
  }
  const jpeg = fs.readFileSync(file);
  const exif = jpeg.indexOf(Buffer.from("Exif\0\0"));
  if (exif < 4 || jpeg.readUInt16BE(exif - 4) !== 0xffe1) {
    return fallback;
  }
  // 限定在 APP1 元数据内部搜索，不能将正文图像或其他元数据写入 HTML。
  const metadata = jpeg.subarray(exif, exif - 2 + jpeg.readUInt16BE(exif - 2));
  const start = metadata.indexOf(Buffer.from([0xff, 0xd8, 0xff]));
  const end = metadata.indexOf(Buffer.from([0xff, 0xd9]), start);
  if (start < 0 || end < start || end + 2 - start > 12 * 1024) {
    return fallback;
  }
  return "data:image/jpeg;base64," + metadata.subarray(start, end + 2).toString("base64");
});
