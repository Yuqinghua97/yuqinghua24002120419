/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
  艺术作品路由，统一挂载在 /api 前缀下
*/
const express = require('express');
const yqh_artworkController = require('../controllers/yqh_artwork_controller');

const yqh_router = express.Router();

yqh_router.get('/artworks', yqh_artworkController.yqh_getArtworkList);

module.exports = yqh_router;
