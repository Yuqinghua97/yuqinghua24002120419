/* 商品详情页：商品信息 + 用户评价 */
(function () {
  'use strict';

  var U = window.yqh_utils;
  var detailEl = document.getElementById('yqh_detail');
  var reviewsEl = document.getElementById('yqh_reviews');
  var breadcrumbEl = document.getElementById('yqh_breadcrumb');
  var FAV_KEY = 'yqh_favorites';

  var productId = U.param('id');

  function stateHtml(message, withHome) {
    return '<div class="yqh_state">' + message +
      (withHome ? '<br><a class="yqh_btn yqh_btn-gold" href="index.html">返回首页</a>' : '') +
      '</div>';
  }

  function getFavorites() {
    try {
      var list = JSON.parse(window.localStorage.getItem(FAV_KEY) || '[]');
      return Array.isArray(list) ? list.map(String) : [];
    } catch (error) {
      return [];
    }
  }

  function setFavorites(list) {
    try {
      window.localStorage.setItem(FAV_KEY, JSON.stringify(list));
    } catch (error) {
      /* 本地存储不可用时忽略 */
    }
  }

  function renderBreadcrumb(product) {
    breadcrumbEl.innerHTML =
      '<a href="index.html">首页</a><span class="yqh_sep">/</span>' +
      '<a href="index.html?category=' + encodeURIComponent(product.category) + '">' + U.escape(product.category) + '</a>' +
      '<span class="yqh_sep">/</span>' + U.escape(product.name);
  }

  function renderDetail(product) {
    var fallback = (product.brand || product.name || '京').trim().slice(0, 1);
    var hasDiscount = Number(product.original_price) > Number(product.price);
    var save = hasDiscount ? Number(product.original_price) - Number(product.price) : 0;
    var isFavorite = getFavorites().indexOf(String(product.id)) > -1;

    detailEl.innerHTML = '<div class="yqh_detail">' +
      '<div class="yqh_detail-media">' +
        '<div class="yqh_detail-img" data-fallback="' + U.escape(fallback) + '">' +
          '<img src="' + U.escape(product.image_url) + '" alt="' + U.escape(product.name) + '" onerror="this.classList.add(\'yqh_img-broken\')">' +
          (product.is_self_operated
            ? '<span class="yqh_badge">京东自营</span>'
            : '<span class="yqh_badge yqh_badge-ghost">品牌旗舰店</span>') +
        '</div>' +
      '</div>' +
      '<div class="yqh_detail-info">' +
        '<p class="yqh_detail-eyebrow">' + U.escape(product.brand || '京选') + ' · ' + U.escape(product.category) + '</p>' +
        '<h1 class="yqh_detail-title">' + U.escape(product.name) + '</h1>' +
        '<div class="yqh_detail-rating">' +
          '<span class="yqh_stars" aria-label="评分 ' + Number(product.rating).toFixed(1) + '">' + U.stars(product.rating) + '</span>' +
          '<span>' + Number(product.rating || 0).toFixed(1) + ' 分</span>' +
          '<span>已售 ' + U.sales(product.sales) + ' 件</span>' +
        '</div>' +
        '<div class="yqh_price-box">' +
          '<span class="yqh_price">' + U.price(product.price) + '</span>' +
          (hasDiscount ? '<s class="yqh_price-old">' + U.price(product.original_price) + '</s>' : '') +
          (save > 0 ? '<span class="yqh_price-save">立省 ' + U.price(save) + '</span>' : '') +
        '</div>' +
        '<dl class="yqh_spec">' +
          '<div><dt>商品编号</dt><dd>' + U.escape(product.sku) + '</dd></div>' +
          '<div><dt>品牌</dt><dd>' + U.escape(product.brand || '—') + '</dd></div>' +
          '<div><dt>分类</dt><dd>' + U.escape(product.category) + '</dd></div>' +
          '<div><dt>库存</dt><dd>' + Number(product.stock).toLocaleString('zh-CN') + ' 件</dd></div>' +
          '<div><dt>累计销量</dt><dd>' + U.sales(product.sales) + ' 件</dd></div>' +
          '<div><dt>上架时间</dt><dd>' + U.date(product.created_at).slice(0, 10) + '</dd></div>' +
        '</dl>' +
        '<p class="yqh_detail-desc">' + U.escape(product.description || '暂无商品描述。') + '</p>' +
        '<div class="yqh_detail-actions">' +
          '<button class="yqh_btn yqh_btn-wine" type="button" id="yqh_fav-btn">' +
            (isFavorite ? '已加入收藏' : '加入收藏') +
          '</button>' +
          '<button class="yqh_btn yqh_btn-ghost" type="button" id="yqh_copy-btn">复制商品链接</button>' +
          '<a class="yqh_btn yqh_btn-gold" href="orders.html">查看订单</a>' +
        '</div>' +
        '<p class="yqh_hint">演示站点：商品与订单为只读数据，写入接口仅限 service_role 调用。</p>' +
      '</div>' +
    '</div>';

    var favBtn = document.getElementById('yqh_fav-btn');
    favBtn.addEventListener('click', function () {
      var list = getFavorites();
      var key = String(product.id);
      var index = list.indexOf(key);
      if (index > -1) {
        list.splice(index, 1);
        favBtn.textContent = '加入收藏';
        U.toast('已取消收藏');
      } else {
        list.push(key);
        favBtn.textContent = '已加入收藏';
        U.toast('已加入收藏');
      }
      setFavorites(list);
    });

    document.getElementById('yqh_copy-btn').addEventListener('click', function () {
      var link = window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(link).then(function () {
          U.toast('商品链接已复制');
        }).catch(function () {
          U.toast('复制失败，请手动复制地址栏链接');
        });
      } else {
        U.toast('复制失败，请手动复制地址栏链接');
      }
    });
  }

  function renderReviews(reviews) {
    reviewsEl.hidden = false;

    var count = reviews.length;
    var average = count
      ? reviews.reduce(function (sum, item) { return sum + Number(item.rating || 0); }, 0) / count
      : 0;

    var head = '<div class="yqh_reviews-head">' +
      '<h2 class="yqh_section-title">用户评价</h2>' +
      '<p class="yqh_section-sub">共 ' + count + ' 条 · 平均 ' + average.toFixed(1) + ' 分</p>' +
    '</div>';

    if (!count) {
      reviewsEl.innerHTML = head + '<div class="yqh_state">还没有评价，等你来写第一条。</div>';
      return;
    }

    var list = reviews.map(function (review) {
      var initial = String(review.user_name || '京').trim().slice(0, 1);
      return '<li class="yqh_review">' +
        '<span class="yqh_review-avatar" aria-hidden="true">' + U.escape(initial) + '</span>' +
        '<div>' +
          '<div class="yqh_review-top">' +
            '<span class="yqh_review-name">' + U.escape(review.user_name) + '</span>' +
            '<span class="yqh_stars" aria-label="评分 ' + review.rating + '">' + U.stars(review.rating) + '</span>' +
            '<span>' + U.date(review.created_at) + '</span>' +
          '</div>' +
          '<p class="yqh_review-content">' + U.escape(review.content) + '</p>' +
          '<p class="yqh_review-foot">♡ ' + Number(review.likes || 0) + ' 人觉得有用</p>' +
        '</div>' +
      '</li>';
    }).join('');

    reviewsEl.innerHTML = head + '<ul class="yqh_review-list">' + list + '</ul>';
  }

  function load() {
    if (!productId || !/^\d+$/.test(productId)) {
      detailEl.innerHTML = stateHtml('商品不存在或链接参数错误。', true);
      return;
    }

    Promise.all([
      window.yqh_api.request('products', { select: '*', id: 'eq.' + productId }),
      window.yqh_api.request('reviews', { select: '*', product_id: 'eq.' + productId, order: 'likes.desc' })
    ]).then(function (results) {
      var product = results[0].data[0];
      var reviews = results[1].data;

      if (!product) {
        detailEl.innerHTML = stateHtml('没有找到这件商品，可能已下架。', true);
        return;
      }

      document.title = product.name + ' · 京选';
      renderBreadcrumb(product);
      renderDetail(product);
      renderReviews(reviews);
    }).catch(function (error) {
      detailEl.innerHTML = stateHtml('商品加载失败，请检查网络后重试。', true);
      window.console.error(error);
    });
  }

  load();
})();
