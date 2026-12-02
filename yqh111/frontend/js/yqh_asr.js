/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
  语音识别页面交互：选择音频、试听、上传转写、展示文字
*/
(function () {
  'use strict';

  var yqh_form = document.getElementById('yqh_asr_form');
  var yqh_input = document.getElementById('yqh_audio_input');
  var yqh_drop = document.getElementById('yqh_audio_drop');
  var yqh_placeholder = document.getElementById('yqh_asr_placeholder');
  var yqh_preview = document.getElementById('yqh_audio_preview');
  var yqh_player = document.getElementById('yqh_audio_player');
  var yqh_audioName = document.getElementById('yqh_audio_name');
  var yqh_btn = document.getElementById('yqh_asr_btn');
  var yqh_status = document.getElementById('yqh_asr_status');
  var yqh_result = document.getElementById('yqh_asr_result');
  var yqh_resultMeta = document.getElementById('yqh_asr_result_meta');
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
      yqh_placeholder.hidden = false;
      yqh_preview.hidden = true;
      yqh_player.removeAttribute('src');
      yqh_audioName.textContent = '未选择音频';
      yqh_btn.disabled = true;
      return;
    }

    yqh_player.src = URL.createObjectURL(yqh_file);
    yqh_placeholder.hidden = true;
    yqh_preview.hidden = false;
    yqh_audioName.textContent = yqh_file.name + ' · ' + yqh_formatSize(yqh_file.size);
    yqh_btn.disabled = false;
    yqh_setStatus('');
  }

  yqh_input.addEventListener('change', function () {
    yqh_showFile(yqh_input.files && yqh_input.files[0]);
  });

  // 点击播放器时不触发文件选择
  yqh_player.addEventListener('click', function (yqh_event) {
    yqh_event.preventDefault();
    yqh_event.stopPropagation();
  });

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
      yqh_setStatus('请先选择音频', true);
      return;
    }

    var yqh_data = new FormData();
    yqh_data.append('audio', yqh_file);

    yqh_busy = true;
    yqh_btn.disabled = true;
    yqh_btn.textContent = '识别中…';
    yqh_resultMeta.textContent = '正在转写…';
    yqh_result.innerHTML = '<p class="yqh_result_empty">正在调用语音识别模型，请稍候…</p>';
    yqh_setStatus('正在上传音频并识别…');

    fetch('/api/asr/transcribe', { method: 'POST', body: yqh_data })
      .then(function (yqh_response) {
        return yqh_response.json();
      })
      .then(function (yqh_resultData) {
        console.log('[yqh] 语音识别结果：', yqh_resultData);

        if (yqh_resultData.code !== 0) {
          yqh_setStatus('识别失败：' + (yqh_resultData.msg || '未知错误'), true);
          yqh_resultMeta.textContent = '识别失败';
          yqh_result.innerHTML = '';
          var yqh_errText = document.createElement('p');
          yqh_errText.className = 'yqh_result_text';
          yqh_errText.textContent = '提示：' + (yqh_resultData.msg || '识别服务暂时不可用');
          yqh_result.appendChild(yqh_errText);
          return;
        }

        yqh_setStatus('识别完成');
        yqh_resultMeta.textContent = yqh_resultData.data.model;

        var yqh_text = document.createElement('p');
        yqh_text.className = 'yqh_result_text';
        yqh_text.textContent = yqh_resultData.data.text;

        var yqh_info = document.createElement('p');
        yqh_info.className = 'yqh_result_info';
        yqh_info.textContent = '音频：' + yqh_resultData.data.audio.name
          + ' · ' + yqh_formatSize(yqh_resultData.data.audio.size)
          + (yqh_resultData.data.seconds ? ' · 时长 ' + yqh_resultData.data.seconds + ' 秒' : '');

        yqh_result.innerHTML = '';
        yqh_result.appendChild(yqh_text);
        yqh_result.appendChild(yqh_info);
      })
      .catch(function (yqh_error) {
        console.error('[yqh] 语音识别请求失败：', yqh_error);
        yqh_setStatus('识别失败：无法连接后端服务', true);
        yqh_resultMeta.textContent = '识别失败';
        yqh_result.innerHTML = '<p class="yqh_result_text">提示：网络请求失败，请确认后端服务已启动（端口 8419）</p>';
      })
      .then(function () {
        yqh_busy = false;
        yqh_btn.disabled = false;
        yqh_btn.textContent = '开始识别';
      });
  });
})();
