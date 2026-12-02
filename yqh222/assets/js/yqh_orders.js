/* 订单中心：统计 / 状态筛选 / 关联商品 */
(function () {
  'use strict';

  var U = window.yqh_utils;
  var STATUS_CLASS = {
    '待付款': 'yqh_status--wine',
    '待发货': 'yqh_status--gold',
    '待收货': 'yqh_status--gold-soft',
    '已完成': 'yqh_status--done',
    '已取消': 'yqh_status--cancel'
  };
  var STATUSES = ['待付款', '待发货', '待收货', '已完成', '已取消'];

  var statsEl = document.getElementById('yqh_order-stats');
  var tabsEl = document.getElementById('yqh_order-tabs');
  var listEl = document.getElementById('yqh_order-list');

  var orders = [];
  var activeStatus = U.param('status') || '';
  if (STATUSES.indexOf(activeStatus) < 0) activeStatus = '';

  function renderStats() {
    var total = orders.length;
    var amount = orders.reduce(function (sum, order) {
      return order.status === '已取消' ? sum : sum + Number(order.total_amount || 0);
    }, 0);
    var done = orders.filter(function (order) { return order.status === '已完成'; }).length;

    statsEl.innerHTML =
      '<div class="yqh_stat"><strong>' + total + '</strong><span>订单总数</span></div>' +
      '<div class="yqh_stat"><strong>' + U.price(amount) + '</strong><span>累计成交额</span></div>' +
      '<div class="yqh_stat"><strong>' + done + '</strong><span>已完成订单</span></div>';
  }

  function renderTabs() {
    U.qsa('.yqh_tab', tabsEl).forEach(function (tab) {
      var status = tab.dataset.status;
      var count = status
        ? orders.filter(function (order) { return order.status === status; }).length
        : orders.length;
      tab.classList.toggle('yqh_is-active', status === activeStatus);
      tab.innerHTML = (status || '全部') + '<span class="yqh_tab-count">' + count + '</span>';
    });
  }

  function orderHtml(order) {
    var product = order.products || {};
    var statusClass = STATUS_CLASS[order.status] || 'yqh_status--cancel';
    var fallback = String(product.brand || product.name || '京').trim().slice(0, 1);
    var productUrl = 'product.html?id=' + encodeURIComponent(order.product_id);

    return '<article class="yqh_order">' +
      '<div class="yqh_order-top">' +
        '<span>订单号 ' + U.escape(order.order_no) + '</span>' +
        '<span class="yqh_status ' + statusClass + '">' + U.escape(order.status) + '</span>' +
      '</div>' +
      '<div class="yqh_order-main">' +
        '<a class="yqh_order-media" href="' + productUrl + '" data-fallback="' + U.escape(fallback) + '">' +
          '<img src="' + U.escape(product.image_url) + '" alt="' + U.escape(product.name || '商品') + '" loading="lazy" onerror="this.classList.add(\'yqh_img-broken\')">' +
        '</a>' +
        '<div>' +
          '<a class="yqh_order-name" href="' + productUrl + '">' + U.escape(product.name || '商品已下架') + '</a>' +
          '<p class="yqh_order-spec">' + U.price(order.unit_price) + ' × ' + order.quantity +
            (order.payment_method ? ' · ' + U.escape(order.payment_method) : '') + '</p>' +
          '<p class="yqh_order-addr">' + U.escape(order.receiver_address || '') + '</p>' +
        '</div>' +
        '<div class="yqh_order-side">' +
          '<p class="yqh_order-total">' + U.price(order.total_amount) + '</p>' +
          '<a class="yqh_btn yqh_btn-ghost" href="' + productUrl + '">查看商品</a>' +
        '</div>' +
      '</div>' +
      '<p class="yqh_order-time">下单人 ' + U.escape(order.user_name) + ' · ' + U.date(order.created_at) + '</p>' +
    '</article>';
  }

  function renderList() {
    var visible = activeStatus
      ? orders.filter(function (order) { return order.status === activeStatus; })
      : orders;

    if (!visible.length) {
      listEl.innerHTML = '<div class="yqh_state">当前状态下没有订单。</div>';
      return;
    }
    listEl.innerHTML = visible.map(orderHtml).join('');
  }

  function load() {
    window.yqh_api.request('orders', {
      select: '*,products(name,image_url,brand,category)',
      order: 'created_at.desc'
    }).then(function (res) {
      orders = res.data || [];
      renderStats();
      renderTabs();
      renderList();
    }).catch(function (error) {
      listEl.innerHTML = '<div class="yqh_state">订单加载失败，请检查网络后重试。</div>';
      window.console.error(error);
    });
  }

  tabsEl.addEventListener('click', function (event) {
    var tab = event.target.closest('.yqh_tab');
    if (!tab) return;
    activeStatus = STATUSES.indexOf(tab.dataset.status) > -1 ? tab.dataset.status : '';
    renderTabs();
    renderList();

    var params = new URLSearchParams(window.location.search);
    if (activeStatus) {
      params.set('status', activeStatus);
    } else {
      params.delete('status');
    }
    var query = params.toString();
    window.history.replaceState(null, '', query ? '?' + query : window.location.pathname);
  });

  load();
})();
