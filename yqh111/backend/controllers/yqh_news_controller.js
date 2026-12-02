/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
  科技新闻控制器：返回新闻列表
*/
const yqh_newsModel = require('../models/yqh_news_model');

// GET /api/news
exports.yqh_getNewsList = async (req, res) => {
  try {
    const yqh_list = await yqh_newsModel.yqh_findAllNews();

    res.json({
      code: 0,
      msg: '获取新闻列表成功',
      data: {
        total: yqh_list.length,
        list: yqh_list
      }
    });
  } catch (yqh_err) {
    console.error('[yqh] 获取新闻列表失败：', yqh_err.message);
    res.json({
      code: 2001,
      msg: '获取新闻列表失败：' + yqh_err.message,
      data: {
        total: 0,
        list: []
      }
    });
  }
};
