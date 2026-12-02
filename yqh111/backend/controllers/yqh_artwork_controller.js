/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
  艺术作品控制器：返回图文列表
*/
const yqh_artworkModel = require('../models/yqh_artwork_model');

// GET /api/artworks
exports.yqh_getArtworkList = async (req, res) => {
  try {
    const yqh_list = await yqh_artworkModel.yqh_findAllArtworks();

    res.json({
      code: 0,
      msg: '获取作品列表成功',
      data: {
        total: yqh_list.length,
        list: yqh_list
      }
    });
  } catch (yqh_err) {
    console.error('[yqh] 获取作品列表失败：', yqh_err.message);
    res.json({
      code: 3001,
      msg: '获取作品列表失败：' + yqh_err.message,
      data: {
        total: 0,
        list: []
      }
    });
  }
};
