/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
  AI 对话路由，统一挂载在 /api 前缀下
*/
const express = require('express');
const yqh_aiController = require('../controllers/yqh_ai_controller');

const yqh_router = express.Router();

yqh_router.get('/ai/providers', yqh_aiController.yqh_providers);
yqh_router.post('/ai/chat', yqh_aiController.yqh_chat);

module.exports = yqh_router;
