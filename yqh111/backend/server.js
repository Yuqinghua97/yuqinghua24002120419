/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
  后端入口：Express 服务、CORS 与 frontend/ 静态资源托管
*/
const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const yqh_dbRoutes = require('./routes/yqh_db_routes');
const yqh_newsRoutes = require('./routes/yqh_news_routes');
const yqh_artworkRoutes = require('./routes/yqh_artwork_routes');
const yqh_aiRoutes = require('./routes/yqh_ai_routes');
const yqh_kbRoutes = require('./routes/yqh_kb_routes');
const yqh_visionRoutes = require('./routes/yqh_vision_routes');
const yqh_asrRoutes = require('./routes/yqh_asr_routes');

const yqh_app = express();
const yqh_port = 8419;

// 课程作业：开放全部跨域访问
yqh_app.use(cors());
yqh_app.use(express.json());
yqh_app.use(express.urlencoded({ extended: true }));

// 业务接口，统一 /api 前缀
yqh_app.use('/api', yqh_dbRoutes);
yqh_app.use('/api', yqh_newsRoutes);
yqh_app.use('/api', yqh_artworkRoutes);
yqh_app.use('/api', yqh_aiRoutes);
yqh_app.use('/api', yqh_kbRoutes);
yqh_app.use('/api', yqh_visionRoutes);
yqh_app.use('/api', yqh_asrRoutes);

// 托管前端静态资源
yqh_app.use(express.static(path.join(__dirname, '..', 'frontend')));

yqh_app.listen(yqh_port, () => {
  console.log(`[yqh] 服务已启动：http://localhost:${yqh_port}`);
});
