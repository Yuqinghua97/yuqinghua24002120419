/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
  语音识别控制器：上传音频转写为文字，使用七牛 Qwen-Audio-3.0-ASR-Flash
*/
const path = require('path');
const multer = require('multer');
require('dotenv').config();

const YQH_ASR_MODEL = 'qwen-audio-3.0-asr-flash';
const YQH_MAX_AUDIO_SIZE = 20 * 1024 * 1024;
const YQH_ALLOWED_EXTS = ['.wav', '.mp3', '.m4a', '.aac', '.ogg', '.flac', '.mp4'];

const yqh_mimeMap = {
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.ogg': 'audio/ogg',
  '.flac': 'audio/flac',
  '.mp4': 'audio/mp4'
};

const yqh_upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: YQH_MAX_AUDIO_SIZE },
  fileFilter: (req, file, yqh_cb) => {
    const yqh_ext = path.extname(file.originalname || '').toLowerCase();
    if (!YQH_ALLOWED_EXTS.includes(yqh_ext)) {
      yqh_cb(new Error('仅支持 wav、mp3、m4a、aac、ogg、flac 音频'));
      return;
    }
    yqh_cb(null, true);
  }
});

exports.yqh_uploadMiddleware = yqh_upload.single('audio');

// POST /api/asr/transcribe
exports.yqh_transcribe = async (req, res) => {
  if (!req.file) {
    res.json({ code: 7001, msg: '请选择要识别的音频文件', data: {} });
    return;
  }

  const yqh_baseUrl = (process.env.QINIU_CUSTOMER_SERVICE_BASE_URL || '').replace(/\/+$/, '');
  const yqh_apiKey = process.env.QINIU_CUSTOMER_SERVICE_API_KEY;

  if (!yqh_baseUrl || !yqh_apiKey) {
    res.json({ code: 7002, msg: '未配置七牛语音识别，请检查 backend/.env 中的 QINIU_ 配置', data: {} });
    return;
  }

  const yqh_name = Buffer.from(req.file.originalname, 'latin1').toString('utf8');
  const yqh_ext = path.extname(yqh_name).toLowerCase();

  console.log('[yqh] 语音识别发送给七牛的数据：');
  console.log(JSON.stringify({
    endpoint: yqh_baseUrl + '/audio/transcriptions',
    model: YQH_ASR_MODEL,
    file: { name: yqh_name, size: req.file.size, mime: yqh_mimeMap[yqh_ext] || req.file.mimetype }
  }, null, 2));

  try {
    const yqh_form = new FormData();
    yqh_form.append('file', new Blob([req.file.buffer], { type: yqh_mimeMap[yqh_ext] || req.file.mimetype }), yqh_name);
    yqh_form.append('model', YQH_ASR_MODEL);

    const yqh_response = await fetch(yqh_baseUrl + '/audio/transcriptions', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + yqh_apiKey },
      body: yqh_form,
      signal: AbortSignal.timeout(90000)
    });

    const yqh_raw = await yqh_response.text();

    if (!yqh_response.ok) {
      console.error('[yqh] 语音识别失败：HTTP ' + yqh_response.status + ' ' + yqh_raw.slice(0, 300));

      let yqh_code = 7004;
      let yqh_msg = '语音识别服务返回错误（HTTP ' + yqh_response.status + '），请稍后再试';
      if (yqh_response.status === 401 || yqh_response.status === 403) {
        yqh_code = 7005;
        yqh_msg = 'API Key 无效或已失效，请检查 backend/.env 中的 QINIU 配置';
      } else if (yqh_response.status === 429) {
        yqh_code = 7006;
        yqh_msg = '请求过于频繁，请稍后再试';
      } else if (yqh_response.status === 413) {
        yqh_code = 7007;
        yqh_msg = '音频文件过大，请控制在 5 分钟以内';
      }

      res.json({ code: yqh_code, msg: yqh_msg, data: {} });
      return;
    }

    const yqh_data = JSON.parse(yqh_raw);
    console.log('[yqh] 语音识别接收自七牛的数据：');
    console.log(JSON.stringify(yqh_data, null, 2));

    const yqh_text = String(yqh_data.text || '').trim();
    if (!yqh_text) {
      res.json({ code: 7008, msg: '没有识别到有效语音，请换一段清晰的音频重试', data: {} });
      return;
    }

    res.json({
      code: 0,
      msg: '识别成功',
      data: {
        text: yqh_text,
        model: YQH_ASR_MODEL,
        seconds: yqh_data.usage && yqh_data.usage.seconds ? yqh_data.usage.seconds : null,
        audio: { name: yqh_name, size: req.file.size, ext: yqh_ext }
      }
    });
  } catch (yqh_err) {
    const yqh_isTimeout = yqh_err.name === 'TimeoutError' || yqh_err.name === 'AbortError';
    console.error('[yqh] 语音识别调用失败：' + yqh_err.name + ' ' + yqh_err.message);
    res.json({
      code: yqh_isTimeout ? 7009 : 7010,
      msg: yqh_isTimeout ? '识别超时，请稍后重试' : '无法连接语音识别服务，请检查网络或 Base URL 配置',
      data: {}
    });
  }
};
