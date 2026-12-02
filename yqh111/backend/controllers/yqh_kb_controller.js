/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
  知识库控制器：文件上传解析入库、文件管理、基于检索片段的问答（RAG）
*/
const path = require('path');
const multer = require('multer');
const yqh_aiConfig = require('../config/yqh_ai');
const yqh_kbModel = require('../models/yqh_kb_model');
const yqh_kbParser = require('../utils/yqh_kb_parser');

const YQH_MAX_UPLOAD_SIZE = 20 * 1024 * 1024;
const YQH_TOP_K = 4;

const yqh_kbPrompt = [
  '你是“中华美食街”的知识库客服。请严格依据【知识库片段】回答用户问题：',
  '1. 只使用片段中的信息回答，不编造价格、营业时间、电话等未出现的内容。',
  '2. 片段中没有的信息，回答“抱歉，知识库中暂未找到相关信息，您可以留言或补充上传资料”。',
  '3. 与美食街知识库无关的问题（写代码、闲聊、新闻等），礼貌说明只回答知识库相关问题。',
  '4. 回答不超过 120 字，可分点；使用了片段时在末尾用“参考：文件名”标注来源。'
].join('\n');

// multer：内存存储，限制类型与大小
const yqh_upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: YQH_MAX_UPLOAD_SIZE },
  fileFilter: (req, file, yqh_cb) => {
    const yqh_ext = path.extname(file.originalname || '').toLowerCase();
    if (!yqh_kbParser.yqh_supportedExts.includes(yqh_ext)) {
      yqh_cb(new Error('仅支持 txt、md、doc、docx、pdf、ppt、pptx 文件'));
      return;
    }
    yqh_cb(null, true);
  }
});

exports.yqh_uploadMiddleware = yqh_upload.single('file');

// POST /api/kb/upload
exports.yqh_uploadFile = async (req, res) => {
  if (!req.file) {
    res.json({ code: 5001, msg: '请选择要上传的知识库文件', data: {} });
    return;
  }

  const yqh_name = Buffer.from(req.file.originalname, 'latin1').toString('utf8');
  const yqh_ext = path.extname(yqh_name).toLowerCase();

  try {
    const yqh_text = await yqh_kbParser.yqh_parseFile(req.file.buffer, yqh_name);
    const yqh_chunks = yqh_kbParser.yqh_splitText(yqh_text);

    if (yqh_chunks.length === 0) {
      res.json({ code: 5003, msg: '文件解析后没有可用文本，请检查文件内容', data: {} });
      return;
    }

    const yqh_group = 'yqhkb' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    await yqh_kbModel.yqh_insertChunks({
      yqh_group,
      yqh_name,
      yqh_ext,
      yqh_size: req.file.size
    }, yqh_chunks);

    console.log('[yqh] 知识库文件入库：' + yqh_name + '，分片 ' + yqh_chunks.length + ' 个');

    res.json({
      code: 0,
      msg: '上传并解析成功',
      data: {
        group: yqh_group,
        name: yqh_name,
        ext: yqh_ext,
        size: req.file.size,
        chunks: yqh_chunks.length,
        textLength: yqh_text.replace(/\s/g, '').length
      }
    });
  } catch (yqh_err) {
    console.error('[yqh] 知识库文件解析失败：' + yqh_err.message);
    res.json({ code: 5002, msg: '文件解析失败：' + yqh_err.message, data: {} });
  }
};

// GET /api/kb/files
exports.yqh_listFiles = async (req, res) => {
  try {
    const yqh_rows = await yqh_kbModel.yqh_listFiles();
    res.json({ code: 0, msg: '获取知识库文件成功', data: { total: yqh_rows.length, list: yqh_rows } });
  } catch (yqh_err) {
    console.error('[yqh] 查询知识库文件失败：' + yqh_err.message);
    res.json({ code: 5004, msg: '查询知识库文件失败', data: {} });
  }
};

// DELETE /api/kb/files/:group
exports.yqh_deleteFile = async (req, res) => {
  const yqh_group = req.params.group;

  if (!yqh_group || !/^[a-z0-9]+$/.test(yqh_group)) {
    res.json({ code: 5005, msg: '文件标识不正确', data: {} });
    return;
  }

  try {
    const yqh_affected = await yqh_kbModel.yqh_deleteFile(yqh_group);
    if (yqh_affected === 0) {
      res.json({ code: 5006, msg: '文件不存在或已被删除', data: {} });
      return;
    }
    res.json({ code: 0, msg: '删除成功', data: { group: yqh_group, deletedChunks: yqh_affected } });
  } catch (yqh_err) {
    console.error('[yqh] 删除知识库文件失败：' + yqh_err.message);
    res.json({ code: 5007, msg: '删除失败', data: {} });
  }
};

// POST /api/kb/chat：检索片段后调用大模型回答
exports.yqh_chat = async (req, res) => {
  const yqh_question = String((req.body && req.body.question) || '').trim().slice(0, 500);
  const yqh_reqProvider = req.body && req.body.provider;

  if (!yqh_question) {
    res.json({ code: 5010, msg: '请输入问题', data: {} });
    return;
  }

  if (yqh_reqProvider && !yqh_aiConfig.yqh_isSupportedProvider(yqh_reqProvider)) {
    res.json({ code: 4009, msg: '不支持的服务商，请选择 siliconflow 或 qiniu', data: {} });
    return;
  }

  try {
    const yqh_allChunks = await yqh_kbModel.yqh_getAllChunks();

    if (yqh_allChunks.length === 0) {
      res.json({
        code: 0,
        msg: '知识库为空',
        data: { answer: '知识库中还没有文件，请先上传资料后再提问。', sources: [], usage: null }
      });
      return;
    }

    const yqh_top = yqh_kbParser.yqh_rankChunks(yqh_question, yqh_allChunks, YQH_TOP_K);

    if (yqh_top.length === 0) {
      res.json({
        code: 0,
        msg: '知识库中没有匹配内容',
        data: {
          answer: '抱歉，知识库中暂未找到与“' + yqh_question + '”相关的内容。您可以换个问法，或上传相关资料后再试。',
          sources: [],
          usage: null
        }
      });
      return;
    }

    const yqh_context = yqh_top.map((yqh_item, yqh_index) => (
      '[片段' + (yqh_index + 1) + '] 来源：' + yqh_item.yqh_name + '（第' + yqh_item.yqh_seq + '段）\n' + yqh_item.yqh_content
    )).join('\n\n');

    const yqh_cfg = yqh_aiConfig.yqh_getAiConfig(yqh_reqProvider);
    const yqh_payload = {
      model: yqh_cfg.yqh_model,
      messages: [
        { role: 'system', content: yqh_kbPrompt },
        { role: 'user', content: '【知识库片段】\n' + yqh_context + '\n\n【用户问题】' + yqh_question }
      ],
      temperature: 0.2,
      max_tokens: 500
    };

    console.log('[yqh] 知识库检索命中 ' + yqh_top.length + ' 个片段，发送给大模型的数据：');
    console.log(JSON.stringify(yqh_payload, null, 2));

    const yqh_url = yqh_cfg.yqh_baseUrl.replace(/\/+$/, '') + '/chat/completions';
    const yqh_response = await fetch(yqh_url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + yqh_cfg.yqh_apiKey
      },
      body: JSON.stringify(yqh_payload),
      signal: AbortSignal.timeout(60000)
    });

    if (!yqh_response.ok) {
      const yqh_detail = await yqh_response.text();
      console.error('[yqh] 知识库问答调用失败：HTTP ' + yqh_response.status + ' ' + yqh_detail.slice(0, 300));

      let yqh_code = 4004;
      let yqh_msg = 'AI 服务返回错误（HTTP ' + yqh_response.status + '），请稍后再试';
      if (yqh_response.status === 401 || yqh_response.status === 403) {
        yqh_code = 4002;
        yqh_msg = 'API Key 无效或已失效，请检查 backend/.env 中的 AI Key 配置';
      } else if (yqh_response.status === 429) {
        yqh_code = 4003;
        yqh_msg = '请求过于频繁，请稍后再试';
      }

      res.json({ code: yqh_code, msg: yqh_msg, data: { provider: yqh_cfg.yqh_provider } });
      return;
    }

    const yqh_data = await yqh_response.json();
    console.log('[yqh] 接收自大模型的数据：');
    console.log(JSON.stringify(yqh_data, null, 2));

    const yqh_choice = yqh_data.choices && yqh_data.choices[0];
    const yqh_answer = yqh_choice && yqh_choice.message && yqh_choice.message.content;

    if (!yqh_answer) {
      res.json({ code: 4006, msg: 'AI 没有返回有效内容，请重试', data: {} });
      return;
    }

    const yqh_sources = yqh_top.map((yqh_item) => ({
      name: yqh_item.yqh_name,
      seq: yqh_item.yqh_seq,
      score: Math.round(yqh_item.yqh_score * 100) / 100
    }));

    res.json({
      code: 0,
      msg: '问答成功',
      data: {
        answer: yqh_answer,
        sources: yqh_sources,
        provider: yqh_cfg.yqh_provider,
        model: yqh_data.model || yqh_cfg.yqh_model,
        usage: yqh_data.usage || null
      }
    });
  } catch (yqh_err) {
    const yqh_isTimeout = yqh_err.name === 'TimeoutError' || yqh_err.name === 'AbortError';
    console.error('[yqh] 知识库问答失败：' + yqh_err.name + ' ' + yqh_err.message);
    res.json({
      code: yqh_isTimeout ? 4007 : 4008,
      msg: yqh_isTimeout ? 'AI 响应超时，请稍后重试' : '无法连接 AI 服务，请检查网络或 Base URL 配置',
      data: {}
    });
  }
};
