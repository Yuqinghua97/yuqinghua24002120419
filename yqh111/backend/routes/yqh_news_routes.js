/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
  科技新闻路由，统一挂载在 /api 前缀下
*/
const express = require('express');
const yqh_newsController = require('../controllers/yqh_news_controller');

const yqh_router = express.Router();

yqh_router.get('/news', yqh_newsController.yqh_getNewsList);

module.exports = yqh_router;
