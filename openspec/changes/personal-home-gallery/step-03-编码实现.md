# Step 03 · 编码实现

| 任务 | 实际修改位置与行为 | 核对方式、结果及证据 |
| --- | --- | --- |
| 1.1 | `source/_data/home.yml` 引用 `album.yml` 中的故事和文章文件名。`about.yml` 保存个人经历。 | 对照原相册和原文，生成独立 WebP 预览，原图未改动。 |
| 1.2 | `layout/includes/journal` 仅在根路径渲染。`imgloaded.js` 保留回访换图。 | 首页生成 3 条生活记录、3 条摄影记录和 3 个作品入口；来信按普通文章收录。 |
| 1.3 | `layout/includes/page` 把标题从照片移到图下，用锚点展示选中记录，作者介绍排在技能前。 | 本地 `npm run build` 首次发现 Pug 表达式不兼容，调整后构建日志无错误。 |
| 1.4 | `source/static/journal.css` 仅在个人首页和相册、关于页生效。 | `git diff --check` 通过。浏览器检查见 Step 04。 |
