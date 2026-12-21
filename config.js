/* 全站文字設定(首頁 與 編輯頁 共用)
 * 文字來源優先順序:預設值 < texts.json(已發布) < 本機編輯(localStorage)
 * 要新增可編輯的文字:在 FIELDS 加一筆,再到 index.html 用 T.key 顯示即可。
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'myapp_texts_v1';

  var FIELDS = [
    { group: '共用(標題列)', key: 'headerTitle', label: '標題列左側文字',                 def: '模板樣式App' },
    { group: '共用(標題列)', key: 'menuTitle',   label: '標題列右側文字(同時是瀏覽器分頁標題)', def: '系統選單' },

    { group: '綠色頁面(已上鎖)', key: 'greenStatus', label: '上方小字', def: '已上鎖，可進入APP' },
    { group: '綠色頁面(已上鎖)', key: 'greenApp',    label: '大字',     def: 'APP' },

    { group: '黃色頁面(解鎖中)', key: 'yellowStatus', label: '上方小字', def: '解鎖中，尚無定位資訊...' },
    { group: '黃色頁面(解鎖中)', key: 'yellowApp',    label: '大字',     def: '解鎖中' },

    { group: '紅色頁面(未上鎖)', key: 'redStatus', label: '上方小字', def: '未上鎖，不得進入管制區域' },
    { group: '紅色頁面(未上鎖)', key: 'redApp',    label: '大字',     def: '未上鎖' },

    { group: '按鈕(三個頁面共用)', key: 'btn1', label: '按鈕一(綠色圓圈)', def: '按鈕一' },
    { group: '按鈕(三個頁面共用)', key: 'btn2', label: '按鈕二(紅色圓圈)', def: '按鈕二' },

    { group: '其他', key: 'desktopNotice', label: '用電腦開啟時顯示的提示', def: '此頁面僅支援手機瀏覽,請使用手機開啟。' }
  ];

  var KEYS = FIELDS.map(function (f) { return f.key; });

  function defaults() {
    var o = {};
    FIELDS.forEach(function (f) { o[f.key] = f.def; });
    return o;
  }

  // 只收已知欄位、且必須是字串
  function clean(obj) {
    var o = {};
    if (!obj || typeof obj !== 'object') return o;
    KEYS.forEach(function (k) {
      if (typeof obj[k] === 'string') o[k] = obj[k];
    });
    return o;
  }

  function assign(target) {
    for (var i = 1; i < arguments.length; i++) {
      var s = arguments[i];
      for (var k in s) if (Object.prototype.hasOwnProperty.call(s, k)) target[k] = s[k];
    }
    return target;
  }

  function readLocal() {
    try { return clean(JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')); }
    catch (e) { return {}; }
  }

  function writeLocal(obj) {
    try {
      if (Object.keys(obj).length) localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
      else localStorage.removeItem(STORAGE_KEY);
      return true;
    } catch (e) { return false; }
  }

  // 同步取得:預設 + 本機編輯(先畫出畫面,避免閃爍)
  function current() { return assign({}, defaults(), readLocal()); }

  // 非同步取得:預設 + texts.json + 本機編輯
  // base = texts.json 所在資料夾的相對路徑(首頁用 '',編輯頁用 '../')
  function load(base, cb) {
    function done(published) {
      var local = readLocal();
      cb(assign({}, defaults(), published, local), { published: published, local: local });
    }
    if (!window.fetch) return done({});
    fetch((base || '') + 'texts.json', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (j) { done(clean(j)); })
      .catch(function () { done({}); });
  }

  window.AppText = {
    STORAGE_KEY: STORAGE_KEY,
    FIELDS: FIELDS,
    defaults: defaults,
    clean: clean,
    assign: assign,
    readLocal: readLocal,
    writeLocal: writeLocal,
    current: current,
    load: load
  };
})();
