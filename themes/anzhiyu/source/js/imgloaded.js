// 首页一图流加载优化
/**
 * @description 首页和作品页共用默认壁纸预览，首页回访可直接展示已加载的在线壁纸。
 */
(function () {
  const mobileViewport = window.matchMedia("(max-width: 767px)");

  // 只有当前页头的图片才能通知 fullpage-loading.pug，旧主题或上次导航的图片可能较晚返回。
  function revealWallpaper(image) {
    if (!image.isConnected) {
      return;
    }
    image.classList.add("pl-visible");
    document.dispatchEvent(new Event("home-wallpaper-ready"));
  }

  /**
   * 使用原有的渐进容器展示首页壁纸。
   *
   * @param {Object} config - 当前主题的默认图片配置
   * @param {HTMLElement} target - 首页页头
   * @param {HTMLImageElement | null} wallpaperImage - 已加载的在线图片，默认图时为 null
   * @returns {void}
   */
  const executeLoad = (config, target, wallpaperImage) => {
    const container = document.createElement("div");
    container.className = "pl-container";
    target.prepend(container);

    // 同一标签页回访时复用已下载的在线图，不请求与它无关的默认预览。
    if (wallpaperImage) {
      wallpaperImage.alt = "";
      wallpaperImage.className = "pl-img";
      wallpaperImage.style.objectFit = "cover";
      container.appendChild(wallpaperImage);
      revealWallpaper(wallpaperImage);
      return;
    }

    // 两张图并行下载，直接显示已加载的图片节点，任一失败都不影响另一张。
    const isMobile = mobileViewport.matches;
    const previewSrc = isMobile ? config.mobileSmallSrc : config.smallSrc;
    const originalSrc = isMobile ? config.mobileLargeSrc : config.largeSrc;
    const preview = new Image();
    const original = new Image();
    preview.alt = "";
    original.alt = "";
    preview.className = "pl-img pl-blur";
    original.className = "pl-img pl-original";
    preview.onload = () => revealWallpaper(preview);
    preview.onerror = () => preview.remove();
    original.onerror = () => original.remove();
    original.addEventListener("load", () => {
      if (!original.isConnected) {
        return;
      }
      revealWallpaper(original);

      // 原图先到或两图在同一帧命中缓存时，浏览器可能跳过过渡，不会触发 transitionend。
      if (!preview.classList.contains("pl-visible") || getComputedStyle(original).opacity === "1") {
        preview.remove();
        return;
      }

      // 开场动画与下载无关。只有高清层完全淡入后才能移除底下的预览。
      original.addEventListener("transitionend", () => preview.remove(), { once: true });
    }, { once: true });

    if (previewSrc && previewSrc !== originalSrc) {
      preview.fetchPriority = "high";
      container.appendChild(preview);
      preview.src = previewSrc;
    }
    if (isMobile) {
      original.fetchPriority = "high";
    }
    container.appendChild(original);
    original.src = originalSrc;
  };

  const ldconfig = {
    light: {
      smallSrc: "/static/wallpaper/desktop-light.jpg", // 电脑浅色预览，换原图时同步更新。
      largeSrc: "https://bu.dusays.com/2026/05/07/69fc91fca2eb4.png", //浅色模式 大图链接 最终显示的图片
      mobileSmallSrc: "/static/wallpaper/mobile-light.jpg", // 手机浅色预览
      mobileLargeSrc: "https://bu.dusays.com/2026/05/07/69fc92f2bc433.jpg", //手机端浅色大图链接 最终显示的图片
      // mobileSmallSrc: 'https://i.imgs.ovh/2026/02/11/yID2rq.jpeg', //手机端浅色小图链接 尽可能配置小于100k的图片
      // mobileLargeSrc: 'https://i.imgs.ovh/2026/02/11/yID2rq.jpeg', //手机端浅色大图链接 最终显示的图片
      // mobileSmallSrc: 'https://bu.dusays.com/2026/10/06/6ac3ca83a4257.jpg', //手机端浅色小图链接 尽可能配置小于100k的图片
      // mobileLargeSrc: 'https://bu.dusays.com/2026/10/06/6ac3ca83a4257.jpg', //手机端浅色大图链接 最终显示的图片
      enableRoutes: ["/"],
    },
    dark: {
      smallSrc: "/static/wallpaper/desktop-dark.jpg", // 电脑深色预览
      largeSrc: "https://bu.dusays.com/2026/05/07/69fc91fb121ef.png", //深色模式 大图链接 最终显示的图片
      // mobileSmallSrc: 'https://bu.dusays.com/2026/05/07/69fc91f9bc021.jpg', //手机端深色模式小图链接 尽可能配置小于100k的图片
      // mobileLargeSrc: 'https://bu.dusays.com/2026/05/07/69fc91f9bc021.jpg', //手机端深色大图链接 最终显示的图片
      // mobileSmallSrc: 'https://i.imgs.ovh/2026/01/29/yMUqmq.jpeg', //手机端深色模式小图链接 尽可能配置小于100k的图片
      // mobileLargeSrc: 'https://i.imgs.ovh/2026/01/29/yMUqmq.jpeg', //手机端深色大图链接 最终显示的图片
      // mobileSmallSrc: 'https://bu.dusays.com/2026/10/06/6ac3ca839cde0.jpg', //手机端深色模式小图链接 尽可能配置小于100k的图片
      // mobileLargeSrc: 'https://bu.dusays.com/2026/10/06/6ac3ca839cde0.jpg', //手机端深色大图链接 最终显示的图片
      mobileSmallSrc: "/static/wallpaper/mobile-dark.jpg", // 手机深色预览
      mobileLargeSrc: "https://bu.dusays.com/2026/05/07/69fc834b7e92b.jpg", // 手机深色原图
      enableRoutes: ["/"],
    },
  };

  // 每个首页页头对应一次访问。切换主题时沿用已选的在线图，默认图则跟随主题。
  let activeWallpaperVisit = null;

  const HOME_VISIT_STORAGE_KEYS = {
    mobile: "anzhiyu.mobileHomeVisited",
    desktop: "anzhiyu.desktopHomeVisited",
  };
  // 会话存储不可用时，同一页面内的站内导航仍能识别之前的访问。
  const visitedHomeLayouts = new Set();

  const observer = new MutationObserver(() => {
    const visit = activeWallpaperVisit;
    const shouldUpdateDefaultWallpaper =
      visit?.target.isConnected &&
      (visit.isFirstHomePage ||
        visit.target.classList.contains("works-header")) &&
      !visit.controller &&
      !visit.hasOnlineWallpaper;

    if (shouldUpdateDefaultWallpaper) {
      initProgressiveLoad(visit.target);
    }
  });

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  document.addEventListener("pjax:success", () => initHomeWallpaper());
  window.addEventListener("pageshow", (event) => {
    // 浏览器从缓存恢复首页时，页头仍是原来的节点，但这次返回需要换一张。
    const isRestoredHomepage =
      event.persisted && activeWallpaperVisit?.isFirstHomePage;
    if (isRestoredHomepage) {
      initHomeWallpaper(true);
    }
  });
  // 首页脚本提前到 body 开头，缓存命中时可能比页头先就绪。其余页面仍在页尾初始化。
  if (
    !document.getElementById("page-header") &&
    document.readyState === "loading"
  ) {
    document.addEventListener("home-header-ready", () => initHomeWallpaper(), {
      once: true,
    });
  } else {
    initHomeWallpaper();
  }

  /**
   * 按当前主题展示首页壁纸，并替换上一次的显示容器。
   *
   * @param {HTMLElement} target - 当前访问的首页页头
   * @param {HTMLImageElement | null} [wallpaperImage=null] - 在线图片，未取得时使用当前主题默认图
   * @returns {void}
   */
  function initProgressiveLoad(target, wallpaperImage = null) {
    const currentTheme =
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "dark"
        : "light";
    target.querySelector(".pl-container")?.remove();
    executeLoad(ldconfig[currentTheme], target, wallpaperImage);
  }

  /**
   * 记录当前端的首页访问，并判断同一标签页是否已经展示过这一端的首页。
   *
   * @param {'mobile'|'desktop'} wallpaperLayout - 当前首页使用的壁纸端类型
   * @returns {boolean} 此前已到过首页时返回 true，会话存储不可用时以当前文档内的记录为准。
   */
  function recordHomeVisit(wallpaperLayout) {
    const hasPreviousVisitInDocument = visitedHomeLayouts.has(wallpaperLayout);
    visitedHomeLayouts.add(wallpaperLayout);

    const visitStorageKey = HOME_VISIT_STORAGE_KEYS[wallpaperLayout];
    try {
      const hasPreviousVisitInTab =
        window.sessionStorage.getItem(visitStorageKey) === "true";
      if (hasPreviousVisitInTab) {
        return true;
      }

      window.sessionStorage.setItem(visitStorageKey, "true");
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
   * - 2026-11-29: 桌面端沿用首次展示默认图的规则，并单独记录首页访问。
   */
  async function initHomeWallpaper(isRestoredVisit = false) {
    // 1. 根据页头是否被替换，判断是否开始一次新的首页访问。
    // 作品列表复用明暗默认图，只有下方判断为首页根路径时才记录访问和随机换图。
    const target = document.querySelector(
      "#page-header.full_page, #page-header.works-header",
    );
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
    const isFirstHomePage =
      pathname === siteRoot || pathname === siteRoot + "index.html";
    const visit = {
      target,
      isFirstHomePage,
      controller: null,
      hasOnlineWallpaper: false,
    };
    activeWallpaperVisit = visit;

    // 2. 同一标签页首次展示当前端的首页时使用默认图，后续访问才请求在线图。
    const isMobileAtEntry = mobileViewport.matches;
    const wallpaperLayout = isMobileAtEntry ? "mobile" : "desktop";
    const canUseOnlineWallpaper =
      isFirstHomePage && typeof AbortController !== "undefined";
    const isReturningHomeVisit =
      canUseOnlineWallpaper && recordHomeVisit(wallpaperLayout);
    if (!isReturningHomeVisit) {
      initProgressiveLoad(target);
      return;
    }

    visit.controller = new AbortController();
    let wallpaperService;
    let onlineWallpaper = null;
    try {
      wallpaperService = await import("./mobile-wallpaper.js?3");
      onlineWallpaper = await wallpaperService.loadHomeWallpaper(
        visit.controller,
        wallpaperLayout,
      );
    } catch {
      // 独立模块无法加载时，首页仍可使用原来的默认图。
    }

    // 3. 请求结束前若已离开首页，丢弃结果，避免计入本轮展示。
    const isCurrentVisit = activeWallpaperVisit === visit && target.isConnected;
    if (!isCurrentVisit) {
      return;
    }

    visit.controller = null;
    // 请求期间跨过宽度断点时，使用当前端的默认图，避免显示另一端的在线图。
    const isSameWallpaperLayout = mobileViewport.matches === isMobileAtEntry;
    const canShowOnlineWallpaper =
      onlineWallpaper !== null &&
      isSameWallpaperLayout &&
      wallpaperService.rememberShownWallpaper(
        onlineWallpaper.sourceUrl,
        wallpaperLayout,
      );
    visit.hasOnlineWallpaper = canShowOnlineWallpaper;
    initProgressiveLoad(
      target,
      canShowOnlineWallpaper ? onlineWallpaper.image : null,
    );
  }
})();
