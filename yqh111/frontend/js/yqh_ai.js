/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
  AI 对话页交互：维护完整 messages 多轮上下文，展示思考中与错误提示
*/
(function () {
  'use strict';

  var yqh_apiPath = '/api/ai/chat';
  var yqh_form = document.getElementById('yqh_chat_form');
  var yqh_input = document.getElementById('yqh_chat_input');
  var yqh_sendBtn = document.getElementById('yqh_send_btn');
  var yqh_body = document.getElementById('yqh_chat_body');
  var yqh_meta = document.getElementById('yqh_chat_meta');
  var yqh_apiUrl = document.getElementById('yqh_api_url');
  var yqh_providerSelect = document.getElementById('yqh_provider_select');

  yqh_apiUrl.textContent = window.location.origin + yqh_apiPath;

  // system 提示词由后端统一注入，前端只维护用户与客服的对话历史
  var yqh_messages = [];
  var yqh_busy = false;

  function yqh_scrollToBottom() {
    yqh_body.scrollTop = yqh_body.scrollHeight;
  }

  function yqh_appendMessage(yqh_role, yqh_text, yqh_metaText) {
    var yqh_msg = document.createElement('div');
    yqh_msg.className = 'yqh_msg ' + (yqh_role === 'user' ? 'yqh_msg_user' : 'yqh_msg_assistant');

    var yqh_bubble = document.createElement('div');
    yqh_bubble.className = 'yqh_bubble';
    yqh_bubble.textContent = yqh_text;

    yqh_msg.appendChild(yqh_bubble);

    if (yqh_metaText) {
      var yqh_metaEl = document.createElement('span');
      yqh_metaEl.className = 'yqh_msg_meta';
      yqh_metaEl.textContent = yqh_metaText;
      yqh_msg.appendChild(yqh_metaEl);
    }

    yqh_body.appendChild(yqh_msg);
    yqh_scrollToBottom();
    return yqh_msg;
  }

  function yqh_appendThinking() {
    var yqh_msg = document.createElement('div');
    yqh_msg.className = 'yqh_msg yqh_msg_assistant';

    var yqh_bubble = document.createElement('div');
    yqh_bubble.className = 'yqh_bubble';

    var yqh_wrap = document.createElement('span');
    yqh_wrap.className = 'yqh_thinking';

    var yqh_text = document.createElement('span');
    yqh_text.className = 'yqh_thinking_text';
    yqh_text.textContent = '正在思考…';

    var yqh_dots = document.createElement('span');
    yqh_dots.className = 'yqh_dots';
    yqh_dots.innerHTML = '<span></span><span></span><span></span>';

    yqh_wrap.appendChild(yqh_text);
    yqh_wrap.appendChild(yqh_dots);
    yqh_bubble.appendChild(yqh_wrap);
    yqh_msg.appendChild(yqh_bubble);

    yqh_body.appendChild(yqh_msg);
    yqh_scrollToBottom();
    return yqh_msg;
  }

  function yqh_setBusy(yqh_value) {
    yqh_busy = yqh_value;
    yqh_sendBtn.disabled = yqh_value;
    yqh_sendBtn.textContent = yqh_value ? '思考中' : '发送';
    yqh_input.disabled = yqh_value;
  }

  function yqh_fetchAnswer() {
    return fetch(yqh_apiPath, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: yqh_providerSelect.value, messages: yqh_messages })
    }).then(function (yqh_response) {
      return yqh_response.json();
    });
  }

  function yqh_handleSubmit() {
    if (yqh_busy) {
      return;
    }

    var yqh_text = yqh_input.value.trim();
    if (!yqh_text) {
      yqh_input.focus();
      return;
    }

    yqh_appendMessage('user', yqh_text);
    yqh_messages.push({ role: 'user', content: yqh_text });
    yqh_input.value = '';

    var yqh_thinkingEl = yqh_appendThinking();
    yqh_setBusy(true);

    yqh_fetchAnswer()
      .then(function (yqh_data) {
        console.log('[yqh] AI 接口响应：', yqh_data);

        if (yqh_data.code !== 0) {
          console.error('[yqh] AI 回答失败：', yqh_data.msg);
          yqh_thinkingEl.classList.add('yqh_msg_error');
          yqh_thinkingEl.querySelector('.yqh_bubble').textContent = '提示：' + (yqh_data.msg || 'AI 服务暂时不可用');
          yqh_messages.pop();
          return;
        }

        var yqh_answer = yqh_data.data.answer;
        yqh_thinkingEl.remove();
        yqh_appendMessage('assistant', yqh_answer, yqh_data.data.model + ' · ' + yqh_data.data.provider);
        yqh_messages.push({ role: 'assistant', content: yqh_answer });
        yqh_meta.textContent = yqh_data.data.provider + ' · ' + yqh_data.data.model;
      })
      .catch(function (yqh_error) {
        console.error('[yqh] AI 请求失败：', yqh_error);
        yqh_thinkingEl.classList.add('yqh_msg_error');
        yqh_thinkingEl.querySelector('.yqh_bubble').textContent =
          '提示：网络请求失败，请确认后端服务已启动（端口 8419）';
        yqh_messages.pop();
      })
      .then(function () {
        yqh_setBusy(false);
        yqh_input.focus();
        yqh_scrollToBottom();
      });
  }

  // 初始化服务商下拉框，默认值来自后端 .env 的 AI_PROVIDER
  fetch('/api/ai/providers')
    .then(function (yqh_response) {
      return yqh_response.json();
    })
    .then(function (yqh_data) {
      console.log('[yqh] 服务商列表：', yqh_data);
      if (yqh_data.code !== 0) {
        return;
      }

      var yqh_list = yqh_data.data.list || [];
      yqh_providerSelect.innerHTML = '';
      yqh_list.forEach(function (yqh_item) {
        var yqh_option = document.createElement('option');
        yqh_option.value = yqh_item.key;
        yqh_option.textContent = yqh_item.label;
        yqh_providerSelect.appendChild(yqh_option);
      });

      yqh_providerSelect.value = yqh_data.data.defaultProvider;
      yqh_meta.textContent = '当前：' + yqh_providerSelect.options[yqh_providerSelect.selectedIndex].text;
    })
    .catch(function (yqh_error) {
      console.error('[yqh] 获取服务商列表失败：', yqh_error);
    });

  yqh_providerSelect.addEventListener('change', function () {
    var yqh_label = yqh_providerSelect.options[yqh_providerSelect.selectedIndex].text;
    console.log('[yqh] 切换服务商：' + yqh_providerSelect.value);
    yqh_meta.textContent = '当前：' + yqh_label;
  });

  yqh_form.addEventListener('submit', function (yqh_event) {
    yqh_event.preventDefault();
    yqh_handleSubmit();
  });

  yqh_input.addEventListener('keydown', function (yqh_event) {
    if (yqh_event.key === 'Enter' && !yqh_event.shiftKey && !yqh_event.isComposing) {
      yqh_event.preventDefault();
      yqh_handleSubmit();
    }
  });
})();
