/**
 * 功能名称: 诗词图集数据服务器（端口 3008）
 * 作者: 于清华
 * 建立时间: 2026-11-13
 * 使用大模型: DeepSeek-V4.1-Flash
 *
 * 作用:
 *   1) 提供 GET /api/poems 接口，把 db.json 里的 poems 数组返回给页面；
 *   2) 以项目根目录（db 的上一级）为静态站点根，页面与资源走同一端口。
 * 启动: 在 db 目录执行  node server.js
 */
const yqh_express = require('express');
const yqh_path = require('path');
const yqh_fs = require('fs');

const yqh_app = yqh_express();
const yqh_port = 3008;
const yqh_projectRoot = yqh_path.join(__dirname, '..');
const yqh_dbPath = yqh_path.join(__dirname, 'db.json');

// 允许跨源访问接口：页面若用其他端口（如 Live Server 5500）或 file:// 打开，也能 fetch 到 3008 的数据
yqh_app.use((yqh_req, yqh_res, yqh_next) => {
  yqh_res.set('Access-Control-Allow-Origin', '*');
  yqh_next();
});

// 读取 db.json 并取出 poems 数组；每次请求都重新读文件，改数据后无需重启服务
function yqh_loadPoems() {
  const yqh_raw = yqh_fs.readFileSync(yqh_dbPath, 'utf8');
  const yqh_json = JSON.parse(yqh_raw);
  return Array.isArray(yqh_json.poems) ? yqh_json.poems : [];
}

// 数据接口：返回 { code, total, poems }，供 poem-gallery.html 通过 fetch 获取
yqh_app.get('/api/poems', (yqh_req, yqh_res) => {
  try {
    const yqh_poems = yqh_loadPoems();
    yqh_res.json({ code: 0, total: yqh_poems.length, poems: yqh_poems });
  } catch (yqh_err) {
    yqh_res.status(500).json({ code: 500, message: 'db.json 读取失败：' + yqh_err.message });
  }
});

// 静态资源：把项目根目录挂成站点根，poem-gallery.html 可直接用同端口访问
yqh_app.use(yqh_express.static(yqh_projectRoot));

// 图片代理：/api/image?url=远程地址，由服务器转发图片，避免防盗链与跨域拦截
yqh_app.get('/api/image', async (yqh_req, yqh_res) => {
  const yqh_url = yqh_req.query.url;
  if (!yqh_url || !/^https?:\/\//i.test(yqh_url)) {
    return yqh_res.status(400).json({ code: 400, message: '缺少合法的 url 参数' });
  }
  try {
    const yqh_remote = await fetch(yqh_url);
    if (!yqh_remote.ok) throw new Error('远程返回 ' + yqh_remote.status);
    const yqh_type = yqh_remote.headers.get('content-type') || 'image/jpeg';
    const yqh_buf = Buffer.from(await yqh_remote.arrayBuffer());
    yqh_res.set('Content-Type', yqh_type);
    yqh_res.set('Cache-Control', 'public, max-age=3600');
    yqh_res.send(yqh_buf);
  } catch (yqh_err) {
    yqh_res.status(502).json({ code: 502, message: '图片转发失败：' + yqh_err.message });
  }
});

// 启动 HTTP 服务并打印三个可用地址
yqh_app.listen(yqh_port, () => {
  console.log('诗词数据服务器已启动，端口 ' + yqh_port);
  console.log('页面地址: http://localhost:' + yqh_port + '/poem-gallery.html');
  console.log('接口地址: http://localhost:' + yqh_port + '/api/poems');
});
