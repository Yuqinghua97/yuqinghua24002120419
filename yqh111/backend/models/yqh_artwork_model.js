/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
  艺术作品数据模型：查询 yqh_artwork 表
*/
const yqh_pool = require('../config/yqh_db');

exports.yqh_findAllArtworks = async () => {
  const yqh_sql = `
    SELECT
      yqh_id AS id,
      yqh_title AS title,
      yqh_artist AS artist,
      yqh_year AS year,
      yqh_category AS category,
      yqh_medium AS medium,
      yqh_description AS description,
      yqh_image_url AS imageUrl
    FROM yqh_artwork
    ORDER BY yqh_id ASC
  `;

  const [yqh_rows] = await yqh_pool.query(yqh_sql);
  return yqh_rows;
};
