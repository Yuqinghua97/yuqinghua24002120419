<!-- 姓名：于清华 | 学号：24002120419 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash -->

# yqh_interface.md

> 记录规则：每次创建或修改接口后，按时间顺序追加：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间（只追加，禁止覆盖）。

---

## 2026-11-20 14:11 · POST /api/db/connect

- 接口路径：`/api/db/connect`
- HTTP 方法：`POST`
- 说明：使用提交的用户名、密码测试 MySQL 连接；主机与端口取自 `backend/.env`（DB_HOST，默认 localhost；DB_PORT，默认 3306）。
- 请求头：`Content-Type: application/json`
- 请求参数：

```json
{
  "user": "root",
  "password": "Root@123456"
}
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "host": "localhost",
    "port": 3306,
    "user": "root",
    "version": "8.0.40"
  }
}
```

- 响应格式（参数缺失）：

```json
{
  "code": 1001,
  "msg": "用户名和密码不能为空",
  "data": {}
}
```

- 响应格式（连接失败）：

```json
{
  "code": 1002,
  "msg": "数据库连接失败：Access denied for user 'root'@'localhost' (using password: YES)",
  "data": {}
}
```

- 修改时间：2026-11-20 14:11


---

## 2026-11-20 14:15 · GET /api/news

- 接口路径：`/api/news`
- HTTP 方法：`GET`
- 说明：从 MySQL 表 `yqh_news` 读取科技新闻列表，按发布时间倒序返回。
- 请求参数：无
- 请求示例：`GET http://localhost:8419/api/news`
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "获取新闻列表成功",
  "data": {
    "total": 10,
    "list": [
      {
        "id": 1,
        "title": "国产开源大模型发布多模态新版本，推理成本下降四成",
        "category": "人工智能",
        "source": "科技前沿",
        "author": "林澈",
        "summary": "新一代模型在图文理解与长上下文任务上显著提升……",
        "publishTime": "2026-11-20 09:30",
        "views": 8621
      }
    ]
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 2001,
  "msg": "获取新闻列表失败：数据库错误信息",
  "data": {
    "total": 0,
    "list": []
  }
}
```

- 修改时间：2026-11-20 14:15

---

## 2026-11-20 14:20 · GET /api/artworks

- 接口路径：`/api/artworks`
- HTTP 方法：`GET`
- 说明：从 MySQL 表 `yqh_artwork` 读取艺术作品图文列表，按作品 ID 升序返回。
- 请求参数：无
- 请求示例：`GET http://localhost:8419/api/artworks`
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "获取作品列表成功",
  "data": {
    "total": 8,
    "list": [
      {
        "id": 1,
        "title": "静默的留白",
        "artist": "沈砚",
        "year": 2025,
        "category": "油画",
        "medium": "布面油画",
        "description": "象牙白与石墨灰在画布上反复叠加……",
        "imageUrl": "https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=...&image_size=portrait_4_3"
      }
    ]
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 3001,
  "msg": "获取作品列表失败：数据库错误信息",
  "data": {
    "total": 0,
    "list": []
  }
}
```

- 修改时间：2026-11-20 14:20

---

## 2026-11-20 14:31 · GET /api/artworks（字段取值调整）

- 接口路径：`/api/artworks`
- HTTP 方法：`GET`
- 变更说明：`imageUrl` 不再使用在线图片接口，改为返回本地图片路径，其余字段与响应结构不变。
- 响应示例（data.list 单项）：

```json
{
  "id": 1,
  "title": "静默的留白",
  "artist": "沈砚",
  "year": 2025,
  "category": "油画",
  "medium": "布面油画",
  "description": "象牙白与石墨灰在画布上反复叠加……",
  "imageUrl": "/images/yqh_artwork_01.jpg"
}
```

- 修改时间：2026-11-20 14:31

---

## 2026-11-25 14:16 · POST /api/ai/chat

- 接口路径：`/api/ai/chat`
- HTTP 方法：`POST`
- 说明：把完整的 `messages` 多轮对话转发给兼容 OpenAI 的大模型接口；服务商由 `backend/.env` 的 `AI_PROVIDER` 决定（`siliconflow` / `qiniu`），切换服务商无需改代码。API Key 只存在服务端 `.env`，不下发到前端。
- 请求参数（JSON）：

```json
{
  "messages": [
    { "role": "user", "content": "请用一句话介绍杭州" },
    { "role": "assistant", "content": "杭州是……" },
    { "role": "user", "content": "我刚才问了什么？" }
  ]
}
```

- 参数说明：`messages` 必填，元素为 `{role, content}`，`role` 仅支持 `system / user / assistant`；服务端最多取最近 20 条，单条内容截断到 4000 字符。
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "对话成功",
  "data": {
    "provider": "siliconflow",
    "model": "Qwen/Qwen2.5-7B-Instruct",
    "answer": "您刚才问的是请用一句话介绍杭州。",
    "usage": { "prompt_tokens": 30, "completion_tokens": 20, "total_tokens": 50 }
  }
}
```

- 响应格式（失败示例：Key 无效）：

```json
{
  "code": 4002,
  "msg": "API Key 无效或已失效，请检查 backend/.env 中的 AI Key 配置",
  "data": { "provider": "siliconflow" }
}
```

- 失败码：4000 未配置服务；4001 messages 校验失败；4002 Key 无效；4003 请求过于频繁；4004 其他上游错误；4005 模型不存在；4006 返回内容为空；4007 超时；4008 无法连接服务。
- 修改时间：2026-11-25 14:16

### 2026-11-25 14:33 变更（改造为“中华美食街在线客服”）

- system 提示词改为由服务端常量 `YQH_SYSTEM_PROMPT` 强制注入，前端传入的 `system` 消息一律忽略，前端无法修改客服人设。
- 提示词限定只回答：营业时间（10:00—22:00，21:30 停止接单）、招牌菜（老巷牛肉面、炭火羊肉串、秘制麻辣小龙虾、桂花糯米藕、酸梅汤）、配送范围（5 公里内、满 30 元起送）；其余问题统一礼貌拒绝并引导留言。
- 采样参数改为 `temperature=0.2`、`max_tokens=300`，降低发散与编造。
- `messages` 仅允许 `user / assistant`；过滤后为空时返回 `code=4001` “messages 中没有有效的对话内容”。
- 修改时间：2026-11-25 14:33

### 2026-11-25 14:44 变更（前端可切换服务商）

- 新增接口：`GET /api/ai/providers`
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取服务商列表成功",
  "data": {
    "defaultProvider": "siliconflow",
    "list": [
      { "key": "siliconflow", "label": "硅基流动", "model": "Qwen/Qwen2.5-7B-Instruct" },
      { "key": "qiniu", "label": "七牛", "model": "qiniu/conatus-free" }
    ]
  }
}
```

- `POST /api/ai/chat` 新增可选参数 `provider`：`siliconflow` / `qiniu`；不传时使用 `.env` 的 `AI_PROVIDER`。传入其它值返回 `code=4009`（不支持的服务商）。
- 请求示例：

```json
{ "provider": "qiniu", "messages": [{ "role": "user", "content": "有什么招牌菜？" }] }
```

- 服务地址、模型、Key 仍由后端按服务商从 `.env` 读取，前端只传服务商名称，不下发任何密钥。
- 修改时间：2026-11-25 14:44

---

## 2026-11-25 14:55 · 知识库（RAG）接口

### POST /api/kb/upload

- 请求格式：`multipart/form-data`，字段 `file`
- 支持类型：`.txt .md .doc .docx .pdf .ppt .pptx`，单文件 ≤ 20MB
- 响应示例：

```json
{
  "code": 0,
  "msg": "上传并解析成功",
  "data": {
    "group": "yqhkbmwvrlcw63dhyts",
    "name": "中华美食街商家手册.docx",
    "ext": ".docx",
    "size": 39158,
    "chunks": 6,
    "textLength": 1418
  }
}
```

- 失败码：5001 未选文件/格式不支持/超过 20MB；5002 解析失败；5003 解析后无文本。

### GET /api/kb/files

- 响应示例：

```json
{
  "code": 0,
  "msg": "获取知识库文件成功",
  "data": {
    "total": 1,
    "list": [{
      "yqh_group": "yqhkbmwvrlcw63dhyts",
      "yqh_name": "中华美食街商家手册.docx",
      "yqh_ext": ".docx",
      "yqh_size": 39158,
      "yqh_chunks": 6,
      "yqh_text_len": "1891",
      "yqh_created_at": "2026-11-25 14:50"
    }]
  }
}
```

### DELETE /api/kb/files/:group

- 响应示例：

```json
{ "code": 0, "msg": "删除成功", "data": { "group": "yqhkbmwvrlcw63dhyts", "deletedChunks": 6 } }
```

- 失败码：5005 标识不合法；5006 文件不存在；5007 删除失败。

### POST /api/kb/chat

- 请求参数：

```json
{ "question": "麻辣小龙虾多少钱一份？", "provider": "siliconflow" }
```

- 检索方式：中文 2-gram 切词 + TF-IDF 打分取前 4 个片段；无命中时直接返回提示，不调用大模型。
- 响应示例：

```json
{
  "code": 0,
  "msg": "问答成功",
  "data": {
    "answer": "麻辣小龙虾售价168元一份，约2斤。参考：中华美食街招牌菜与配送说明.pptx",
    "sources": [{ "name": "中华美食街招牌菜与配送说明.pptx", "seq": 1, "score": 42.7 }],
    "provider": "siliconflow",
    "model": "Qwen/Qwen2.5-7B-Instruct",
    "usage": { "prompt_tokens": 1070, "completion_tokens": 26, "total_tokens": 1096 }
  }
}
```

- 控制台：每次调用都会输出 `[yqh] 知识库检索命中 N 个片段，发送给大模型的数据：` 与 `[yqh] 接收自大模型的数据：`，后接完整 JSON。
- 失败码：5010 问题为空；4002 Key 无效；4003 请求频繁；4004 上游错误；4007 超时；4008 网络失败。
- 修改时间：2026-11-25 14:55

---

## 2026-11-25 15:01 · 图像识别接口

### POST /api/vision/describe

- 请求格式：`multipart/form-data`，字段 `image`
- 支持类型：`.jpg .jpeg .png .webp .gif .bmp`，单张 ≤ 10MB
- 调用模型：复用 `.env` 中 `SILICONFLOW_BASE_URL`、`SILICONFLOW_API_KEY`、`SILICONFLOW_VISION_MODEL`（Qwen/Qwen3-VL-8B-Instruct）；图片以 Base64 data URL 发送
- 响应示例：

```json
{
  "code": 0,
  "msg": "识别成功",
  "data": {
    "description": "抽象油画作品，以灰黑色厚涂笔触在米白色肌理画布上形成斜向流动的形态，笔触粗犷有力，层次丰富，具强烈立体感与动感。构图呈对角线延伸，色彩对比鲜明，突出颜料质感与肌理。无文字内容。",
    "model": "Qwen/Qwen3-VL-8B-Instruct",
    "image": { "name": "yqh_artwork_01.jpg", "size": 1210403, "mime": "image/jpeg" },
    "usage": { "prompt_tokens": 3705, "completion_tokens": 66, "total_tokens": 3771 }
  }
}
```

- 控制台：打印 `[yqh] 图像识别发送给大模型的数据：`（Base64 截断显示，避免刷屏）与 `[yqh] 图像识别接收自大模型的数据：` 完整 JSON。
- 失败码：6001 未选图片/格式不支持/超过 10MB；6002 视觉模型未配置；6005 Key 无效；6006 请求频繁；6007 模型不可用；6009 超时；6010 网络失败。
- 修改时间：2026-11-25 15:01

---

## 2026-11-25 15:07 · 语音识别接口

### POST /api/asr/transcribe

- 请求格式：`multipart/form-data`，字段 `audio`
- 支持类型：`.wav .mp3 .m4a .aac .ogg .flac`，单个 ≤ 20MB（约 5 分钟）
- 上游：七牛 `POST https://api.qnaigc.com/v1/audio/transcriptions`，模型 `qwen-audio-3.0-asr-flash`，使用 `.env` 的 `QINIU_CUSTOMER_SERVICE_API_KEY`
- 响应示例：

```json
{
  "code": 0,
  "msg": "识别成功",
  "data": {
    "text": "欢迎光临中华美食街，我们的招牌菜有牛肉面和小龙虾。",
    "model": "qwen-audio-3.0-asr-flash",
    "seconds": 6,
    "audio": { "name": "yqh_speech_demo.wav", "size": 281502, "ext": ".wav" }
  }
}
```

- 控制台：输出 `[yqh] 语音识别发送给七牛的数据：`（模型、文件名、大小）与 `[yqh] 语音识别接收自七牛的数据：`（完整 JSON）。
- 失败码：7001 未选音频/格式不支持/超过 20MB；7002 未配置七牛；7005 Key 无效；7006 请求频繁；7007 文件过大；7008 未识别到语音；7009 超时；7010 网络失败。
- 说明：七牛该模型的 `/v1/chat/completions` 音频入参当前返回 502，实测 `/v1/audio/transcriptions` 正常，故采用转写接口。
- 修改时间：2026-11-25 15:07
