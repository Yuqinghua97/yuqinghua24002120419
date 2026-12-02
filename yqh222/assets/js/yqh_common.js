/* 京选 · Supabase REST 封装与通用工具 */
(function () {
  'use strict';

  var yqh_config = {
    supabaseUrl: 'https://uicrxvhkfgtfxsrmepmz.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpY3J4dmhrZmd0Znhzcm1lcG16Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU3NTQ3MDIsImV4cCI6MjExMTMzMDcwMn0.xwWciRzW-5u2vvi1pRpqlC3uIuVoVvjIarkxoO9vhdM'
  };

  function yqh_buildQuery(params) {
    var search = new URLSearchParams();
    Object.keys(params || {}).forEach(function (key) {
      var value = params[key];
      if (value !== undefined && value !== null && value !== '') search.set(key, value);
    });
    return search.toString();
  }

  function yqh_request(table, params, options) {
    var url = yqh_config.supabaseUrl + '/rest/v1/' + table + '?' + yqh_buildQuery(params);
    var headers = {
      apikey: yqh_config.anonKey,
      Authorization: 'Bearer ' + yqh_config.anonKey
    };
    if (options && options.count) headers.Prefer = 'count=exact';

    return fetch(url, { headers: headers }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (body) {
          throw new Error('HTTP ' + res.status + ' ' + body);
        });
      }
      return res.json().then(function (data) {
        var total = data.length;
        var range = res.headers.get('Content-Range') || '';
        if (range.indexOf('/') > -1) {
          var parsed = parseInt(range.split('/')[1], 10);
          if (!isNaN(parsed)) total = parsed;
        }
        return { data: data, total: total };
      });
    });
  }

  var yqh_utils = {
    escape: function (value) {
      return String(value === undefined || value === null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },
    price: function (value) {
      var num = Number(value);
      if (isNaN(num)) return '¥0';
      return '¥' + num.toLocaleString('zh-CN', { maximumFractionDigits: 2 });
    },
    sales: function (value) {
      var num = Number(value) || 0;
      if (num >= 10000) {
        var wan = (num / 10000).toFixed(1);
        return wan.replace(/\.0$/, '') + ' 万';
      }
      return String(num);
    },
    date: function (value) {
      var date = new Date(value);
      if (isNaN(date.getTime())) return String(value || '');
      function pad(n) { return n < 10 ? '0' + n : String(n); }
      return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()) +
        ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes());
    },
    stars: function (rating) {
      var filled = Math.round(Number(rating) || 0);
      var out = '';
      for (var i = 1; i <= 5; i += 1) out += i <= filled ? '★' : '☆';
      return out;
    },
    param: function (name) {
      return new URLSearchParams(window.location.search).get(name);
    },
    toast: function (message) {
      var el = document.getElementById('yqh_toast');
      if (!el) return;
      el.textContent = message;
      el.classList.add('yqh_is-visible');
      window.clearTimeout(yqh_utils._toastTimer);
      yqh_utils._toastTimer = window.setTimeout(function () {
        el.classList.remove('yqh_is-visible');
      }, 2200);
    },
    qs: function (selector, scope) {
      return (scope || document).querySelector(selector);
    },
    qsa: function (selector, scope) {
      return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
    }
  };

  window.yqh_api = { request: yqh_request };
  window.yqh_utils = yqh_utils;
})();
