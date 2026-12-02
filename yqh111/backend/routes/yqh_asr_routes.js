/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
  语音识别路由：上传音频并返回文字
*/
const express = require('express');
const yqh_asrController = require('../controllers/yqh_asr_controller');

const yqh_router = express.Router();

yqh_router.post('/asr/transcribe', (req, res, yqh_next) => {
  yqh_asrController.yqh_uploadMiddleware(req, res, (yqh_err) => {
    if (yqh_err) {
      const yqh_msg = yqh_err.code === 'LIMIT_FILE_SIZE'
        ? '音频不能超过 20MB（约 5 分钟）'
        : '上传失败：' + yqh_err.message;
      res.json({ code: 7001, msg: yqh_msg, data: {} });
      return;
    }
    yqh_next();
  });
}, yqh_asrController.yqh_transcribe);

module.exports = yqh_router;
