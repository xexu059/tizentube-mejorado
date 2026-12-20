/* TizenTube Mejorado - limpieza extra de anuncios (GPL-3.0, basado en TizenTube de Reis Can) */
(function () {
  if (window.__ttmAdClean) return; window.__ttmAdClean = true;
  var EMPTY_KEYS = { adPlacements: 1, adSlots: 1, adBreakHeartbeatParams: 1, adBreakParams: 1, adParams: 1, playerAds: 1 };
  var AD_RENDERERS = { adSlotRenderer: 1, tvMastheadRenderer: 1, promotedVideoRenderer: 1, compactPromotedVideoRenderer: 1,
    displayAdRenderer: 1, inFeedAdLayoutRenderer: 1, adActionInterstitialRenderer: 1, promotedSparklesWebRenderer: 1,
    promotedSparklesTextSearchRenderer: 1, searchPyvRenderer: 1, bannerPromoRenderer: 1, statementBannerRenderer: 1,
    brandVideoShelfRenderer: 1, brandVideoSingletonRenderer: 1, adBreakServiceRenderer: 1, instreamVideoAdRenderer: 1,
    linearAdSequenceRenderer: 1, playerLegacyDesktopWatchAdsRenderer: 1, mealbarPromoRenderer: 1 };
  function isAdItem(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return false;
    for (var k in o) {
      if (AD_RENDERERS[k]) return true;
      // tarjetas envueltas: { tileRenderer: { ... adSlot ... } } o contenidos marcados como anuncio
      var v = o[k];
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        if (v.isAd === true || v.adSlotMetadata || v.adLayoutMetadata || v.adSlotRenderer) return true;
        if (v.contentType === 'TILE_CONTENT_TYPE_AD' || v.style === 'TILE_STYLE_YTLR_AD') return true;
      }
    }
    return false;
  }
  function clean(o, depth) {
    if (!o || typeof o !== 'object' || depth > 60) return o;
    if (Array.isArray(o)) {
      for (var i = o.length - 1; i >= 0; i--) {
        if (isAdItem(o[i])) o.splice(i, 1); else clean(o[i], depth + 1);
      }
      return o;
    }
    for (var k in o) {
      if (!Object.prototype.hasOwnProperty.call(o, k)) continue;
      if (EMPTY_KEYS[k]) { o[k] = (k === 'playerAds' ? false : (Array.isArray(o[k]) ? [] : undefined)); if (o[k] === undefined) delete o[k]; continue; }
      if (AD_RENDERERS[k]) { delete o[k]; continue; }
      var v = o[k];
      if (v && typeof v === 'object') clean(v, depth + 1);
    }
    return o;
  }
  function safeClean(x) { try { return clean(x, 0); } catch (e) { return x; } }
  // 1) JSON.parse
  var origParse = JSON.parse;
  JSON.parse = function () { return safeClean(origParse.apply(this, arguments)); };
  // 2) fetch -> Response.json()
  if (window.Response && Response.prototype.json) {
    var origJson = Response.prototype.json;
    Response.prototype.json = function () { return origJson.apply(this, arguments).then(safeClean); };
  }
  // 3) ytInitialData / ytInitialPlayerResponse precargados
  ['ytInitialData', 'ytInitialPlayerResponse'].forEach(function (name) {
    var val = window[name];
    try {
      Object.defineProperty(window, name, { configurable: true, get: function () { return val; }, set: function (v) { val = safeClean(v); } });
      if (val) safeClean(val);
    } catch (e) {}
  });
  console.log('[TizenTube Mejorado] limpieza extra de anuncios activa');
})();
