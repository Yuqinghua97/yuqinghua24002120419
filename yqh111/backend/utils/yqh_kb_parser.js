/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
  知识库文件解析与检索工具：支持 txt/md/docx/doc/pdf/pptx/ppt，文本切片、关键词打分
*/
const path = require('path');
const mammoth = require('mammoth');
const WordExtractor = require('word-extractor');
const pdfParse = require('pdf-parse');
const AdmZip = require('adm-zip');

const YQH_SUPPORTED_EXTS = ['.txt', '.md', '.docx', '.doc', '.pdf', '.pptx', '.ppt'];
const YQH_CHUNK_SIZE = 380;
const YQH_CHUNK_OVERLAP = 60;

exports.yqh_supportedExts = YQH_SUPPORTED_EXTS;

// 解析 pptx：本质是 zip，逐页取 <a:t> 文本
function yqh_parsePptx(yqh_buffer) {
  const yqh_zip = new AdmZip(yqh_buffer);
  const yqh_slides = yqh_zip.getEntries()
    .filter((yqh_entry) => /^ppt\/slides\/slide\d+\.xml$/.test(yqh_entry.entryName))
    .sort((yqh_a, yqh_b) => yqh_a.entryName.localeCompare(yqh_b.entryName, undefined, { numeric: true }));

  return yqh_slides.map((yqh_entry, yqh_index) => {
    const yqh_xml = yqh_entry.getData().toString('utf8');
    const yqh_texts = [];
    const yqh_reg = /<a:t[^>]*>([\s\S]*?)<\/a:t>/g;
    let yqh_match = yqh_reg.exec(yqh_xml);
    while (yqh_match) {
      const yqh_text = yqh_match[1]
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .trim();
      if (yqh_text) {
        yqh_texts.push(yqh_text);
      }
      yqh_match = yqh_reg.exec(yqh_xml);
    }
    return '第 ' + (yqh_index + 1) + ' 页\n' + yqh_texts.join('\n');
  }).join('\n\n');
}

// 解析旧版 ppt：二进制中以 UTF-16LE 存文本，尽力提取可读片段
function yqh_parseLegacyPpt(yqh_buffer) {
  const yqh_raw = yqh_buffer.toString('utf16le');
  const yqh_segments = yqh_raw.match(/[\u4e00-\u9fa5A-Za-z0-9，。、；：！？（）《》%．,.:;!?()\-\s]{4,}/g) || [];
  return yqh_segments
    .map((yqh_seg) => yqh_seg.trim())
    .filter((yqh_seg) => /[\u4e00-\u9fa5A-Za-z]{2}/.test(yqh_seg))
    .join('\n');
}

// 按扩展名解析文件内容
exports.yqh_parseFile = async (yqh_buffer, yqh_filename) => {
  const yqh_ext = path.extname(yqh_filename || '').toLowerCase();

  if (yqh_ext === '.txt' || yqh_ext === '.md') {
    return yqh_buffer.toString('utf8');
  }

  if (yqh_ext === '.docx') {
    const yqh_result = await mammoth.extractRawText({ buffer: yqh_buffer });
    return yqh_result.value || '';
  }

  if (yqh_ext === '.doc') {
    const yqh_extractor = new WordExtractor();
    const yqh_doc = await yqh_extractor.extract(yqh_buffer);
    return yqh_doc.getBody() || '';
  }

  if (yqh_ext === '.pdf') {
    const yqh_result = await pdfParse(yqh_buffer);
    return yqh_result.text || '';
  }

  if (yqh_ext === '.pptx') {
    return yqh_parsePptx(yqh_buffer);
  }

  if (yqh_ext === '.ppt') {
    const yqh_text = yqh_parseLegacyPpt(yqh_buffer);
    if (yqh_text.replace(/\s/g, '').length < 60) {
      throw new Error('旧版 .ppt 文本提取失败，请用 PowerPoint 另存为 .pptx 后上传');
    }
    return yqh_text;
  }

  throw new Error('暂不支持该文件类型：' + yqh_ext);
};

// 文本切片：优先在换行/句号处断开，保留少量重叠
exports.yqh_splitText = (yqh_text) => {
  const yqh_clean = String(yqh_text || '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t\u00a0]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (!yqh_clean) {
    return [];
  }

  const yqh_chunks = [];
  let yqh_start = 0;

  while (yqh_start < yqh_clean.length) {
    let yqh_end = Math.min(yqh_start + YQH_CHUNK_SIZE, yqh_clean.length);

    if (yqh_end < yqh_clean.length) {
      const yqh_window = yqh_clean.slice(yqh_start, yqh_end);
      const yqh_break = Math.max(
        yqh_window.lastIndexOf('\n'),
        yqh_window.lastIndexOf('。'),
        yqh_window.lastIndexOf('；'),
        yqh_window.lastIndexOf('. ')
      );
      if (yqh_break > YQH_CHUNK_SIZE * 0.6) {
        yqh_end = yqh_start + yqh_break + 1;
      }
    }

    const yqh_chunk = yqh_clean.slice(yqh_start, yqh_end).trim();
    if (yqh_chunk) {
      yqh_chunks.push(yqh_chunk);
    }

    if (yqh_end >= yqh_clean.length) {
      break;
    }
    yqh_start = yqh_end - YQH_CHUNK_OVERLAP;
  }

  return yqh_chunks;
};

// 中文按 2-gram、英文数字按单词切词
function yqh_tokenize(yqh_text) {
  const yqh_normalized = String(yqh_text || '').toLowerCase().replace(/[^\u4e00-\u9fa5a-z0-9]+/g, ' ');
  const yqh_tokens = [];

  yqh_normalized.split(' ').forEach((yqh_seg) => {
    if (!yqh_seg) {
      return;
    }
    if (/^[a-z0-9]+$/.test(yqh_seg)) {
      yqh_tokens.push(yqh_seg);
      return;
    }
    if (yqh_seg.length === 1) {
      yqh_tokens.push(yqh_seg);
      return;
    }
    for (let yqh_i = 0; yqh_i < yqh_seg.length - 1; yqh_i += 1) {
      yqh_tokens.push(yqh_seg.slice(yqh_i, yqh_i + 2));
    }
  });

  return yqh_tokens;
}

// 关键词打分检索：TF-IDF 简化版，返回前 topK 个相关片段
exports.yqh_rankChunks = (yqh_question, yqh_chunks, yqh_topK) => {
  const yqh_queryTokens = Array.from(new Set(yqh_tokenize(yqh_question)));
  if (yqh_queryTokens.length === 0 || yqh_chunks.length === 0) {
    return [];
  }

  const yqh_docs = yqh_chunks.map((yqh_chunk) => {
    const yqh_tokens = yqh_tokenize(yqh_chunk.yqh_content);
    const yqh_freq = new Map();
    yqh_tokens.forEach((yqh_token) => {
      yqh_freq.set(yqh_token, (yqh_freq.get(yqh_token) || 0) + 1);
    });
    return { yqh_chunk, yqh_freq };
  });

  const yqh_total = yqh_docs.length;
  const yqh_querySet = new Set(yqh_queryTokens);

  const yqh_scored = yqh_docs.map((yqh_doc) => {
    let yqh_score = 0;
    yqh_querySet.forEach((yqh_term) => {
      const yqh_tf = yqh_doc.yqh_freq.get(yqh_term) || 0;
      if (yqh_tf > 0) {
        let yqh_df = 0;
        yqh_docs.forEach((yqh_other) => {
          if (yqh_other.yqh_freq.has(yqh_term)) {
            yqh_df += 1;
          }
        });
        const yqh_idf = Math.log((yqh_total + 1) / (yqh_df + 1)) + 1;
        yqh_score += yqh_tf * yqh_idf;
      }
    });
    return { ...yqh_doc.yqh_chunk, yqh_score };
  });

  return yqh_scored
    .filter((yqh_item) => yqh_item.yqh_score > 0)
    .sort((yqh_a, yqh_b) => yqh_b.yqh_score - yqh_a.yqh_score)
    .slice(0, yqh_topK || 4);
};
