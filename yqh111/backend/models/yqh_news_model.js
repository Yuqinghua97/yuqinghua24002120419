/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
  科技新闻数据模型：查询 yqh_news 表
*/
const yqh_pool = require('../config/yqh_db');

exports.yqh_findAllNews = async () => {
  const yqh_sql = `
    SELECT
      yqh_id AS id,
      yqh_title AS title,
      yqh_category AS category,
      yqh_source AS source,
      yqh_author AS author,
      yqh_summary AS summary,
      DATE_FORMAT(yqh_publish_time, '%Y-%m-%d %H:%i') AS publishTime,
      yqh_views AS views
    FROM yqh_news
    ORDER BY yqh_publish_time DESC, yqh_id DESC
  `;

  const [yqh_rows] = await yqh_pool.query(yqh_sql);
  return yqh_rows;
};
