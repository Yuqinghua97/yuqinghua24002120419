/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
  图像识别控制器：上传图片转 Base64，调用硅基流动视觉模型生成中文描述
*/
const path = require('path');
const multer = require('multer');
require('dotenv').config();

const YQH_MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const YQH_ALLOWED_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp'];

const yqh_mimeMap = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.bmp': 'image/bmp'
};

const yqh_prompt = [
  '你是一位图像描述助手。请用简洁、准确的中文描述这张图片：主要对象、场景、颜色与构图；',
  '如果图片中有文字，请转述关键文字内容。不要编造无法确认的细节，控制在 150 字以内。'
].join('');

const yqh_upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: YQH_MAX_IMAGE_SIZE },
  fileFilter: (req, file, yqh_cb) => {
    const yqh_ext = path.extname(file.originalname || '').toLowerCase();
    if (!YQH_ALLOWED_EXTS.includes(yqh_ext)) {
      yqh_cb(new Error('仅支持 jpg、jpeg、png、webp、gif、bmp 图片'));
      return;
    }
    yqh_cb(null, true);
  }
});

exports.yqh_uploadMiddleware = yqh_upload.single('image');

// POST /api/vision/describe
exports.yqh_describe = async (req, res) => {
  if (!req.file) {
    res.json({ code: 6001, msg: '请选择要识别的图片', data: {} });
    return;
  }

  const yqh_baseUrl = process.env.SILICONFLOW_BASE_URL;
  const yqh_apiKey = process.env.SILICONFLOW_API_KEY;
  const yqh_model = process.env.SILICONFLOW_VISION_MODEL;

  if (!yqh_baseUrl || !yqh_apiKey || !yqh_model) {
    res.json({ code: 6002, msg: '未配置视觉模型，请检查 backend/.env 中的 SILICONFLOW_* 配置', data: {} });
    return;
  }

  const yqh_ext = path.extname(req.file.originalname || '').toLowerCase();
  const yqh_mime = yqh_mimeMap[yqh_ext] || req.file.mimetype || 'image/jpeg';
  const yqh_dataUrl = 'data:' + yqh_mime + ';base64,' + req.file.buffer.toString('base64');

  const yqh_payload = {
    model: yqh_model,
    messages: [{
      role: 'user',
      content: [
        { type: 'image_url', image_url: { url: yqh_dataUrl } },
        { type: 'text', text: yqh_prompt }
      ]
    }],
    temperature: 0.3,
    max_tokens: 400
  };

  console.log('[yqh] 图像识别发送给大模型的数据：');
  console.log(JSON.stringify({
    model: yqh_payload.model,
    messages: [{
      role: 'user',
      content: [
        { type: 'image_url', image_url: { url: yqh_dataUrl.slice(0, 80) + '...(base64 已截断)' } },
        { type: 'text', text: yqh_prompt }
      ]
    }],
    temperature: yqh_payload.temperature,
    max_tokens: yqh_payload.max_tokens
  }, null, 2));

  try {
    const yqh_response = await fetch(yqh_baseUrl.replace(/\/+$/, '') + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + yqh_apiKey
      },
      body: JSON.stringify(yqh_payload),
      signal: AbortSignal.timeout(90000)
    });

    if (!yqh_response.ok) {
      const yqh_detail = await yqh_response.text();
      console.error('[yqh] 图像识别失败：HTTP ' + yqh_response.status + ' ' + yqh_detail.slice(0, 300));

      let yqh_code = 6004;
      let yqh_msg = 'AI 服务返回错误（HTTP ' + yqh_response.status + '），请稍后再试';
      if (yqh_response.status === 401 || yqh_response.status === 403) {
        yqh_code = 6005;
        yqh_msg = 'API Key 无效或已失效，请检查 backend/.env 中的 AI Key 配置';
      } else if (yqh_response.status === 429) {
        yqh_code = 6006;
        yqh_msg = '请求过于频繁，请稍后再试';
      } else if (yqh_response.status === 404) {
        yqh_code = 6007;
        yqh_msg = '视觉模型不可用，请检查 SILICONFLOW_VISION_MODEL 配置';
      }

      res.json({ code: yqh_code, msg: yqh_msg, data: {} });
      return;
    }

    const yqh_data = await yqh_response.json();
    console.log('[yqh] 图像识别接收自大模型的数据：');
    console.log(JSON.stringify(yqh_data, null, 2));

    const yqh_choice = yqh_data.choices && yqh_data.choices[0];
    const yqh_answer = yqh_choice && yqh_choice.message && yqh_choice.message.content;

    if (!yqh_answer) {
      res.json({ code: 6008, msg: '模型没有返回有效描述，请换一张图片重试', data: {} });
      return;
    }

    res.json({
      code: 0,
      msg: '识别成功',
      data: {
        description: yqh_answer,
        model: yqh_data.model || yqh_model,
        image: {
          name: Buffer.from(req.file.originalname, 'latin1').toString('utf8'),
          size: req.file.size,
          mime: yqh_mime
        },
        usage: yqh_data.usage || null
      }
    });
  } catch (yqh_err) {
    const yqh_isTimeout = yqh_err.name === 'TimeoutError' || yqh_err.name === 'AbortError';
    console.error('[yqh] 图像识别调用失败：' + yqh_err.name + ' ' + yqh_err.message);
    res.json({
      code: yqh_isTimeout ? 6009 : 6010,
      msg: yqh_isTimeout ? '识别超时，请稍后重试' : '无法连接 AI 服务，请检查网络或 Base URL 配置',
      data: {}
    });
  }
};
