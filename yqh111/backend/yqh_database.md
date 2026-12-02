<!-- 姓名：于清华 | 学号：24002120419 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash -->

# yqh_database.md

> 记录规则：每次建表、改表或插入数据后，按执行顺序追加对应 SQL（含测试数据 INSERT），只凭本文件即可在新机器上完整重建数据库。

---

## 2026-11-20 14:15 · 建立科技新闻表并插入 10 条测试数据

```sql
-- 姓名：于清华 | 学号：24002120419 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash

CREATE DATABASE IF NOT EXISTS yqh_gallery DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE yqh_gallery;

CREATE TABLE IF NOT EXISTS yqh_news (
  yqh_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '新闻ID',
  yqh_title VARCHAR(120) NOT NULL COMMENT '标题',
  yqh_category VARCHAR(30) NOT NULL COMMENT '分类',
  yqh_source VARCHAR(40) NOT NULL COMMENT '来源',
  yqh_author VARCHAR(30) NOT NULL COMMENT '作者',
  yqh_summary VARCHAR(500) NOT NULL COMMENT '摘要',
  yqh_publish_time DATETIME NOT NULL COMMENT '发布时间',
  yqh_views INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览量',
  yqh_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (yqh_id),
  KEY yqh_idx_publish_time (yqh_publish_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='科技新闻表';

INSERT INTO yqh_news
  (yqh_title, yqh_category, yqh_source, yqh_author, yqh_summary, yqh_publish_time, yqh_views)
VALUES
  ('国产开源大模型发布多模态新版本，推理成本下降四成', '人工智能', '科技前沿', '林澈',
   '新一代模型在图文理解与长上下文任务上显著提升，官方称同等效果下推理成本较上一代下降约 40%，并同步开源模型权重。',
   '2026-11-20 09:30:00', 8621),
  ('1.6T 硅光模块进入量产，数据中心互联带宽再翻倍', '芯片', '产业观察', '周知远',
   '国内厂商宣布 1.6T 硅光模块完成量产验证，单端口功耗降低 25%，将用于超大规模数据中心的叶脊组网。',
   '2026-11-19 16:45:00', 6430),
  ('千比特级量子纠错实验完成，逻辑错误率创新低', '量子计算', '科学前线', '陈默',
   '研究团队在超导量子处理器上实现千比特规模的表面码纠错，逻辑量子比特错误率较此前降低一个数量级。',
   '2026-11-19 10:20:00', 4987),
  ('人形机器人进驻汽车总装线，实现 24 小时协同作业', '机器人', '智能制造周刊', '苏晚',
   '某汽车工厂部署 30 台人形机器人参与总装搬运与质检，单班产能提升 12%，运维人员通过云端统一调度。',
   '2026-11-18 15:10:00', 7215),
  ('固态电池中试线落地，能量密度突破 400Wh/kg', '新能源', '绿色产业报', '顾行',
   '硫化物路线固态电池中试线正式投产，样品能量密度达 410Wh/kg，循环 800 次后容量保持率仍超过 90%。',
   '2026-11-18 09:05:00', 5832),
  ('低轨卫星互联网完成组网，偏远地区时延降至 30 毫秒', '通信', '数字时代', '沈知微',
   '一期组网卫星数量突破 600 颗，实测下行速率 220Mbps，为海洋、山区等场景提供稳定宽带接入。',
   '2026-11-17 14:35:00', 9124),
  ('AI 编程助手覆盖研发全流程，代码评审效率提升 35%', '软件', '开发者观察', '方屿',
   '新版助手支持需求拆解、单元测试生成与缺陷定位，某互联网团队试点后代码评审平均耗时下降 35%。',
   '2026-11-16 11:50:00', 4380),
  ('脑机接口临床试验完成首例长期植入，患者实现文字交流', '生物科技', '医工交叉前沿', '叶清',
   '柔性电极植入方案完成 12 个月随访，受试者可通过意念输入中文，平均每分钟输出 18 个字符。',
   '2026-11-15 18:20:00', 6751),
  ('液冷数据中心行业标准发布，PUE 降至 1.1 以下', '数据中心', '产业观察', '周知远',
   '新标准明确冷板式液冷系统的设计、运维与测试要求，试点项目全年平均 PUE 达到 1.08。',
   '2026-11-13 10:40:00', 3126),
  ('6G 通感一体化外场试验完成，单用户速率达 100Gbps', '通信', '科学前线', '陈默',
   '试验在毫米波与太赫兹混合组网条件下完成，单用户峰值速率 100Gbps，同时实现厘米级感知定位。',
   '2026-11-11 09:15:00', 8043);
```

- 执行时间：2026-11-20 14:15
- 执行方式：mysql 客户端以 utf8mb4 执行上述脚本
- 结果：数据库 `yqh_gallery` 与表 `yqh_news` 创建成功，插入测试数据 10 条

---

## 2026-11-20 14:20 · 建立艺术作品图文表并插入 8 条测试数据

```sql
-- 姓名：于清华 | 学号：24002120419 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash

USE yqh_gallery;

CREATE TABLE IF NOT EXISTS yqh_artwork (
  yqh_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '作品ID',
  yqh_title VARCHAR(100) NOT NULL COMMENT '作品名',
  yqh_artist VARCHAR(40) NOT NULL COMMENT '艺术家',
  yqh_year SMALLINT UNSIGNED NOT NULL COMMENT '创作年份',
  yqh_category VARCHAR(20) NOT NULL COMMENT '类别',
  yqh_medium VARCHAR(60) NOT NULL COMMENT '材质',
  yqh_description VARCHAR(300) NOT NULL COMMENT '作品简介',
  yqh_image_url VARCHAR(500) NOT NULL COMMENT '图片地址',
  yqh_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (yqh_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='艺术作品图文表';

INSERT INTO yqh_artwork
  (yqh_title, yqh_artist, yqh_year, yqh_category, yqh_medium, yqh_description, yqh_image_url)
VALUES
  ('静默的留白', '沈砚', 2025, '油画', '布面油画',
   '象牙白与石墨灰在画布上反复叠加，厚涂的笔触在光线下留下细密阴影，让空白本身成为画面主体。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=minimalist%20abstract%20oil%20painting%2C%20ivory%20and%20graphite%20palette%2C%20thick%20textured%20brushstrokes%2C%20fine%20art%20gallery&image_size=portrait_4_3'),
  ('远山如黛', '顾青山', 2024, '水墨', '宣纸水墨',
   '以淡墨层层晕染远山轮廓，留出大片宣纸本色，雾霭在纸面缓慢流动，安静而克制。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=traditional%20chinese%20ink%20wash%20landscape%2C%20misty%20mountains%2C%20rice%20paper%20texture%2C%20minimalist&image_size=portrait_4_3'),
  ('酒红的秩序', '林知远', 2026, '综合材料', '金箔与丙烯',
   '深酒红与金箔在几何分割中彼此制衡，硬边与金属光泽共同构建出一套冷静的视觉秩序。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=geometric%20abstract%20composition%2C%20deep%20wine%20red%20and%20gold%20leaf%20on%20charcoal%20canvas&image_size=portrait_4_3'),
  ('窗边的枯枝', '苏晚', 2023, '摄影', '艺术微喷',
   '陶罐与干枯枝条置于窗边，柔和侧光掠过釉面，在深色背景上留下安静的呼吸感。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=still%20life%20photograph%2C%20ceramic%20vase%20with%20dried%20branches%2C%20soft%20window%20light%2C%20dark%20background&image_size=portrait_4_3'),
  ('混凝土之光', '陈默', 2022, '摄影', '银盐照片',
   '黑白影调下，粗野主义立面的阴影被切割成几何块面，坚硬材料显露出近乎柔软的层次。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=black%20and%20white%20architectural%20photography%2C%20concrete%20brutalist%20facade%2C%20dramatic%20shadows&image_size=portrait_4_3'),
  ('曲线与金属', '叶清', 2025, '雕塑', '抛光黄铜',
   '抛光的黄铜曲面在暗色背景中反射出柔和轮廓，弧线与锐角并置，探讨重量与轻逸的边界。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=abstract%20brass%20sculpture%2C%20curved%20polished%20metal%20forms%2C%20dark%20studio%20backdrop%2C%20soft%20rim%20light&image_size=portrait_4_3'),
  ('手势', '方屿', 2024, '素描', '炭笔纸本',
   '炭笔以极简的线条捕捉抬手瞬间，笔势果断，让未完成的部分保留呼吸与余韵。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=charcoal%20figure%20sketch%2C%20expressive%20gestural%20lines%2C%20ivory%20paper%20texture&image_size=portrait_4_3'),
  ('灰度渐变', '周知远', 2026, '绘画', '矿物颜料',
   '矿物颜料在画布上形成从象牙白到石墨灰的缓慢过渡，观看时色域随光线变化而轻轻呼吸。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=color%20field%20painting%2C%20muted%20ivory%20and%20graphite%20gradient%2C%20subtle%20texture%2C%20contemporary%20art&image_size=portrait_4_3');
```

- 执行时间：2026-11-20 14:20
- 执行方式：mysql 客户端以 utf8mb4 执行上述脚本
- 结果：表 `yqh_artwork` 创建成功，插入测试数据 8 条

---

## 2026-11-20 14:31 · 修改作品图片地址为本地生成图片

```sql
-- 原在线图片接口需鉴权无法直接作为 img 加载，改为本地生成的 8 张作品图片
-- 图片文件：frontend/images/yqh_artwork_01.jpg ~ yqh_artwork_08.jpg

USE yqh_gallery;

UPDATE yqh_artwork
SET yqh_image_url = CONCAT('/images/yqh_artwork_', LPAD(yqh_id, 2, '0'), '.jpg');
```

- 执行时间：2026-11-20 14:31
- 结果：8 条作品的图片地址更新为 `/images/yqh_artwork_XX.jpg`

-- 2026-11-25 知识库表（按文件分片存储）
CREATE TABLE IF NOT EXISTS yqh_kb_file (
  yqh_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  yqh_group VARCHAR(40) NOT NULL,
  yqh_name VARCHAR(255) NOT NULL,
  yqh_ext VARCHAR(16) NOT NULL,
  yqh_size INT UNSIGNED NOT NULL DEFAULT 0,
  yqh_seq INT UNSIGNED NOT NULL DEFAULT 0,
  yqh_content MEDIUMTEXT NOT NULL,
  yqh_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY yqh_idx_group (yqh_group)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 测试数据（知识库文件解析后的分片，共 8 条）
INSERT INTO yqh_kb_file (yqh_group, yqh_name, yqh_ext, yqh_size, yqh_seq, yqh_content, yqh_created_at) VALUES ('yqhkbmwvrlcw63dhyts', '中华美食街商家手册.docx', '.docx', 39158, 1, '中华美食街商家手册（2026 版）\n\n一、街区位置与规模\n\n中华美食街位于杭州市西湖区文三路 88 号，共 36 家特色餐饮商户，营业面积约 1.2 万平方米。街区分为面食区、烧烤区、小吃区、甜品饮品区四个区域，入口处设有导览图与电子屏。地铁 2 号线学院路站 B 口步行约 600 米可达，公交 15 路、33 路在美食街站下车即到。\n\n二、营业时间\n\n街区每天 10:00 开门营业，22:00 闭市，21:30 停止接单。全年无休，春节正月初一至初三仅部分商户营业，具体以当日公告为准。雨天正常营业，如遇极端天气会通过公众号提前发布调整通知。\n\n三、订座与排队\n\n工作日 11:30 至 13:00、17:30 至 19:30 为用餐高峰，建议提前电话订座。8 人以上团体订座请提前一天联系客服。现场取号后可在公众号查看排队进度，过号 3 次需重新取号。', 'Wed Nov 25 2026 14:50:42 GMT+0800 (中国标准时间)');
INSERT INTO yqh_kb_file (yqh_group, yqh_name, yqh_ext, yqh_size, yqh_seq, yqh_content, yqh_created_at) VALUES ('yqhkbmwvrlcw63dhyts', '中华美食街商家手册.docx', '.docx', 39158, 2, '高峰，建议提前电话订座。8 人以上团体订座请提前一天联系客服。现场取号后可在公众号查看排队进度，过号 3 次需重新取号。\n\n四、招牌菜\n\n老巷牛肉面：牛骨高汤熬制 8 小时，配手工碱水面与卤牛肉，售价 28 元，可选微辣。\n\n炭火羊肉串：选用内蒙古羔羊肉，果木炭现烤，10 元一串，5 串起售，撒孜然或辣椒面。\n\n秘制麻辣小龙虾：每日鲜活配送，蒜香与十三香两种口味，168 元一份约 2 斤，可加年糕。\n\n桂花糯米藕：糯米填充莲藕慢煮 4 小时，淋桂花蜜，22 元一份，冷热皆可。\n\n酸梅汤：乌梅、陈皮、山楂古法熬制，冰镇供应，8 元一杯，可免费续杯一次。\n\n五、配送范围与费用\n\n以美食街为中心 5 公里内提供配送，满 30 元起送，基础配送费 5 元；22:00 后下单加收 3 元夜间配送费。超出 5 公里可选择到店自取或同城跑腿。', 'Wed Nov 25 2026 14:50:42 GMT+0800 (中国标准时间)');
INSERT INTO yqh_kb_file (yqh_group, yqh_name, yqh_ext, yqh_size, yqh_seq, yqh_content, yqh_created_at) VALUES ('yqhkbmwvrlcw63dhyts', '中华美食街商家手册.docx', '.docx', 39158, 3, '满 30 元起送，基础配送费 5 元；22:00 后下单加收 3 元夜间配送费。超出 5 公里可选择到店自取或同城跑腿。配送时间一般为下单后 30 至 50 分钟，高峰期可能延长。\n\n六、支付与发票\n\n支持微信、支付宝、银联云闪付及现金支付。单笔消费满 100 元可开具电子发票，结账时向前台登记抬头与税号，发票将在 24 小时内发送至预留邮箱。\n\n七、停车与无障碍设施\n\n街区地下停车场提供 120 个车位，消费满 88 元可免费停车 2 小时。主入口设有无障碍坡道，1 号、3 号卫生间配备无障碍扶手，服务台可借用轮椅与婴儿车。\n\n八、联系方式\n\n客服电话：0571-8888 4190，服务时间 10:00 至 22:00。邮箱：service@zhmsj.example.com。', 'Wed Nov 25 2026 14:50:42 GMT+0800 (中国标准时间)');
INSERT INTO yqh_kb_file (yqh_group, yqh_name, yqh_ext, yqh_size, yqh_seq, yqh_content, yqh_created_at) VALUES ('yqhkbmwvrlcw63dhyts', '中华美食街商家手册.docx', '.docx', 39158, 4, '1-8888 4190，服务时间 10:00 至 22:00。邮箱：service@zhmsj.example.com。投诉与建议可在“中华美食街”公众号留言，工作人员会在 1 个工作日内回复。\n\n九、常见问题\n\n可以带宠物吗？街区外摆区域允许牵绳小型犬，室内商户不可携宠入内。\n\n有儿童座椅吗？服务台可免费借用儿童座椅与餐具，数量有限先到先得。\n\n能外带吗？所有商户均支持打包外带，打包盒按成本收取 1 至 3 元。\n\n十、会员与优惠\n\n关注“中华美食街”公众号即可注册会员，消费 1 元累计 1 积分，100 积分可抵 5 元。每周二为会员日，指定商户菜品 9 折；生日当月可领取甜品或饮品兑换券一张。会员积分自获得之日起 12 个月内有效，逾期自动清零。', 'Wed Nov 25 2026 14:50:42 GMT+0800 (中国标准时间)');
INSERT INTO yqh_kb_file (yqh_group, yqh_name, yqh_ext, yqh_size, yqh_seq, yqh_content, yqh_created_at) VALUES ('yqhkbmwvrlcw63dhyts', '中华美食街商家手册.docx', '.docx', 39158, 5, '日，指定商户菜品 9 折；生日当月可领取甜品或饮品兑换券一张。会员积分自获得之日起 12 个月内有效，逾期自动清零。\n\n团体用餐优惠：10 人以上提前一天预订可享 95 折，20 人以上可申请包场，包场需支付 500 元定金，提前 48 小时取消可全额退还。\n\n十一、食品安全与卫生\n\n街区所有商户均持有食品经营许可证，从业人员持健康证上岗，每日晨检记录留档。食材实行统一采购与索证索票，冷链食材全程 0 至 4 摄氏度保存，小龙虾、牛羊肉等重点食材每日留样 48 小时。\n\n后厨明档可视，顾客可通过玻璃窗口或公众号直播查看操作过程。如发现食品安全问题，可拨打客服电话或通过公众号投诉，街区承诺 30 分钟内响应。\n\n十二、失物招领与应急\n\n遗失物品可到主入口服务台登记，工作人员会核对监控与商户上交记录。', 'Wed Nov 25 2026 14:50:42 GMT+0800 (中国标准时间)');
INSERT INTO yqh_kb_file (yqh_group, yqh_name, yqh_ext, yqh_size, yqh_seq, yqh_content, yqh_created_at) VALUES ('yqhkbmwvrlcw63dhyts', '中华美食街商家手册.docx', '.docx', 39158, 6, '街区承诺 30 分钟内响应。\n\n十二、失物招领与应急\n\n遗失物品可到主入口服务台登记，工作人员会核对监控与商户上交记录。街区内配备 AED 一台（位于服务台旁），并设有 2 个应急医药箱，如遇突发情况请联系就近商户或拨打 120。', 'Wed Nov 25 2026 14:50:42 GMT+0800 (中国标准时间)');
INSERT INTO yqh_kb_file (yqh_group, yqh_name, yqh_ext, yqh_size, yqh_seq, yqh_content, yqh_created_at) VALUES ('yqhkbmwvrlcwnck4815', '中华美食街招牌菜与配送说明.pptx', '.pptx', 38258, 1, '第 1 页\n中华美食街\n招牌菜与配送说明 · 2026\n\n第 2 页\n招牌菜总览\n老巷牛肉面 · 炭火羊肉串 · 秘制麻辣小龙虾 · 桂花糯米藕 · 酸梅汤\n\n第 3 页\n老巷牛肉面\n牛骨高汤熬制 8 小时，手工碱水面配卤牛肉。售价 28 元一碗，可选微辣，日均售出 300 碗。\n\n第 4 页\n炭火羊肉串\n内蒙古羔羊肉，果木炭现烤。10 元一串，5 串起售，可撒孜然或辣椒面，现点现烤约 8 分钟。\n\n第 5 页\n秘制麻辣小龙虾\n每日鲜活配送，蒜香与十三香两种口味。168 元一份约 2 斤，可加年糕，建议 2 至 3 人分享。\n\n第 6 页\n桂花糯米藕与酸梅汤\n糯米藕慢煮 4 小时淋桂花蜜，22 元一份；酸梅汤古法熬制，8 元一杯，可免费续杯一次。\n\n第 7 页\n配送范围说明\n以美食街为中心 5 公里内配送，满 30 元起送，基础配送费 5 元；', 'Wed Nov 25 2026 14:50:42 GMT+0800 (中国标准时间)');
INSERT INTO yqh_kb_file (yqh_group, yqh_name, yqh_ext, yqh_size, yqh_seq, yqh_content, yqh_created_at) VALUES ('yqhkbmwvrlcwnck4815', '中华美食街招牌菜与配送说明.pptx', '.pptx', 38258, 2, '杯，可免费续杯一次。\n\n第 7 页\n配送范围说明\n以美食街为中心 5 公里内配送，满 30 元起送，基础配送费 5 元；22:00 后加收 3 元夜间费，超出范围可到店自取。\n\n第 8 页\n营业时间与联系\n每天 10:00 至 22:00 营业，21:30 停止接单，全年无休。客服电话 0571-8888 4190。\n\n第 9 页\n会员与优惠\n关注公众号注册会员，消费 1 元累计 1 积分，100 积分抵 5 元。每周二会员日指定菜品 9 折，生日当月赠送甜品券。\n\n第 10 页\n食品安全承诺\n所有商户持证经营，冷链 0 至 4 摄氏度保存，重点食材每日留样 48 小时，后厨明档可视，投诉 30 分钟内响应。', 'Wed Nov 25 2026 14:50:42 GMT+0800 (中国标准时间)');
