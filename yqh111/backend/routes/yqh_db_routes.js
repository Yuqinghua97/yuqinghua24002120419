/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
  数据库相关路由，统一挂载在 /api 前缀下
*/
const express = require('express');
const yqh_dbController = require('../controllers/yqh_db_controller');

const yqh_router = express.Router();

yqh_router.post('/db/connect', yqh_dbController.yqh_connectDatabase);

module.exports = yqh_router;
