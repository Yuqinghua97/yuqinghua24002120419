/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
  知识库页面交互：文件上传、列表与删除、基于知识库的问答
*/
(function () {
  'use strict';

  var yqh_uploadForm = document.getElementById('yqh_upload_form');
  var yqh_fileInput = document.getElementById('yqh_file_input');
  var yqh_fileName = document.getElementById('yqh_file_name');
  var yqh_uploadBtn = document.getElementById('yqh_upload_btn');
  var yqh_uploadStatus = document.getElementById('yqh_upload_status');
  var yqh_fileList = document.getElementById('yqh_file_list');
  var yqh_kbCount = document.getElementById('yqh_kb_count');

  var yqh_chatForm = document.getElementById('yqh_chat_form');
  var yqh_chatInput = document.getElementById('yqh_chat_input');
  var yqh_sendBtn = document.getElementById('yqh_send_btn');
  var yqh_chatBody = document.getElementById('yqh_chat_body');
  var yqh_chatMeta = document.getElementById('yqh_chat_meta');
  var yqh_providerSelect = document.getElementById('yqh_provider_select');

  var yqh_busy = false;

  function yqh_formatSize(yqh_bytes) {
    if (!yqh_bytes) {
      return '0 B';
    }
    if (yqh_bytes < 1024) {
      return yqh_bytes + ' B';
    }
    if (yqh_bytes < 1024 * 1024) {
      return (yqh_bytes / 1024).toFixed(1) + ' KB';
    }
    return (yqh_bytes / 1024 / 1024).toFixed(2) + ' MB';
  }

  function yqh_scrollToBottom() {
    yqh_chatBody.scrollTop = yqh_chatBody.scrollHeight;
  }

  function yqh_setUploadStatus(yqh_text, yqh_isError) {
    yqh_uploadStatus.textContent = yqh_text;
    yqh_uploadStatus.classList.toggle('yqh_status_error', !!yqh_isError);
  }

  // 文件列表
  function yqh_renderFiles(yqh_rows) {
    yqh_fileList.innerHTML = '';

    if (!yqh_rows || yqh_rows.length === 0) {
      var yqh_empty = document.createElement('p');
      yqh_empty.className = 'yqh_file_empty';
      yqh_empty.textContent = '知识库还没有文件，请先上传资料。';
      yqh_fileList.appendChild(yqh_empty);
      yqh_kbCount.textContent = '共 0 个文件';
      return;
    }

    var yqh_chunkTotal = 0;

    yqh_rows.forEach(function (yqh_row) {
      yqh_chunkTotal += Number(yqh_row.yqh_chunks) || 0;

      var yqh_item = document.createElement('div');
      yqh_item.className = 'yqh_file_item';

      var yqh_title = document.createElement('span');
      yqh_title.className = 'yqh_file_title';
      yqh_title.textContent = yqh_row.yqh_name;
      yqh_title.title = yqh_row.yqh_name;

      var yqh_ext = document.createElement('span');
      yqh_ext.className = 'yqh_file_ext';
      yqh_ext.textContent = String(yqh_row.yqh_ext || '').replace('.', '');

      var yqh_size = document.createElement('span');
      yqh_size.className = 'yqh_file_meta yqh_file_size';
      yqh_size.textContent = yqh_formatSize(Number(yqh_row.yqh_size));

      var yqh_time = document.createElement('span');
      yqh_time.className = 'yqh_file_meta yqh_file_time';
      yqh_time.textContent = yqh_row.yqh_created_at + ' · ' + yqh_row.yqh_chunks + ' 段';

      var yqh_del = document.createElement('button');
      yqh_del.type = 'button';
      yqh_del.className = 'yqh_file_del';
      yqh_del.textContent = '删除';
      yqh_del.dataset.group = yqh_row.yqh_group;

      yqh_item.appendChild(yqh_title);
      yqh_item.appendChild(yqh_ext);
      yqh_item.appendChild(yqh_size);
      yqh_item.appendChild(yqh_time);
      yqh_item.appendChild(yqh_del);
      yqh_fileList.appendChild(yqh_item);
    });

    yqh_kbCount.textContent = '共 ' + yqh_rows.length + ' 个文件 · ' + yqh_chunkTotal + ' 个片段';
  }

  function yqh_loadFiles() {
    return fetch('/api/kb/files')
      .then(function (yqh_response) {
        return yqh_response.json();
      })
      .then(function (yqh_data) {
        console.log('[yqh] 知识库文件列表：', yqh_data);
        if (yqh_data.code !== 0) {
          yqh_renderFiles([]);
          yqh_setUploadStatus(yqh_data.msg || '读取文件列表失败', true);
          return;
        }
        yqh_renderFiles(yqh_data.data.list);
      })
      .catch(function (yqh_error) {
        console.error('[yqh] 读取知识库文件失败：', yqh_error);
        yqh_renderFiles([]);
        yqh_setUploadStatus('无法连接后端服务，请确认端口 8419 已启动', true);
      });
  }

  yqh_fileInput.addEventListener('change', function () {
    var yqh_file = yqh_fileInput.files && yqh_fileInput.files[0];
    yqh_fileName.textContent = yqh_file ? yqh_file.name : '未选择文件';
  });

  yqh_uploadForm.addEventListener('submit', function (yqh_event) {
    yqh_event.preventDefault();

    var yqh_file = yqh_fileInput.files && yqh_fileInput.files[0];
    if (!yqh_file) {
      yqh_setUploadStatus('请先选择要上传的文件', true);
      return;
    }

    var yqh_formData = new FormData();
    yqh_formData.append('file', yqh_file);

    yqh_uploadBtn.disabled = true;
    yqh_setUploadStatus('正在上传并解析「' + yqh_file.name + '」…');

    fetch('/api/kb/upload', { method: 'POST', body: yqh_formData })
      .then(function (yqh_response) {
        return yqh_response.json();
      })
      .then(function (yqh_data) {
        console.log('[yqh] 知识库上传结果：', yqh_data);

        if (yqh_data.code !== 0) {
          yqh_setUploadStatus('上传失败：' + (yqh_data.msg || '未知错误'), true);
          return;
        }

        yqh_setUploadStatus('已入库：' + yqh_data.data.name + '（' + yqh_data.data.chunks + ' 个片段）');
        yqh_uploadForm.reset();
        yqh_fileName.textContent = '未选择文件';
        yqh_loadFiles();
      })
      .catch(function (yqh_error) {
        console.error('[yqh] 知识库上传失败：', yqh_error);
        yqh_setUploadStatus('上传失败：无法连接后端服务', true);
      })
      .then(function () {
        yqh_uploadBtn.disabled = false;
      });
  });

  yqh_fileList.addEventListener('click', function (yqh_event) {
    var yqh_btn = yqh_event.target.closest('.yqh_file_del');
    if (!yqh_btn) {
      return;
    }

    var yqh_group = yqh_btn.dataset.group;
    var yqh_name = yqh_btn.parentNode.querySelector('.yqh_file_title').textContent;

    if (!window.confirm('确定删除「' + yqh_name + '」及其全部片段吗？')) {
      return;
    }

    fetch('/api/kb/files/' + encodeURIComponent(yqh_group), { method: 'DELETE' })
      .then(function (yqh_response) {
        return yqh_response.json();
      })
      .then(function (yqh_data) {
        console.log('[yqh] 删除知识库文件：', yqh_data);
        yqh_setUploadStatus(yqh_data.code === 0 ? '已删除：' + yqh_name : '删除失败：' + yqh_data.msg, yqh_data.code !== 0);
        yqh_loadFiles();
      })
      .catch(function (yqh_error) {
        console.error('[yqh] 删除知识库文件失败：', yqh_error);
        yqh_setUploadStatus('删除失败：无法连接后端服务', true);
      });
  });

  // 问答
  function yqh_appendMessage(yqh_role, yqh_text) {
    var yqh_msg = document.createElement('div');
    yqh_msg.className = 'yqh_msg ' + (yqh_role === 'user' ? 'yqh_msg_user' : 'yqh_msg_assistant');

    var yqh_bubble = document.createElement('div');
    yqh_bubble.className = 'yqh_bubble';
    yqh_bubble.textContent = yqh_text;

    yqh_msg.appendChild(yqh_bubble);
    yqh_chatBody.appendChild(yqh_msg);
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
    yqh_text.textContent = '正在检索知识库…';

    var yqh_dots = document.createElement('span');
    yqh_dots.className = 'yqh_dots';
    yqh_dots.innerHTML = '<span></span><span></span><span></span>';

    yqh_wrap.appendChild(yqh_text);
    yqh_wrap.appendChild(yqh_dots);
    yqh_bubble.appendChild(yqh_wrap);
    yqh_msg.appendChild(yqh_bubble);
    yqh_chatBody.appendChild(yqh_msg);
    yqh_scrollToBottom();
    return yqh_msg;
  }

  function yqh_setBusy(yqh_value) {
    yqh_busy = yqh_value;
    yqh_sendBtn.disabled = yqh_value;
    yqh_sendBtn.textContent = yqh_value ? '检索中' : '发送';
    yqh_chatInput.disabled = yqh_value;
  }

  function yqh_ask() {
    if (yqh_busy) {
      return;
    }

    var yqh_question = yqh_chatInput.value.trim();
    if (!yqh_question) {
      yqh_chatInput.focus();
      return;
    }

    yqh_appendMessage('user', yqh_question);
    yqh_chatInput.value = '';
    var yqh_thinking = yqh_appendThinking();
    yqh_setBusy(true);

    fetch('/api/kb/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: yqh_question, provider: yqh_providerSelect.value })
    })
      .then(function (yqh_response) {
        return yqh_response.json();
      })
      .then(function (yqh_data) {
        console.log('[yqh] 知识库问答结果：', yqh_data);

        if (yqh_data.code !== 0) {
          console.error('[yqh] 知识库问答失败：', yqh_data.msg);
          yqh_thinking.classList.add('yqh_msg_error');
          yqh_thinking.querySelector('.yqh_bubble').textContent = '提示：' + (yqh_data.msg || '问答服务暂时不可用');
          return;
        }

        yqh_thinking.remove();
        var yqh_msg = yqh_appendMessage('assistant', yqh_data.data.answer);

        if (yqh_data.data.sources && yqh_data.data.sources.length > 0) {
          var yqh_src = document.createElement('div');
          yqh_src.className = 'yqh_src';
          yqh_data.data.sources.forEach(function (yqh_item) {
            var yqh_tag = document.createElement('span');
            yqh_tag.className = 'yqh_src_item';
            yqh_tag.textContent = yqh_item.name + ' · 第' + yqh_item.seq + '段';
            yqh_src.appendChild(yqh_tag);
          });
          yqh_msg.appendChild(yqh_src);
        }

        if (yqh_data.data.model) {
          yqh_chatMeta.textContent = yqh_data.data.model + ' · ' + yqh_data.data.provider;
        }
      })
      .catch(function (yqh_error) {
        console.error('[yqh] 知识库问答请求失败：', yqh_error);
        yqh_thinking.classList.add('yqh_msg_error');
        yqh_thinking.querySelector('.yqh_bubble').textContent = '提示：网络请求失败，请确认后端服务已启动（端口 8419）';
      })
      .then(function () {
        yqh_setBusy(false);
        yqh_chatInput.focus();
        yqh_scrollToBottom();
      });
  }

  yqh_chatForm.addEventListener('submit', function (yqh_event) {
    yqh_event.preventDefault();
    yqh_ask();
  });

  yqh_chatInput.addEventListener('keydown', function (yqh_event) {
    if (yqh_event.key === 'Enter' && !yqh_event.shiftKey && !yqh_event.isComposing) {
      yqh_event.preventDefault();
      yqh_ask();
    }
  });

  // 服务商下拉框
  fetch('/api/ai/providers')
    .then(function (yqh_response) {
      return yqh_response.json();
    })
    .then(function (yqh_data) {
      if (yqh_data.code !== 0) {
        return;
      }
      yqh_providerSelect.innerHTML = '';
      (yqh_data.data.list || []).forEach(function (yqh_item) {
        var yqh_option = document.createElement('option');
        yqh_option.value = yqh_item.key;
        yqh_option.textContent = yqh_item.label;
        yqh_providerSelect.appendChild(yqh_option);
      });
      yqh_providerSelect.value = yqh_data.data.defaultProvider;
    })
    .catch(function (yqh_error) {
      console.error('[yqh] 获取服务商列表失败：', yqh_error);
    });

  yqh_loadFiles();
})();
