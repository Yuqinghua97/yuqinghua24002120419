/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
  图像识别页面交互：选择图片、预览、上传识别、展示描述
*/
(function () {
  'use strict';

  var yqh_form = document.getElementById('yqh_vision_form');
  var yqh_input = document.getElementById('yqh_image_input');
  var yqh_drop = document.getElementById('yqh_drop');
  var yqh_preview = document.getElementById('yqh_preview');
  var yqh_dropPlaceholder = document.getElementById('yqh_drop_placeholder');
  var yqh_imageName = document.getElementById('yqh_image_name');
  var yqh_btn = document.getElementById('yqh_vision_btn');
  var yqh_status = document.getElementById('yqh_vision_status');
  var yqh_resultBody = document.getElementById('yqh_result_body');
  var yqh_resultMeta = document.getElementById('yqh_result_meta');
  var yqh_busy = false;

  function yqh_formatSize(yqh_bytes) {
    if (yqh_bytes < 1024) {
      return yqh_bytes + ' B';
    }
    if (yqh_bytes < 1024 * 1024) {
      return (yqh_bytes / 1024).toFixed(1) + ' KB';
    }
    return (yqh_bytes / 1024 / 1024).toFixed(2) + ' MB';
  }

  function yqh_setStatus(yqh_text, yqh_isError) {
    yqh_status.textContent = yqh_text;
    yqh_status.classList.toggle('yqh_status_error', !!yqh_isError);
  }

  function yqh_showFile(yqh_file) {
    if (!yqh_file) {
      yqh_preview.hidden = true;
      yqh_dropPlaceholder.hidden = false;
      yqh_imageName.textContent = '未选择图片';
      yqh_btn.disabled = true;
      return;
    }

    yqh_preview.src = URL.createObjectURL(yqh_file);
    yqh_preview.hidden = false;
    yqh_dropPlaceholder.hidden = true;
    yqh_imageName.textContent = yqh_file.name + ' · ' + yqh_formatSize(yqh_file.size);
    yqh_btn.disabled = false;
    yqh_setStatus('');
  }

  yqh_input.addEventListener('change', function () {
    yqh_showFile(yqh_input.files && yqh_input.files[0]);
  });

  // 拖拽上传
  ['dragenter', 'dragover'].forEach(function (yqh_type) {
    yqh_drop.addEventListener(yqh_type, function (yqh_event) {
      yqh_event.preventDefault();
      yqh_drop.classList.add('yqh_drop_active');
    });
  });

  ['dragleave', 'drop'].forEach(function (yqh_type) {
    yqh_drop.addEventListener(yqh_type, function (yqh_event) {
      yqh_event.preventDefault();
      yqh_drop.classList.remove('yqh_drop_active');
    });
  });

  yqh_drop.addEventListener('drop', function (yqh_event) {
    var yqh_file = yqh_event.dataTransfer && yqh_event.dataTransfer.files && yqh_event.dataTransfer.files[0];
    if (!yqh_file) {
      return;
    }
    try {
      var yqh_dt = new DataTransfer();
      yqh_dt.items.add(yqh_file);
      yqh_input.files = yqh_dt.files;
    } catch (yqh_err) {
      console.error('[yqh] 无法写入文件输入框：', yqh_err);
    }
    yqh_showFile(yqh_file);
  });

  yqh_form.addEventListener('submit', function (yqh_event) {
    yqh_event.preventDefault();

    if (yqh_busy) {
      return;
    }

    var yqh_file = yqh_input.files && yqh_input.files[0];
    if (!yqh_file) {
      yqh_setStatus('请先选择图片', true);
      return;
    }

    var yqh_data = new FormData();
    yqh_data.append('image', yqh_file);

    yqh_busy = true;
    yqh_btn.disabled = true;
    yqh_btn.textContent = '识别中…';
    yqh_resultMeta.textContent = '正在识别…';
    yqh_resultBody.innerHTML = '<p class="yqh_result_empty">正在调用视觉模型生成描述，请稍候…</p>';
    yqh_setStatus('正在上传图片并识别…');

    fetch('/api/vision/describe', { method: 'POST', body: yqh_data })
      .then(function (yqh_response) {
        return yqh_response.json();
      })
      .then(function (yqh_result) {
        console.log('[yqh] 图像识别结果：', yqh_result);

        if (yqh_result.code !== 0) {
          yqh_setStatus('识别失败：' + (yqh_result.msg || '未知错误'), true);
          yqh_resultMeta.textContent = '识别失败';
          yqh_resultBody.innerHTML = '';
          var yqh_p = document.createElement('p');
          yqh_p.className = 'yqh_result_text';
          yqh_p.textContent = '提示：' + (yqh_result.msg || '识别服务暂时不可用');
          yqh_resultBody.appendChild(yqh_p);
          return;
        }

        yqh_setStatus('识别完成');
        yqh_resultMeta.textContent = yqh_result.data.model;

        var yqh_text = document.createElement('p');
        yqh_text.className = 'yqh_result_text';
        yqh_text.textContent = yqh_result.data.description;

        var yqh_info = document.createElement('p');
        yqh_info.className = 'yqh_result_info';
        var yqh_usage = yqh_result.data.usage;
        yqh_info.textContent = '图片：' + yqh_result.data.image.name
          + ' · ' + yqh_formatSize(yqh_result.data.image.size)
          + (yqh_usage ? ' · tokens：' + yqh_usage.total_tokens : '');

        yqh_resultBody.innerHTML = '';
        yqh_resultBody.appendChild(yqh_text);
        yqh_resultBody.appendChild(yqh_info);
      })
      .catch(function (yqh_error) {
        console.error('[yqh] 图像识别请求失败：', yqh_error);
        yqh_setStatus('识别失败：无法连接后端服务', true);
        yqh_resultMeta.textContent = '识别失败';
        yqh_resultBody.innerHTML = '<p class="yqh_result_text">提示：网络请求失败，请确认后端服务已启动（端口 8419）</p>';
      })
      .then(function () {
        yqh_busy = false;
        yqh_btn.disabled = false;
        yqh_btn.textContent = '开始识别';
      });
  });
})();
