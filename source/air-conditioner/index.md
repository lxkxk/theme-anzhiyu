---
title: 便携小空调 - 为你的夏日带去清凉!
date: 2025-08-24 12:06:17
comments: true
aside: false
top_img: false
---

> 终于为博客安装上了便携小空调

<style>
#air-conditioner-vue .copyright-box a {
  border-bottom: none !important;
  padding: 0 !important;
}
</style>

<div id="air-conditioner-vue"></div>
<script defer data-pjax src='https://npm.elemecdn.com/anzhiyu-air-conditioner@1.0.1/index.3f125bc6.js'></script>

<script data-pjax>
(() => {
  const widget = document.getElementById('air-conditioner-vue');
  const site = document.getElementById('site-name');
  const title = site?.querySelector('.title')?.textContent.trim();
  if (!widget || !title) return;

  // 组件挂载后仅替换右侧站点署名。左侧保留项目源码入口，附上原作者与项目年份。
  const showSiteCredit = () => {
    const credit = widget.querySelector('.copyright-box');
    const project = credit?.querySelector('.copyright-p-1 a:first-of-type');
    const owner = credit?.querySelector('.copyright-p-1 a:last-of-type');
    const years = credit?.querySelector('p');
    if (!project || !owner || project === owner || !years) return;
    mounted.disconnect();
    if (owner.href === site.href) return;

    project.title = owner.textContent + ' · ' + years.textContent;
    owner.textContent = title;
    owner.href = site.href;
    owner.removeAttribute('target');

    // 起始年跟随站点页脚，页脚关闭时沿用小空调上线年份。
    const since = document.querySelector('#footer-bar-tips .copyright')?.textContent.match(/\d{4}/)?.[0] || '2025';
    const year = String(new Date().getFullYear());
    years.textContent = since === year ? year : since + ' - ' + year;
  };

  // PJAX 会移走原脚本标签，只监听 Vue 向挂载点插入根节点，找到署名后立即停止。
  const mounted = new MutationObserver(showSiteCredit);
  mounted.observe(widget, { childList: true });
  showSiteCredit();
})();
</script>
