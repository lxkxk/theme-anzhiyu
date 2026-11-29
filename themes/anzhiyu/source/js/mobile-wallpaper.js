/**
 * @description 请求移动端首页壁纸，并记录每轮成功展示的图片。
 *
 * @changeLog
 * - 2026-11-29: Created. 接入 SaintIC 移动端壁纸，支持去重、超时和默认图兜底。
 */

// 改为 false 后，移动端首页使用原来的浅色和深色默认壁纸。
const ENABLE_MOBILE_WALLPAPER_API = true;
const MOBILE_WALLPAPER_API_URL = 'https://hub.saintic.com/openapi/wallpaper/wallhaven?mobile=1&category=general';

// 请求和图片加载共用 4 秒上限，避免移动端首屏长时间等待。
const MOBILE_WALLPAPER_TIMEOUT_MS = 4000;
// 只在接口返回已展示的图片时重试，每次进入首页最多请求 3 次。
const MAX_WALLPAPER_REQUESTS = 3;
// 接口逐张随机返回图片，按 20 张实际展示的图片完成一个本地轮次。
const WALLPAPERS_PER_ROUND = 20;
const WALLPAPER_HISTORY_KEY = 'anzhiyu.mobileWallpaperHistory';

// 记录当前轮次的原图地址，浏览器存储不可用时保留当前页面内的去重能力。
let shownWallpaperSources = [];
let canPersistWallpaperHistory = true;

/**
 * 判断图片是否已在本轮展示。轮次用完时，仍避开上一轮最后一张。
 *
 * @param {string} sourceUrl - SaintIC 返回的原图地址，用于识别同一张壁纸
 * @returns {boolean} 当前是否应跳过该壁纸
 */
function hasShownWallpaper(sourceUrl) {
  if (canPersistWallpaperHistory) {
    try {
      const storedHistory = JSON.parse(window.localStorage.getItem(WALLPAPER_HISTORY_KEY) || '[]');
      shownWallpaperSources = Array.isArray(storedHistory) ? storedHistory : [];
    } catch {
      // 存储被禁用或记录无效时，继续使用页面内的记录。
      canPersistWallpaperHistory = false;
    }
  }

  const isRoundComplete = shownWallpaperSources.length >= WALLPAPERS_PER_ROUND;
  const excludedSources = isRoundComplete ? shownWallpaperSources.slice(-1) : shownWallpaperSources;
  return excludedSources.includes(sourceUrl);
}

/**
 * 在图片实际加载完成且首页仍在展示时记录本次选择。
 *
 * @param {string} sourceUrl - 已加载壁纸的原图地址
 * @returns {boolean} 是否可将这张图片计入本轮并展示
 */
export function rememberShownWallpaper(sourceUrl) {
  // 以展示时的记录为准，避免图片加载期间其他标签页已选用了同一张图。
  if (hasShownWallpaper(sourceUrl)) {
    return false;
  }

  const isRoundComplete = shownWallpaperSources.length >= WALLPAPERS_PER_ROUND;
  shownWallpaperSources = isRoundComplete ? [sourceUrl] : [...shownWallpaperSources, sourceUrl];

  if (canPersistWallpaperHistory) {
    try {
      window.localStorage.setItem(WALLPAPER_HISTORY_KEY, JSON.stringify(shownWallpaperSources));
    } catch {
      // 保留内存中的最新记录，避免写入失败后读回旧的轮次。
      canPersistWallpaperHistory = false;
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
 * 从 SaintIC 随机取一张本轮未展示且能加载的竖图。
 *
 * @param {AbortController} requestController - 本次首页访问持有的请求控制器
 * @returns {Promise<{ image: HTMLImageElement, sourceUrl: string } | null>} 可展示的图片和原图地址，失败时返回 null
 * @reasoning
 * SaintIC 每次只返回一张图，转存地址也可能变化，因此用原图地址去重。
 * 首页确认图片可以展示后才写入记录，访问中断或图片打不开时不消耗本轮名额。
 * @changeLog
 * - 2026-11-29: Created. 增加随机壁纸的重复过滤与加载超时处理。
 */
export async function loadMobileWallpaper(requestController) {
  const { signal } = requestController;
  // 手动关闭接口或访问已经结束时，直接交回首页使用默认图。
  if (!ENABLE_MOBILE_WALLPAPER_API || signal.aborted) {
    return null;
  }

  const timeoutId = window.setTimeout(() => requestController.abort(), MOBILE_WALLPAPER_TIMEOUT_MS);
  try {
    for (let requestCount = 0; requestCount < MAX_WALLPAPER_REQUESTS; requestCount++) {
      // 1. 获取一张随机图，并确认接口返回的地址可以通过 HTTPS 使用。
      const response = await fetch(MOBILE_WALLPAPER_API_URL, { cache: 'no-store', signal });
      if (!response.ok) {
        // 接口故障和限流直接使用默认图，避免继续请求。
        return null;
      }

      const wallpaperResponse = await response.json();
      if (wallpaperResponse?.success !== true) {
        // 接口未报告成功时，响应中可能没有可用的壁纸。
        return null;
      }

      const fileUrl = new URL(wallpaperResponse.data.file_url);
      const sourceUrl = new URL(wallpaperResponse.data.source_url);
      const hasSecureWallpaperUrls = fileUrl.protocol === 'https:' && sourceUrl.protocol === 'https:';
      if (!hasSecureWallpaperUrls) {
        // 使用 HTTPS 地址，避免图片在 HTTPS 页面上被浏览器拦截。
        return null;
      }

      // 2. 只对重复的候选重新请求，避免重复下载图片。
      if (hasShownWallpaper(sourceUrl.href)) {
        continue;
      }

      // 3. 先确认图片本身能打开，首页再决定展示在线图或默认图。
      const image = await loadWallpaperImage(fileUrl.href, signal);
      return image ? { image, sourceUrl: sourceUrl.href } : null;
    }
  } catch {
    // 请求、解析失败或超时时交给首页使用原来的默认图。
    return null;
  } finally {
    window.clearTimeout(timeoutId);
  }

  // 本次请求额度内只有重复图，使用默认图并保留当前去重记录。
  return null;
}
