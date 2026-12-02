/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
  知识库数据模型：yqh_kb_file 按文件分片存储，文件维度通过 yqh_group 聚合
*/
const yqh_pool = require('../config/yqh_db');

// 写入一个文件的所有分片
exports.yqh_insertChunks = async (yqh_file, yqh_chunks) => {
  const yqh_conn = await yqh_pool.getConnection();
  try {
    await yqh_conn.beginTransaction();

    for (let yqh_i = 0; yqh_i < yqh_chunks.length; yqh_i += 1) {
      await yqh_conn.query(
        `INSERT INTO yqh_kb_file
          (yqh_group, yqh_name, yqh_ext, yqh_size, yqh_seq, yqh_content)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [yqh_file.yqh_group, yqh_file.yqh_name, yqh_file.yqh_ext, yqh_file.yqh_size, yqh_i + 1, yqh_chunks[yqh_i]]
      );
    }

    await yqh_conn.commit();
  } catch (yqh_err) {
    await yqh_conn.rollback();
    throw yqh_err;
  } finally {
    yqh_conn.release();
  }
};

// 文件列表：按 group 聚合
exports.yqh_listFiles = async () => {
  const yqh_sql = `
    SELECT
      yqh_group AS yqh_group,
      yqh_name AS yqh_name,
      yqh_ext AS yqh_ext,
      MAX(yqh_size) AS yqh_size,
      COUNT(*) AS yqh_chunks,
      SUM(CHAR_LENGTH(yqh_content)) AS yqh_text_len,
      DATE_FORMAT(MAX(yqh_created_at), '%Y-%m-%d %H:%i') AS yqh_created_at
    FROM yqh_kb_file
    GROUP BY yqh_group, yqh_name, yqh_ext
    ORDER BY MAX(yqh_created_at) DESC, yqh_group DESC
  `;
  const [yqh_rows] = await yqh_pool.query(yqh_sql);
  return yqh_rows;
};

// 删除整个文件（所有分片）
exports.yqh_deleteFile = async (yqh_group) => {
  const [yqh_result] = await yqh_pool.query('DELETE FROM yqh_kb_file WHERE yqh_group = ?', [yqh_group]);
  return yqh_result.affectedRows;
};

// 取出全部片段用于检索
exports.yqh_getAllChunks = async () => {
  const [yqh_rows] = await yqh_pool.query(
    'SELECT yqh_group AS yqh_group, yqh_name AS yqh_name, yqh_seq AS yqh_seq, yqh_content AS yqh_content FROM yqh_kb_file ORDER BY yqh_id ASC'
  );
  return yqh_rows;
};
