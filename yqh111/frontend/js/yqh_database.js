/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
  数据库连接页交互：提交凭据，调用 /api/db/connect 并展示结果
*/
(function () {
  'use strict';

  var yqh_form = document.getElementById('yqh_db_form');
  var yqh_userInput = document.getElementById('yqh_db_user');
  var yqh_passwordInput = document.getElementById('yqh_db_password');
  var yqh_submitBtn = document.getElementById('yqh_db_submit');
  var yqh_msgBox = document.getElementById('yqh_db_msg');
  var yqh_result = document.getElementById('yqh_db_result');
  var yqh_hostCell = document.getElementById('yqh_db_host');
  var yqh_userCell = document.getElementById('yqh_db_user_out');
  var yqh_versionCell = document.getElementById('yqh_db_version');

  function yqh_showMessage(yqh_text, yqh_type) {
    yqh_msgBox.className = 'yqh_msg yqh_msg_' + yqh_type;
    yqh_msgBox.textContent = yqh_text;
  }

  function yqh_clearMessage() {
    yqh_msgBox.className = 'yqh_msg';
    yqh_msgBox.textContent = '';
  }

  function yqh_setLoading(yqh_loading) {
    yqh_submitBtn.disabled = yqh_loading;
    yqh_submitBtn.textContent = yqh_loading ? '连接中…' : '连接数据库';
  }

  yqh_form.addEventListener('submit', function (yqh_event) {
    yqh_event.preventDefault();

    var yqh_user = yqh_userInput.value.trim();
    var yqh_password = yqh_passwordInput.value;

    yqh_result.hidden = true;
    yqh_clearMessage();

    if (!yqh_user || !yqh_password) {
      yqh_showMessage('用户名和密码不能为空', 'error');
      console.error('[yqh] 数据库连接失败：用户名或密码为空');
      return;
    }

    yqh_setLoading(true);
    yqh_showMessage('正在连接数据库…', 'pending');

    fetch('/api/db/connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: yqh_user, password: yqh_password })
    })
      .then(function (yqh_response) {
        return yqh_response.json();
      })
      .then(function (yqh_resultData) {
        console.log('[yqh] 数据库连接响应：', yqh_resultData);

        if (yqh_resultData.code === 0) {
          var yqh_info = yqh_resultData.data || {};
          yqh_hostCell.textContent = yqh_info.host + ':' + yqh_info.port;
          yqh_userCell.textContent = yqh_info.user;
          yqh_versionCell.textContent = yqh_info.version;
          yqh_result.hidden = false;
          yqh_showMessage(yqh_resultData.msg || '数据库连接成功', 'success');
          return;
        }

        console.error('[yqh] 数据库连接失败：', yqh_resultData.msg);
        yqh_showMessage(yqh_resultData.msg || '数据库连接失败', 'error');
      })
      .catch(function (yqh_error) {
        console.error('[yqh] 请求后端接口失败：', yqh_error);
        yqh_showMessage('无法连接后端服务，请确认服务已启动（端口 8419）', 'error');
      })
      .finally(function () {
        yqh_setLoading(false);
      });
  });
})();
