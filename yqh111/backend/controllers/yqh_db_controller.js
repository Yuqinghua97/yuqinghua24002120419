/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
  数据库控制器：使用请求提交的用户名与密码测试 MySQL 连接
*/
const mysql = require('mysql2/promise');

// POST /api/db/connect
exports.yqh_connectDatabase = async (req, res) => {
  const yqh_body = req.body || {};
  const yqh_user = typeof yqh_body.user === 'string' ? yqh_body.user.trim() : '';
  const yqh_password = typeof yqh_body.password === 'string' ? yqh_body.password : '';
  const yqh_host = process.env.DB_HOST || 'localhost';
  const yqh_port = Number(process.env.DB_PORT) || 3306;

  if (!yqh_user || !yqh_password) {
    return res.json({ code: 1001, msg: '用户名和密码不能为空', data: {} });
  }

  let yqh_conn = null;

  try {
    yqh_conn = await mysql.createConnection({
      host: yqh_host,
      port: yqh_port,
      user: yqh_user,
      password: yqh_password,
      connectTimeout: 5000
    });

    const [yqh_rows] = await yqh_conn.query('SELECT VERSION() AS yqh_version');

    res.json({
      code: 0,
      msg: '数据库连接成功',
      data: {
        host: yqh_host,
        port: yqh_port,
        user: yqh_user,
        version: yqh_rows[0].yqh_version
      }
    });
  } catch (yqh_err) {
    console.error('[yqh] 数据库连接失败：', yqh_err.message);
    res.json({
      code: 1002,
      msg: '数据库连接失败：' + yqh_err.message,
      data: {}
    });
  } finally {
    if (yqh_conn) {
      await yqh_conn.end().catch(() => {});
    }
  }
};
