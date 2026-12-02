/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
  知识库路由：上传、文件列表、删除、基于知识库的问答
*/
const express = require('express');
const yqh_kbController = require('../controllers/yqh_kb_controller');

const yqh_router = express.Router();

// 包裹 multer，把上传错误转成统一 JSON
yqh_router.post('/kb/upload', (req, res, yqh_next) => {
  yqh_kbController.yqh_uploadMiddleware(req, res, (yqh_err) => {
    if (yqh_err) {
      const yqh_msg = yqh_err.code === 'LIMIT_FILE_SIZE'
        ? '文件不能超过 20MB'
        : '上传失败：' + yqh_err.message;
      res.json({ code: 5001, msg: yqh_msg, data: {} });
      return;
    }
    yqh_next();
  });
}, yqh_kbController.yqh_uploadFile);

yqh_router.get('/kb/files', yqh_kbController.yqh_listFiles);
yqh_router.delete('/kb/files/:group', yqh_kbController.yqh_deleteFile);
yqh_router.post('/kb/chat', yqh_kbController.yqh_chat);

module.exports = yqh_router;
