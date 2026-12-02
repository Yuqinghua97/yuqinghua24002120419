/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
  图像识别路由：上传图片并返回描述
*/
const express = require('express');
const yqh_visionController = require('../controllers/yqh_vision_controller');

const yqh_router = express.Router();

yqh_router.post('/vision/describe', (req, res, yqh_next) => {
  yqh_visionController.yqh_uploadMiddleware(req, res, (yqh_err) => {
    if (yqh_err) {
      const yqh_msg = yqh_err.code === 'LIMIT_FILE_SIZE'
        ? '图片不能超过 10MB'
        : '上传失败：' + yqh_err.message;
      res.json({ code: 6001, msg: yqh_msg, data: {} });
      return;
    }
    yqh_next();
  });
}, yqh_visionController.yqh_describe);

module.exports = yqh_router;
