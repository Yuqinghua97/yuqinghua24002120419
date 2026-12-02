/*
  姓名：于清华 | 学号：24002120419 | 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
  AI 服务配置：根据请求指定的服务商（或 .env 中的 AI_PROVIDER）读取硅基流动/七牛的地址、模型与 Key
*/
require('dotenv').config();

const YQH_SUPPORTED_PROVIDERS = ['siliconflow', 'qiniu'];

// 默认服务商来自 .env，前端未指定时使用
exports.yqh_getDefaultProvider = () => (process.env.AI_PROVIDER || 'siliconflow').trim().toLowerCase();

exports.yqh_isSupportedProvider = (yqh_name) => YQH_SUPPORTED_PROVIDERS.includes(String(yqh_name || '').trim().toLowerCase());

// 返回下拉框需要的服务商列表（只含名称与模型，不含 Key）
exports.yqh_listProviders = () => YQH_SUPPORTED_PROVIDERS.map((yqh_key) => {
  const yqh_cfg = exports.yqh_getAiConfig(yqh_key);
  return {
    key: yqh_key,
    label: yqh_key === 'qiniu' ? '七牛' : '硅基流动',
    model: yqh_cfg.yqh_model || ''
  };
});

// 读取指定服务商的配置，未指定时回落到 .env 中的 AI_PROVIDER
exports.yqh_getAiConfig = (yqh_name) => {
  const yqh_provider = String(yqh_name || exports.yqh_getDefaultProvider()).trim().toLowerCase();

  if (yqh_provider === 'qiniu') {
    return {
      yqh_provider,
      yqh_baseUrl: process.env.QINIU_CUSTOMER_SERVICE_BASE_URL,
      yqh_model: process.env.QINIU_CUSTOMER_SERVICE_MODEL,
      yqh_apiKey: process.env.QINIU_CUSTOMER_SERVICE_API_KEY
    };
  }

  return {
    yqh_provider: 'siliconflow',
    yqh_baseUrl: process.env.SILICONFLOW_BASE_URL,
    yqh_model: process.env.SILICONFLOW_MODEL,
    yqh_apiKey: process.env.SILICONFLOW_API_KEY
  };
};
