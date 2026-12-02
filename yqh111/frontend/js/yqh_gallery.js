/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
  图文列表页交互：展示接口地址并渲染 /api/artworks 返回的图文数据
*/
(function () {
  'use strict';

  var yqh_apiUrl = document.getElementById('yqh_api_url');
  var yqh_grid = document.getElementById('yqh_artwork_grid');
  var yqh_count = document.getElementById('yqh_artwork_count');
  var yqh_state = document.getElementById('yqh_artwork_state');
  var yqh_apiPath = '/api/artworks';

  yqh_apiUrl.textContent = window.location.origin + yqh_apiPath;
  yqh_apiUrl.href = yqh_apiPath;

  function yqh_showState(yqh_text, yqh_isError) {
    yqh_state.textContent = yqh_text;
    yqh_state.className = yqh_isError ? 'yqh_state yqh_state_error' : 'yqh_state';
    yqh_state.hidden = false;
  }

  function yqh_createCard(yqh_item, yqh_index) {
    var yqh_card = document.createElement('article');
    yqh_card.className = 'yqh_card';
    yqh_card.style.animationDelay = Math.min(yqh_index * 0.06, 0.5) + 's';

    var yqh_frame = document.createElement('div');
    yqh_frame.className = 'yqh_card_frame';

    var yqh_img = document.createElement('img');
    yqh_img.className = 'yqh_card_img';
    yqh_img.src = yqh_item.imageUrl;
    yqh_img.alt = yqh_item.title + ' - ' + yqh_item.artist;
    yqh_img.loading = 'lazy';
    yqh_img.addEventListener('error', function () {
      yqh_img.style.opacity = '0';
      console.error('[yqh] 图片加载失败：', yqh_item.imageUrl);
    });

    var yqh_indexEl = document.createElement('span');
    yqh_indexEl.className = 'yqh_card_index';
    yqh_indexEl.textContent = String(yqh_index + 1).padStart(2, '0');

    yqh_frame.appendChild(yqh_img);
    yqh_frame.appendChild(yqh_indexEl);

    var yqh_body = document.createElement('div');
    yqh_body.className = 'yqh_card_body';

    var yqh_top = document.createElement('div');
    yqh_top.className = 'yqh_card_top';

    var yqh_title = document.createElement('h3');
    yqh_title.className = 'yqh_card_title';
    yqh_title.textContent = yqh_item.title;

    var yqh_year = document.createElement('span');
    yqh_year.className = 'yqh_card_year';
    yqh_year.textContent = yqh_item.year;

    yqh_top.appendChild(yqh_title);
    yqh_top.appendChild(yqh_year);

    var yqh_meta = document.createElement('p');
    yqh_meta.className = 'yqh_card_meta';
    yqh_meta.textContent = yqh_item.artist + ' · ' + yqh_item.medium;

    var yqh_desc = document.createElement('p');
    yqh_desc.className = 'yqh_card_desc';
    yqh_desc.textContent = yqh_item.description;

    var yqh_cat = document.createElement('span');
    yqh_cat.className = 'yqh_card_cat';
    yqh_cat.textContent = yqh_item.category;

    yqh_body.appendChild(yqh_top);
    yqh_body.appendChild(yqh_meta);
    yqh_body.appendChild(yqh_desc);
    yqh_body.appendChild(yqh_cat);

    yqh_card.appendChild(yqh_frame);
    yqh_card.appendChild(yqh_body);

    return yqh_card;
  }

  function yqh_renderArtworks(yqh_list) {
    yqh_grid.textContent = '';
    yqh_list.forEach(function (yqh_item, yqh_index) {
      yqh_grid.appendChild(yqh_createCard(yqh_item, yqh_index));
    });
  }

  fetch(yqh_apiPath)
    .then(function (yqh_response) {
      return yqh_response.json();
    })
    .then(function (yqh_data) {
      console.log('[yqh] 作品接口响应：', yqh_data);

      if (yqh_data.code !== 0) {
        console.error('[yqh] 获取作品列表失败：', yqh_data.msg);
        yqh_showState(yqh_data.msg || '获取作品列表失败', true);
        return;
      }

      var yqh_list = (yqh_data.data && yqh_data.data.list) || [];
      yqh_count.textContent = '共 ' + yqh_list.length + ' 件';

      if (yqh_list.length === 0) {
        yqh_showState('暂无作品数据', false);
        return;
      }

      yqh_state.hidden = true;
      yqh_renderArtworks(yqh_list);
    })
    .catch(function (yqh_error) {
      console.error('[yqh] 请求作品接口失败：', yqh_error);
      yqh_showState('无法连接后端服务，请确认服务已启动（端口 8419）', true);
    });
})();
