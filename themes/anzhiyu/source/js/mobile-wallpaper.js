/**
 * @description 按移动端和桌面端请求首页壁纸，并分别记录每轮成功展示的图片。
 *
 * @changeLog
 * - 2026-11-29: Created. 接入 SaintIC 移动端壁纸，支持去重、超时和默认图兜底。
 * - 2026-11-29: 桌面端复用壁纸请求，使用独立开关和去重记录。
 */

// 改为 false 后，移动端首页使用原来的浅色和深色默认壁纸。
const ENABLE_MOBILE_WALLPAPER_API = true;
// 改为 false 后，桌面端首页使用原来的浅色和深色默认壁纸。
const ENABLE_DESKTOP_WALLPAPER_API = true;

const WALLHAVEN_WALLPAPER_API_URL = 'https://hub.saintic.com/openapi/wallpaper/wallhaven';
const MOBILE_WALLPAPER_API_URL = WALLHAVEN_WALLPAPER_API_URL + '?mobile=1&category=general';
const DESKTOP_WALLPAPER_API_URL = WALLHAVEN_WALLPAPER_API_URL + '?category=general';

// 请求和图片加载共用 4 秒上限，避免首页壁纸长时间等待。
const WALLPAPER_TIMEOUT_MS = 4000;
// 图片重复或不符合桌面端方向时可以重试，每次访问最多请求 3 次。
const MAX_WALLPAPER_REQUESTS = 3;
// 接口逐张随机返回图片，每端展示 20 张后开始下一轮。
const WALLPAPERS_PER_ROUND = 20;

// 两端分别保存当前轮次。浏览器存储不可用时，仍可在当前页面内去重。
const wallpaperSettings = {
  mobile: {
    enabled: ENABLE_MOBILE_WALLPAPER_API,
    apiUrl: MOBILE_WALLPAPER_API_URL,
    history: { storageKey: 'anzhiyu.mobileWallpaperHistory', shownSources: [], canPersist: true },
  },
  desktop: {
    enabled: ENABLE_DESKTOP_WALLPAPER_API,
    apiUrl: DESKTOP_WALLPAPER_API_URL,
    history: { storageKey: 'anzhiyu.desktopWallpaperHistory', shownSources: [], canPersist: true },
  },
};

/**
 * 判断图片是否已在本轮展示。轮次用完时，仍避开上一轮最后一张。
 *
 * @param {Object} wallpaperHistory - 当前端的存储键、已展示地址和存储可用状态
 * @param {string} sourceUrl - SaintIC 返回的原图地址，用于识别同一张壁纸
 * @returns {boolean} 当前是否应跳过该壁纸
 */
function hasShownWallpaper(wallpaperHistory, sourceUrl) {
  if (wallpaperHistory.canPersist) {
    try {
      const storedHistory = JSON.parse(window.localStorage.getItem(wallpaperHistory.storageKey) || '[]');
      wallpaperHistory.shownSources = Array.isArray(storedHistory) ? storedHistory : [];
    } catch {
      // 存储被禁用或记录无效时，继续使用页面内的记录。
      wallpaperHistory.canPersist = false;
    }
  }

  const shownWallpaperSources = wallpaperHistory.shownSources;
  const isRoundComplete = shownWallpaperSources.length >= WALLPAPERS_PER_ROUND;
  const excludedSources = isRoundComplete ? shownWallpaperSources.slice(-1) : shownWallpaperSources;
  return excludedSources.includes(sourceUrl);
}

/**
 * 在图片实际加载完成且首页仍在展示时记录本次选择。
 *
 * @param {string} sourceUrl - 已加载壁纸的原图地址
 * @param {'mobile'|'desktop'} [wallpaperLayout='mobile'] - 本次图片展示所在端
 * @returns {boolean} 是否可将这张图片计入本轮并展示
 */
export function rememberShownWallpaper(sourceUrl, wallpaperLayout = 'mobile') {
  const wallpaperHistory = wallpaperSettings[wallpaperLayout].history;
  // 以展示时的记录为准，避免图片加载期间其他标签页已选用了同一张图。
  if (hasShownWallpaper(wallpaperHistory, sourceUrl)) {
    return false;
  }

  const shownWallpaperSources = wallpaperHistory.shownSources;
  const isRoundComplete = shownWallpaperSources.length >= WALLPAPERS_PER_ROUND;
  wallpaperHistory.shownSources = isRoundComplete ? [sourceUrl] : [...shownWallpaperSources, sourceUrl];

  if (wallpaperHistory.canPersist) {
    try {
      window.localStorage.setItem(wallpaperHistory.storageKey, JSON.stringify(wallpaperHistory.shownSources));
    } catch {
      // 保留内存中的最新记录，避免写入失败后读回旧的轮次。
      wallpaperHistory.canPersist = false;
    }
  }
  return true;
}

/**
 * 加载图片，确认地址可用后将同一个图片元素交给首页展示。
 *
 * @param {string} fileUrl - SaintIC 提供的图片地址
 * @param {AbortSignal} signal - 首页离开或超时时触发的取消信号
 * @returns {Promise<HTMLImageElement | null>} 已加载的图片，取消或加载失败时返回 null
 */
function loadWallpaperImage(fileUrl, signal) {
  // 页面已经离开或到达超时时，不再下载这张图片。
  if (signal.aborted) {
    return Promise.resolve(null);
  }

  return new Promise(resolve => {
    const wallpaperImage = new Image();

    /**
     * 结束加载并清理事件，避免已展示的图片继续持有请求控制器。
     *
     * @param {HTMLImageElement | null} loadedImage - 成功加载的图片，失败时为 null
     * @returns {void}
     */
    const finishLoading = loadedImage => {
      signal.removeEventListener('abort', cancelLoading);
      wallpaperImage.onload = null;
      wallpaperImage.onerror = null;
      resolve(loadedImage);
    };

    /**
     * 在超时或离开首页时终止图片加载。
     *
     * @returns {void}
     */
    const cancelLoading = () => {
      finishLoading(null);
      wallpaperImage.removeAttribute('src');
    };

    signal.addEventListener('abort', cancelLoading, { once: true });
    wallpaperImage.onload = () => finishLoading(wallpaperImage);
    wallpaperImage.onerror = () => finishLoading(null);
    wallpaperImage.src = fileUrl;
  });
}

/**
 * 从 SaintIC 随机取一张适合当前端且本轮未展示的壁纸。
 *
 * @param {AbortController} requestController - 本次首页访问持有的请求控制器
 * @param {'mobile'|'desktop'} [wallpaperLayout='mobile'] - 决定接口参数和去重记录的端类型
 * @returns {Promise<{ image: HTMLImageElement, sourceUrl: string } | null>} 可展示的图片和原图地址，失败时返回 null
 * @reasoning
 * SaintIC 每次只返回一张图，转存地址也可能变化，因此用原图地址去重。
 * 首页确认图片可以展示后才写入记录，访问中断或图片打不开时不消耗本轮名额。
 * @changeLog
 * - 2026-11-29: Created. 增加随机壁纸的重复过滤与加载超时处理。
 * - 2026-11-29: 根据当前端选择请求参数，并在下载前校验桌面候选图的方向。
 */
export async function loadHomeWallpaper(requestController, wallpaperLayout = 'mobile') {
  const { signal } = requestController;
  const { enabled, apiUrl, history } = wallpaperSettings[wallpaperLayout];
  // 手动关闭接口或访问已经结束时，直接交回首页使用默认图。
  if (!enabled || signal.aborted) {
    return null;
  }

  const isDesktopWallpaper = wallpaperLayout === 'desktop';
  const timeoutId = window.setTimeout(() => requestController.abort(), WALLPAPER_TIMEOUT_MS);
  try {
    for (let requestCount = 0; requestCount < MAX_WALLPAPER_REQUESTS; requestCount++) {
      // 1. 获取一张随机图，并确认接口返回的地址可以通过 HTTPS 使用。
      const response = await fetch(apiUrl, { cache: 'no-store', signal });
      if (!response.ok) {
        // 接口故障和限流直接使用默认图，避免继续请求。
        return null;
      }

      const wallpaperResponse = await response.json();
      if (wallpaperResponse?.success !== true) {
        // 接口未报告成功时，响应中可能没有可用的壁纸。
        return null;
      }

      const wallpaperCandidate = wallpaperResponse.data;
      const fileUrl = new URL(wallpaperCandidate.file_url);
      const sourceUrl = new URL(wallpaperCandidate.source_url);
      const hasSecureWallpaperUrls = fileUrl.protocol === 'https:' && sourceUrl.protocol === 'https:';
      if (!hasSecureWallpaperUrls) {
        // 使用 HTTPS 地址，避免图片在 HTTPS 页面上被浏览器拦截。
        return null;
      }

      // 2. 确认桌面图为横图，并跳过本轮已展示的图片，避免无效下载。
      if (isDesktopWallpaper) {
        const [wallpaperWidth, wallpaperHeight] = String(wallpaperCandidate.resolution ?? '').split('x').map(Number);
        const isLandscape = Number.isFinite(wallpaperWidth) && wallpaperWidth > wallpaperHeight && wallpaperHeight > 0;
        if (!isLandscape) {
          continue;
        }
      }

      if (hasShownWallpaper(history, sourceUrl.href)) {
        continue;
      }

      // 3. 先确认图片本身能打开，首页再决定展示在线图或默认图。
      const image = await loadWallpaperImage(fileUrl.href, signal);
      if (!image) {
        // 图床加载失败时使用当前主题的默认图。
        return null;
      }

      // 如果图床实际提供的图片与接口尺寸不一致，仍按加载后的尺寸判断。
      const isIncompatibleDesktopImage = isDesktopWallpaper && image.naturalWidth <= image.naturalHeight;
      if (isIncompatibleDesktopImage) {
        continue;
      }

      return { image, sourceUrl: sourceUrl.href };
    }
  } catch {
    // 请求、解析失败或超时时交给首页使用原来的默认图。
    return null;
  } finally {
    window.clearTimeout(timeoutId);
  }

  // 本次请求额度内没有合适的候选，使用默认图并保留当前去重记录。
  return null;
}

// 保留已发布的移动端入口，让发布前打开的页面仍能调用这个模块。
export { loadHomeWallpaper as loadMobileWallpaper };
