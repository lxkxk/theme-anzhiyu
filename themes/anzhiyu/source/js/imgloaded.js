// 首页一图流加载优化
/**
 * @description 实现medium的渐进加载背景的效果
 */
(function () {
  class ProgressiveLoad {
    constructor(smallSrc, largeSrc) {
      this.smallSrc = smallSrc;
      this.largeSrc = largeSrc;
      this.initTpl();
      this.container.addEventListener('animationend', () => {
        this.smallStage.style.display = 'none';
      }, { once: true });
    }

    initTpl() {
      this.container = document.createElement('div');
      this.smallStage = document.createElement('div');
      this.largeStage = document.createElement('div');
      this.smallImg = new Image();
      this.largeImg = new Image();
      this.container.className = 'pl-container';
      this.smallStage.className = 'pl-img pl-blur';
      this.largeStage.className = 'pl-img';
      this.container.appendChild(this.smallStage);
      this.container.appendChild(this.largeStage);
      this.smallImg.onload = this._onSmallLoaded.bind(this);
      this.largeImg.onload = this._onLargeLoaded.bind(this);
    }

    progressiveLoad() {
      this.smallImg.src = this.smallSrc;
      this.largeImg.src = this.largeSrc;
    }

    _onLargeLoaded() {
      this.largeStage.classList.add('pl-visible');
      this.largeStage.style.backgroundImage = `url('${this.largeSrc}')`;
    }

    _onSmallLoaded() {
      this.smallStage.classList.add('pl-visible');
      this.smallStage.style.backgroundImage = `url('${this.smallSrc}')`;
    }
  }

  const mobileViewport = window.matchMedia('(max-width: 767px)');

  /**
   * 使用原有的渐进容器展示首页壁纸。
   *
   * @param {Object} config - 当前主题的默认图片配置
   * @param {HTMLElement} target - 首页页头
   * @param {HTMLImageElement | null} wallpaperImage - 已加载的在线图片，默认图时为 null
   * @returns {void}
   */
  const executeLoad = (config, target, wallpaperImage) => {
    // console.log('执行渐进背景替换');
    const isMobile = mobileViewport.matches;
    const loader = new ProgressiveLoad(
      isMobile ? config.mobileSmallSrc : config.smallSrc,
      isMobile ? config.mobileLargeSrc : config.largeSrc
    );
    target.prepend(loader.container);

    // 在线图已经加载成功，直接复用图片元素，避免重新从图床加载。
    if (wallpaperImage) {
      wallpaperImage.alt = '';
      wallpaperImage.className = 'pl-img pl-visible';
      wallpaperImage.style.objectFit = 'cover';
      loader.largeStage.replaceWith(wallpaperImage);
      return;
    }

    loader.progressiveLoad();
  };

  const ldconfig = {
    light: {
      smallSrc: 'https://bu.dusays.com/2026/05/07/69fc91fca2eb4.png', //浅色模式 小图链接 尽可能配置小于100k的图片 
      largeSrc: 'https://bu.dusays.com/2026/05/07/69fc91fca2eb4.png', //浅色模式 大图链接 最终显示的图片
      mobileSmallSrc: 'https://bu.dusays.com/2026/05/07/69fc92f2bc433.jpg', //手机端浅色小图链接 尽可能配置小于100k的图片
      mobileLargeSrc: 'https://bu.dusays.com/2026/05/07/69fc92f2bc433.jpg', //手机端浅色大图链接 最终显示的图片
      // mobileSmallSrc: 'https://i.imgs.ovh/2026/02/11/yID2rq.jpeg', //手机端浅色小图链接 尽可能配置小于100k的图片
      // mobileLargeSrc: 'https://i.imgs.ovh/2026/02/11/yID2rq.jpeg', //手机端浅色大图链接 最终显示的图片
      // mobileSmallSrc: 'https://bu.dusays.com/2026/10/06/6ac3ca83a4257.jpg', //手机端浅色小图链接 尽可能配置小于100k的图片
      // mobileLargeSrc: 'https://bu.dusays.com/2026/10/06/6ac3ca83a4257.jpg', //手机端浅色大图链接 最终显示的图片
      enableRoutes: ['/'],
    },
    dark: {
      smallSrc: 'https://bu.dusays.com/2026/05/07/69fc91fb121ef.png', //深色模式 小图链接 尽可能配置小于100k的图片 
      largeSrc: 'https://bu.dusays.com/2026/05/07/69fc91fb121ef.png', //深色模式 大图链接 最终显示的图片
      // mobileSmallSrc: 'https://bu.dusays.com/2026/05/07/69fc91f9bc021.jpg', //手机端深色模式小图链接 尽可能配置小于100k的图片
      // mobileLargeSrc: 'https://bu.dusays.com/2026/05/07/69fc91f9bc021.jpg', //手机端深色大图链接 最终显示的图片
      // mobileSmallSrc: 'https://i.imgs.ovh/2026/01/29/yMUqmq.jpeg', //手机端深色模式小图链接 尽可能配置小于100k的图片
      // mobileLargeSrc: 'https://i.imgs.ovh/2026/01/29/yMUqmq.jpeg', //手机端深色大图链接 最终显示的图片
      // mobileSmallSrc: 'https://bu.dusays.com/2026/10/06/6ac3ca839cde0.jpg', //手机端深色模式小图链接 尽可能配置小于100k的图片
      // mobileLargeSrc: 'https://bu.dusays.com/2026/10/06/6ac3ca839cde0.jpg', //手机端深色大图链接 最终显示的图片
      mobileSmallSrc: 'https://bu.dusays.com/2026/05/07/69fc834b7e92b.jpg', //手机端浅色小图链接 尽可能配置小于100k的图片
      mobileLargeSrc: 'https://bu.dusays.com/2026/05/07/69fc834b7e92b.jpg', //手机端浅色大图链接 最终显示的图片
      enableRoutes: ['/'],
    },
  };

  // 每个首页页头对应一次访问。切换主题时沿用已选的在线图，默认图则跟随主题。
  let activeWallpaperVisit = null;

  const MOBILE_HOME_VISIT_STORAGE_KEY = 'anzhiyu.mobileHomeVisited';
  // 会话存储不可用时，同一页面内的站内导航仍能识别之前的访问。
  let hasVisitedMobileHomeInDocument = false;

  const observer = new MutationObserver(() => {
    const visit = activeWallpaperVisit;
    const shouldUpdateDefaultWallpaper = visit?.isFirstHomePage && visit.target.isConnected &&
      !visit.controller && !visit.hasOnlineWallpaper;

    if (shouldUpdateDefaultWallpaper) {
      initProgressiveLoad(visit.target);
    }
  });

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"]
  });

  document.addEventListener('pjax:success', () => initHomeWallpaper());
  window.addEventListener('pageshow', event => {
    // 浏览器从缓存恢复首页时，页头仍是原来的节点，但这次返回需要换一张。
    const isRestoredMobileHomepage = event.persisted && mobileViewport.matches && activeWallpaperVisit?.isFirstHomePage;
    if (isRestoredMobileHomepage) {
      initHomeWallpaper(true);
    }
  });
  initHomeWallpaper();

  /**
   * 按当前主题展示首页壁纸，并替换上一次的显示容器。
   *
   * @param {HTMLElement} target - 当前访问的首页页头
   * @param {HTMLImageElement | null} [wallpaperImage=null] - 在线图片，未取得时使用当前主题默认图
   * @returns {void}
   */
  function initProgressiveLoad(target, wallpaperImage = null) {
    const currentTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    target.querySelector('.pl-container')?.remove();
    executeLoad(ldconfig[currentTheme], target, wallpaperImage);
  }

  /**
   * 记录移动端首页访问，并判断本标签页之前是否到过首页。
   *
   * @returns {boolean} 此前已到过首页时返回 true，会话存储不可用时以当前文档内的记录为准。
   */
  function recordMobileHomeVisit() {
    const hasPreviousVisitInDocument = hasVisitedMobileHomeInDocument;
    hasVisitedMobileHomeInDocument = true;

    try {
      const hasPreviousVisitInTab = window.sessionStorage.getItem(MOBILE_HOME_VISIT_STORAGE_KEY) === 'true';
      if (hasPreviousVisitInTab) {
        return true;
      }

      window.sessionStorage.setItem(MOBILE_HOME_VISIT_STORAGE_KEY, 'true');
    } catch {
      // 会话存储被禁用时，使用当前文档内的访问记录。
    }

    return hasPreviousVisitInDocument;
  }

  /**
   * 首页直接打开、刷新或从其他页面返回时，创建一次新的壁纸加载。
   *
   * @param {boolean} [isRestoredVisit=false] - 是否从浏览器的前进后退缓存恢复
   * @returns {Promise<void>} 本次换图处理结束
   * @reasoning
   * 站内导航会替换页头，旧请求可能晚于新页面返回。以当前访问为准，避免把旧图放进新首页。
   * @changeLog
   * - 2026-11-29: Created. 将首次渲染与返回首页的随机壁纸加载统一到同一入口。
   * - 2026-11-29: 同一标签页首次到首页时展示默认图，后续访问再请求在线壁纸。
   */
  async function initHomeWallpaper(isRestoredVisit = false) {
    // 1. 根据页头是否被替换，判断是否开始一次新的首页访问。
    const target = document.querySelector('#page-header.full_page');
    if (!isRestoredVisit && target === activeWallpaperVisit?.target) {
      return;
    }

    activeWallpaperVisit?.controller?.abort();
    activeWallpaperVisit = null;
    if (!target) {
      // 文章等页面没有首页页头，不需要加载首页壁纸。
      return;
    }

    const siteRoot = GLOBAL_CONFIG.root;
    const pathname = window.location.pathname;
    const isFirstHomePage = pathname === siteRoot || pathname === siteRoot + 'index.html';
    const visit = { target, isFirstHomePage, controller: null, hasOnlineWallpaper: false };
    activeWallpaperVisit = visit;

    // 2. 同一标签页首次到移动端首页时先展示默认图，从第二次访问开始才请求在线图。
    const canUseOnlineWallpaper = mobileViewport.matches && isFirstHomePage && typeof AbortController !== 'undefined';
    const isReturningMobileHomeVisit = canUseOnlineWallpaper && recordMobileHomeVisit();
    if (!isReturningMobileHomeVisit) {
      initProgressiveLoad(target);
      return;
    }

    visit.controller = new AbortController();
    let wallpaperService;
    let onlineWallpaper = null;
    try {
      wallpaperService = await import('./mobile-wallpaper.js');
      onlineWallpaper = await wallpaperService.loadMobileWallpaper(visit.controller);
    } catch {
      // 独立模块无法加载时，首页仍可使用原来的默认图。
    }

    // 3. 请求结束前若已离开首页，丢弃结果，避免计入本轮展示。
    const isCurrentVisit = activeWallpaperVisit === visit && target.isConnected;
    if (!isCurrentVisit) {
      return;
    }

    visit.controller = null;
    const canShowOnlineWallpaper = onlineWallpaper !== null && mobileViewport.matches &&
      wallpaperService.rememberShownWallpaper(onlineWallpaper.sourceUrl);
    visit.hasOnlineWallpaper = canShowOnlineWallpaper;
    initProgressiveLoad(target, canShowOnlineWallpaper ? onlineWallpaper.image : null);
  }

})();
