---
title: 收件人是你｜一封圣诞来信
date: 2026-12-04 00:00:00
permalink: /christmas-letter-2026/
description: 信封上没写地址，只写了「刚好路过这里的你」。
cover: /static/christmas-letter-2026.webp
# 正文直接展示可点击的信封，首页仍使用文章封面。
top_img: false
# 文章列表和首页推荐按各自的权重排序，圣诞信排在「每日新闻」前。
sticky: 6
top_group_index: 6
categories:
  - 生活日常
tags:
  - 圣诞节
---

信封上没写地址，只写了「刚好路过这里的你」。

<!-- more -->

如果你刚好点进来，邮差大概就送对了。

<style>
/* 把信封的开合样式限定在这篇文章。 */
#article-container .christmas-letter-experience {
  --christmas-cover-height: clamp(9rem, 45vw, 16rem);
  --christmas-cover-inset: .85rem;
  position: relative;
  max-width: 38rem;
  margin: 1.5rem auto 2rem;
}
#article-container .christmas-letter > summary {
  display: flex;
  align-items: flex-end;
  min-height: var(--christmas-cover-height);
  padding: var(--christmas-cover-inset);
  border-radius: 14px;
  background: #132338 url('/static/christmas-letter-2026.webp') center / cover no-repeat;
  cursor: pointer;
  list-style: none;
  box-shadow: 0 10px 24px rgb(14 28 49 / 16%);
}
#article-container .christmas-letter > summary::-webkit-details-marker,
#article-container .christmas-letter__card > summary::-webkit-details-marker {
  display: none;
}
#article-container .christmas-letter > summary:focus-visible,
#article-container .christmas-letter__card > summary:focus-visible {
  outline: 3px solid #c98845;
  outline-offset: 4px;
}
.christmas-letter__label {
  display: inline-block;
  padding: .4rem .72rem;
  border: 1px solid #e8bb7c;
  border-radius: 999px;
  background: #152239;
  color: #ffedc9;
  font-weight: 600;
}
.christmas-letter > summary:hover .christmas-letter__label {
  background: #733039;
}
:is(.christmas-letter, .christmas-letter__card):not([open]) .christmas-letter__close,
:is(.christmas-letter, .christmas-letter__card)[open] .christmas-letter__open {
  display: none;
}
#article-container .christmas-letter__paper {
  position: relative;
  margin: -.55rem .6rem 0;
  padding: clamp(.9rem, 4vw, 2rem);
  border: 1px solid #e7d4b0;
  border-top: 3px solid #983e44;
  border-radius: 6px 6px 14px 14px;
  background: #fff4de;
  color: #36281f;
  box-shadow: 0 12px 28px rgb(56 34 18 / 12%);
}
/* 3D 入口和拆信入口共用封面，但各自控制下方的内容。 */
#article-container .christmas-letter__card > summary {
  position: absolute;
  z-index: 1;
  top: var(--christmas-cover-height);
  right: var(--christmas-cover-inset);
  transform: translateY(calc(-100% - var(--christmas-cover-inset)));
  background: #fff0d0;
  color: #4f2d2a;
  cursor: pointer;
  list-style: none;
}
#article-container .christmas-letter__card > summary:hover {
  background: #ffdeb0;
}
.christmas-letter__alternate {
  display: inline-block;
  margin: .7rem .6rem 0;
  font-size: .875rem;
}
.christmas-letter__viewer {
  position: relative;
  overflow: hidden;
  margin: .4rem .6rem 0;
  border-radius: 12px;
}
#article-container .christmas-letter__viewer > iframe {
  display: block;
  width: 100%;
  height: 32rem;
  height: clamp(20rem, 72svh, 40rem);
  margin: 0;
  border: 0;
  background: #fbfaf9;
}
/* 远端文档加载期间显示本站的封面；原站继续处理 3D 首帧。 */
.christmas-letter__loading:not([hidden]) {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: end center;
  padding: 1rem;
  background: #132338 url('/static/christmas-letter-2026.webp') 65% center / cover no-repeat;
}
@media (prefers-reduced-motion: no-preference) {
  .christmas-letter[open] .christmas-letter__paper {
    animation: christmas-letter-unfold .38s ease-out both;
  }
}
@keyframes christmas-letter-unfold {
  from { opacity: .35; transform: translateY(-.9rem); }
  to { opacity: 1; transform: translateY(0); }
}
</style>

<!-- 两个入口共用封面，读纸信和看贺卡各有展开区域。 -->
<div class="christmas-letter-experience">
<details class="christmas-letter" name="christmas-letter-2026">
<summary>
  <span class="christmas-letter__label christmas-letter__open">拆开这封信</span>
  <span class="christmas-letter__label christmas-letter__close">合上信封</span>
</summary>
<div class="christmas-letter__paper">
<p>给刚好路过的你：</p>
<p>写地址的时候，我留了个空。想着这个冬天总会有人拐进这间小站，歇一会儿。原来是你。</p>
<p>愿你今晚吃到一口惦记了很久的东西。愿那条写了又删的消息，有一天可以放心发出去。如果这一年还有哪件事没做完，就先让它也过个圣诞。</p>
<p>谢谢你来。走的时候不用关灯，下次路过，还可以进来坐坐。</p>
<p>圣诞快乐！</p>
<p>—— liuxk</p>
</div>
</details>
<details id="christmas-letter-card" class="christmas-letter__card" name="christmas-letter-2026">
<summary class="christmas-letter__label">
  <span class="christmas-letter__open">翻开 3D 贺卡</span>
  <span class="christmas-letter__close">收起 3D 贺卡</span>
</summary>
<a class="christmas-letter__alternate" href="https://3dcards.theliang.com/letter/iNgwjxQoQd3P" target="_blank" rel="noopener noreferrer">在新标签页打开</a>
<div class="christmas-letter__viewer">
<iframe src="https://3dcards.theliang.com/letter/iNgwjxQoQd3P" title="冬夜月光 3D 圣诞贺卡" loading="lazy"></iframe>
<div class="christmas-letter__loading" role="status" hidden>
  <span class="christmas-letter__label">正在加载 3D 贺卡…</span>
</div>
</div>
</details>
</div>

<script data-pjax>
(() => {
  const card = document.getElementById('christmas-letter-card');
  const frame = card.querySelector('iframe');
  const loading = card.querySelector('.christmas-letter__loading');
  loading.hidden = false;
  frame.addEventListener('load', () => { loading.hidden = true; }, { once: true });

  // 站内切换后可立即预载。直接打开文章时，把 iframe 留到整页遮罩关闭后启动。
  const preloadCard = () => {
    if (frame.isConnected) frame.loading = 'eager';
  };
  if (document.readyState === 'complete') {
    preloadCard();
  } else {
    // 等待文章首屏时先准备连接，减少启动贺卡请求时的建连等待。
    if (!document.getElementById('christmas-card-preconnect')) {
      const connection = document.createElement('link');
      connection.id = 'christmas-card-preconnect';
      connection.rel = 'preconnect';
      connection.href = new URL(frame.src).origin;
      document.head.appendChild(connection);
    }
    window.addEventListener('load', preloadCard, { once: true });
  }
})();
</script>

<small>3D 贺卡使用 <a href="https://github.com/dongliang1993/christmas-cards">Christmas Cards</a> 制作。</small>
