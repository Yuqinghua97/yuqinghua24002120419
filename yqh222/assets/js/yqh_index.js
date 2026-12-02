/* 首页：商品列表 / 筛选 / 搜索 / 排序 / 分页 */
(function () {
  'use strict';

  var U = window.yqh_utils;
  var PAGE_SIZE = 6;
  var SORTS = ['sales.desc', 'price.asc', 'price.desc', 'rating.desc', 'created_at.desc'];

  var grid = document.getElementById('yqh_product-grid');
  var pager = document.getElementById('yqh_pager');
  var resultText = document.getElementById('yqh_result-text');
  var sortSelect = document.getElementById('yqh_sort-select');
  var searchForm = document.getElementById('yqh_search-form');
  var searchInput = document.getElementById('yqh_search-input');
  var chips = U.qsa('#yqh_category-chips .yqh_chip');

  var state = {
    page: parseInt(U.param('page'), 10) || 1,
    category: U.param('category') || '',
    keyword: U.param('q') || '',
    sort: U.param('sort') || 'sales.desc'
  };
  if (state.page < 1) state.page = 1;
  if (SORTS.indexOf(state.sort) < 0) state.sort = 'sales.desc';

  function syncControls() {
    sortSelect.value = state.sort;
    searchInput.value = state.keyword;
    chips.forEach(function (chip) {
      chip.classList.toggle('yqh_is-active', chip.dataset.category === state.category);
    });
  }

  function syncUrl() {
    var params = new URLSearchParams();
    if (state.page > 1) params.set('page', state.page);
    if (state.category) params.set('category', state.category);
    if (state.keyword) params.set('q', state.keyword);
    if (state.sort !== 'sales.desc') params.set('sort', state.sort);
    var query = params.toString();
    window.history.replaceState(null, '', query ? '?' + query : window.location.pathname);
  }

  function renderSkeleton() {
    var html = '';
    for (var i = 0; i < PAGE_SIZE; i += 1) html += '<div class="yqh_skeleton"></div>';
    grid.innerHTML = html;
    pager.innerHTML = '';
  }

  function cardHtml(product) {
    var hasDiscount = Number(product.original_price) > Number(product.price);
    var fallback = (product.brand || product.name || '京').trim().slice(0, 1);
    var badge = product.is_self_operated
      ? '<span class="yqh_badge">京东自营</span>'
      : '<span class="yqh_badge yqh_badge-ghost">品牌旗舰店</span>';

    return '<article class="yqh_card">' +
      '<a class="yqh_card-link" href="product.html?id=' + encodeURIComponent(product.id) + '">' +
        '<figure class="yqh_card-media" data-fallback="' + U.escape(fallback) + '">' +
          '<img src="' + U.escape(product.image_url) + '" alt="' + U.escape(product.name) + '" loading="lazy" onerror="this.classList.add(\'yqh_img-broken\')">' +
          badge +
        '</figure>' +
        '<div class="yqh_card-body">' +
          '<p class="yqh_card-brand">' + U.escape(product.brand || '京选') + ' · ' + U.escape(product.category) + '</p>' +
          '<h3 class="yqh_card-name">' + U.escape(product.name) + '</h3>' +
          '<p class="yqh_card-price">' +
            '<span class="yqh_price">' + U.price(product.price) + '</span>' +
            (hasDiscount ? '<s class="yqh_price-old">' + U.price(product.original_price) + '</s>' : '') +
          '</p>' +
          '<p class="yqh_card-meta">' +
            '<span class="yqh_card-star">★ ' + Number(product.rating || 0).toFixed(1) + '</span>' +
            '<span>' + U.sales(product.sales) + '人付款</span>' +
          '</p>' +
        '</div>' +
      '</a>' +
    '</article>';
  }

  function renderPager(total) {
    var pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (pages <= 1) {
      pager.innerHTML = '<span class="yqh_pager-info">共 ' + total + ' 件商品</span>';
      return;
    }
    var html = '<button class="yqh_pager-btn" type="button" data-page="' + (state.page - 1) + '"' +
      (state.page <= 1 ? ' disabled' : '') + '>上一页</button>';

    for (var i = 1; i <= pages; i += 1) {
      html += '<button class="yqh_pager-btn' + (i === state.page ? ' yqh_is-current' : '') +
        '" type="button" data-page="' + i + '">' + i + '</button>';
    }

    html += '<button class="yqh_pager-btn" type="button" data-page="' + (state.page + 1) + '"' +
      (state.page >= pages ? ' disabled' : '') + '>下一页</button>' +
      '<span class="yqh_pager-info">第 ' + state.page + ' / ' + pages + ' 页</span>';

    pager.innerHTML = html;
  }

  function load() {
    renderSkeleton();
    resultText.textContent = '正在加载商品…';

    var params = {
      select: '*',
      order: state.sort,
      limit: PAGE_SIZE,
      offset: (state.page - 1) * PAGE_SIZE
    };
    if (state.category) params.category = 'eq.' + state.category;
    if (state.keyword) {
      var kw = state.keyword;
      params.or = '(name.ilike.*' + kw + '*,brand.ilike.*' + kw + '*,description.ilike.*' + kw + '*)';
    }

    window.yqh_api.request('products', params, { count: true }).then(function (res) {
      var total = res.total;
      var pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
      if (state.page > pages) {
        state.page = pages;
        syncUrl();
        load();
        return;
      }

      if (!res.data.length) {
        grid.innerHTML = '<div class="yqh_state">没有找到相关商品，换个关键词或分类试试。</div>';
        pager.innerHTML = '';
      } else {
        grid.innerHTML = res.data.map(cardHtml).join('');
        renderPager(total);
      }

      var scope = [];
      if (state.keyword) scope.push('“' + state.keyword + '”');
      if (state.category) scope.push(state.category);
      resultText.textContent = (scope.length ? scope.join(' · ') + ' ' : '') + '共 ' + total + ' 件商品';
    }).catch(function (error) {
      grid.innerHTML = '<div class="yqh_state">商品加载失败，请检查网络后重试。' +
        '<br><button class="yqh_btn yqh_btn-gold" type="button" id="yqh_retry">重新加载</button></div>';
      pager.innerHTML = '';
      resultText.textContent = '加载失败';
      var retry = document.getElementById('yqh_retry');
      if (retry) retry.addEventListener('click', load);
      window.console.error(error);
    });
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      state.category = chip.dataset.category || '';
      state.page = 1;
      syncControls();
      syncUrl();
      load();
    });
  });

  sortSelect.addEventListener('change', function () {
    state.sort = SORTS.indexOf(sortSelect.value) > -1 ? sortSelect.value : 'sales.desc';
    state.page = 1;
    syncUrl();
    load();
  });

  searchForm.addEventListener('submit', function (event) {
    event.preventDefault();
    state.keyword = searchInput.value.trim();
    state.page = 1;
    syncUrl();
    load();
  });

  pager.addEventListener('click', function (event) {
    var button = event.target.closest('.yqh_pager-btn');
    if (!button || button.disabled) return;
    var page = parseInt(button.dataset.page, 10);
    if (!page || page === state.page) return;
    state.page = page;
    syncUrl();
    load();
    window.scrollTo({ top: document.querySelector('.yqh_catalog').offsetTop - 90, behavior: 'smooth' });
  });

  syncControls();
  load();
})();
