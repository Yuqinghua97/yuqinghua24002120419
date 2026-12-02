/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
  数据库连接池：统一从 backend/.env 读取 MySQL 配置
*/
const mysql = require('mysql2/promise');
require('dotenv').config();

const yqh_pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'yqh_gallery',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4'
});

module.exports = yqh_pool;
