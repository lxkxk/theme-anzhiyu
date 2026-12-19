'use strict';

// 「作品」和手机首页共用 Hexo 的排序、置顶和分页设置，不维护第二份文章列表。
hexo.extend.generator.register('works', async function (locals) {
  const journal = locals.data.journal;
  if (!journal?.enable) return [];

  // 只替换这次生成的输出目录，避免并行生成时改写原首页的路径。
  const index = this.extend.generator.get('index');
  const config = {
    ...this.config,
    index_generator: { ...this.config.index_generator, path: journal.works_path.replace(/^\//, '') }
  };
  const pages = await index.call({ config }, locals);

  // 沿用 index.pug 的卡片和侧栏。layout.pug 只为作品第一页加即刻和状态卡，跳过首页全屏头图与来信。
  return pages.map(route => ({
    ...route,
    data: { ...route.data, __index: false, isWorks: true, title: '作品', top_img: false }
  }));
});
