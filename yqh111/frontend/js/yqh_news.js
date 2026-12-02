/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
  科技新闻页交互：展示接口地址并渲染 /api/news 返回的数据
*/
(function () {
  'use strict';

  var yqh_apiUrl = document.getElementById('yqh_api_url');
  var yqh_newsList = document.getElementById('yqh_news_list');
  var yqh_newsCount = document.getElementById('yqh_news_count');
  var yqh_newsState = document.getElementById('yqh_news_state');

  var yqh_apiPath = '/api/news';
  yqh_apiUrl.textContent = window.location.origin + yqh_apiPath;
  yqh_apiUrl.href = yqh_apiPath;

  function yqh_showState(yqh_text, yqh_isError) {
    yqh_newsState.textContent = yqh_text;
    yqh_newsState.className = yqh_isError ? 'yqh_state yqh_state_error' : 'yqh_state';
    yqh_newsState.hidden = false;
  }

  function yqh_createMeta(yqh_item) {
    var yqh_meta = document.createElement('div');
    yqh_meta.className = 'yqh_news_meta';

    var yqh_fields = [
      yqh_item.source,
      yqh_item.author,
      yqh_item.publishTime,
      Number(yqh_item.views).toLocaleString('zh-CN') + ' 阅读'
    ];

    yqh_fields.forEach(function (yqh_text) {
      var yqh_span = document.createElement('span');
      yqh_span.textContent = yqh_text;
      yqh_meta.appendChild(yqh_span);
    });

    return yqh_meta;
  }

  function yqh_renderNews(yqh_list) {
    yqh_newsList.textContent = '';

    yqh_list.forEach(function (yqh_item, yqh_index) {
      var yqh_li = document.createElement('li');
      yqh_li.className = 'yqh_news_item';
      yqh_li.style.animationDelay = Math.min(yqh_index * 0.05, 0.5) + 's';

      var yqh_indexEl = document.createElement('span');
      yqh_indexEl.className = 'yqh_news_index';
      yqh_indexEl.textContent = String(yqh_index + 1).padStart(2, '0');

      var yqh_body = document.createElement('div');
      yqh_body.className = 'yqh_news_body';

      var yqh_title = document.createElement('h3');
      yqh_title.className = 'yqh_news_title';
      yqh_title.textContent = yqh_item.title;

      var yqh_summary = document.createElement('p');
      yqh_summary.className = 'yqh_news_summary';
      yqh_summary.textContent = yqh_item.summary;

      yqh_body.appendChild(yqh_title);
      yqh_body.appendChild(yqh_summary);
      yqh_body.appendChild(yqh_createMeta(yqh_item));

      var yqh_category = document.createElement('span');
      yqh_category.className = 'yqh_news_category';
      yqh_category.textContent = yqh_item.category;

      yqh_li.appendChild(yqh_indexEl);
      yqh_li.appendChild(yqh_body);
      yqh_li.appendChild(yqh_category);
      yqh_newsList.appendChild(yqh_li);
    });
  }

  fetch(yqh_apiPath)
    .then(function (yqh_response) {
      return yqh_response.json();
    })
    .then(function (yqh_data) {
      console.log('[yqh] 新闻接口响应：', yqh_data);

      if (yqh_data.code !== 0) {
        console.error('[yqh] 获取新闻列表失败：', yqh_data.msg);
        yqh_showState(yqh_data.msg || '获取新闻列表失败', true);
        return;
      }

      var yqh_list = (yqh_data.data && yqh_data.data.list) || [];
      yqh_newsCount.textContent = '共 ' + yqh_list.length + ' 条';

      if (yqh_list.length === 0) {
        yqh_showState('暂无新闻数据', false);
        return;
      }

      yqh_newsState.hidden = true;
      yqh_renderNews(yqh_list);
    })
    .catch(function (yqh_error) {
      console.error('[yqh] 请求新闻接口失败：', yqh_error);
      yqh_showState('无法连接后端服务，请确认服务已启动（端口 8419）', true);
    });
})();
