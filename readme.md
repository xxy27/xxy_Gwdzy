# readme.md

```
姓名：【徐昕妤】 | 学号：【24001010927】 |
时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
```

## 项目信息

- 姓名：徐昕妤
- 学号：24001010927
- 项目名称：豆瓣读书 · 阅读社区（复刻）
- 项目类别：模仿

## 目录结构

```
.
├── frontend/              # 前端（原生 HTML / CSS / JavaScript）
│   ├── index.html         # 项目首页（页面导航 + Canvas 背景动画）
│   ├── xu_prompt.html     # 提示词记录页
│   ├── css/               # 样式
│   ├── js/                # 脚本，js/vendor/ 存放本地化的第三方库
│   ├── fonts/             # iconfont 图标文件
│   └── images/            # 图片资源
├── backend/               # 后端（Supabase）
│   ├── supabase/          # Supabase 配置
│   └── sql/               # 建表与测试数据 SQL
├── douban_read.html       # 豆瓣读书复刻页
├── tb.html                # 淘宝下导航复刻页
├── xuxinyu_prompt.md      # 提示词记录（追加写入）
├── xu_database.md         # 数据库变更 SQL 记录（追加写入）
└── AGENTS.md              # 项目开发规则
```

## 本地运行

```bash
python -m http.server 8848
```

浏览器访问 `http://localhost:8848/frontend/index.html`（根目录下其他页面也通过此入口跳转）。

## 页面入口

| 页面 | 路径 | 说明 |
| --- | --- | --- |
| 项目首页 | `frontend/index.html` | 页面导航 |
| 提示词记录 | `frontend/xu_prompt.html` | 开发指令归档与检索 |
| 豆瓣读书复刻 | `douban_read.html` | 模仿豆瓣读书首页 |
| 淘宝下导航 | `tb.html` | 模仿淘宝 App 下导航 |

## 技术说明

- 前端不依赖构建工具，使用原生 HTML / CSS / JavaScript
- Supabase SDK 已本地化到 `frontend/js/vendor/supabase.js`
- 数据库与后端使用 Supabase，表结构与测试数据记录在 `xu_database.md`
