# readme.md

```
姓名：【徐昕妤】 | 学号：【24001010927】 |
时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
```

## 项目信息

- 姓名：徐昕妤
- 学号：24001010927
- 项目名称：豆瓣读书 · 阅读社区（PC 端复刻）
- 项目类别：模仿
- 参考站点：https://book.douban.com/
- GitHub：https://github.com/xxy27/xxy_Gwdzy

## 项目概况

以豆瓣读书 PC 首页为视觉基准，复刻并扩展为一个可运行、可演示的完整站点：前台 10 个页面、后台 5 个管理页面，数据来自 Supabase PostgreSQL，登录鉴权使用 Supabase Auth，所有业务读写统一经过自建 Edge Function `xu-api`，详情页与搜索页接入大模型（硅基流动 `deepseek-ai/DeepSeek-V4-Flash`，仅在 Edge Function 中调用，密钥不进前端与仓库）。

## 技术架构

| 层次 | 技术 |
| --- | --- |
| 前端 | 原生 HTML5 / CSS3 / JavaScript（ES5 风格），无框架、无构建工具、无 CDN |
| 数据 | Supabase PostgreSQL，7 张业务表 |
| 鉴权 | Supabase Auth（JWT），前端 localStorage 保存会话 |
| 接口 | Supabase Edge Function `xu-api`（Deno），统一响应 `{code,message,data}` |
| 大模型 | 硅基流动 `deepseek-ai/DeepSeek-V4-Flash`，经 Edge Function 调用 |
| 图表 | 本地 ECharts（`frontend/js/vendor/echarts.min.js`） |
| 图标 | 本地 SVG symbol 雪碧图 + `frontend/fonts/xu_icons.css` |

## 目录结构

```
.
├── frontend/                     # 前端（站点根目录，原生实现）
│   ├── index.html                # 站点首页（豆瓣读书首页复刻，数据来自接口）
│   ├── xu_pages.html             # 项目页面导航
│   ├── xu_list.html              # 图书列表
│   ├── xu_detail.html            # 图书详情（AI 导读、书评、收藏）
│   ├── xu_search.html            # 搜索结果（搜索历史、AI 荐书）
│   ├── xu_ranking.html           # 排行榜（新书/畅销/好评）
│   ├── xu_news.html              # 图书资讯
│   ├── xu_login.html             # 登录（Canvas 验证码）
│   ├── xu_register.html          # 注册（密码强度）
│   ├── xu_profile.html           # 个人中心（资料/收藏/书评）
│   ├── xu_about.html             # 关于 / 帮助（FAQ 手风琴）
│   ├── xu_prompt.html            # 提示词记录展示页
│   ├── admin/                    # 后台管理 5 页
│   │   ├── index.html            # 仪表盘（ECharts）
│   │   ├── xu_books.html         # 图书管理
│   │   ├── xu_categories.html    # 分类管理
│   │   ├── xu_reviews.html       # 书评管理
│   │   └── xu_users.html         # 用户管理
│   ├── css/                      # xu_main.css 公共样式 + 各页面样式
│   ├── js/                       # xu_api.js / xu_common.js + 各页面脚本
│   │   └── vendor/               # 本地 ECharts 与 Supabase SDK
│   ├── images/                   # 封面、豆瓣图片、头像、空态图
│   └── fonts/                    # 图标样式
├── backend/
│   ├── supabase/functions/xu-api/index.ts   # Edge Function 源码
│   └── sql/schema.sql                       # 建表、索引、RLS、测试数据
├── douban_read.html              # 最初的豆瓣读书首页视觉参考稿
├── xuxinyu_prompt.md             # 提示词记录（追加写入）
├── xu_database.md                # 数据库变更与测试数据 SQL（追加写入）
├── 24001010927-徐昕妤-interface.md # 接口文档
└── AGENTS.md                     # 项目开发规则
```

## 本地运行

```bash
python -m http.server 8848
```

浏览器访问：`http://localhost:8848/frontend/index.html`

> 前端为纯静态资源，接口直接请求已部署的 Supabase Edge Function，无需本地启动后端。

## 页面清单

| 前台页面 | 路径 | 说明 |
| --- | --- | --- |
| 首页 | `frontend/index.html` | 新书速递、每月热门榜、畅销榜、电子图书、图书资讯、热门标签 |
| 页面导航 | `frontend/xu_pages.html` | 课程页面入口汇总 |
| 图书列表 | `frontend/xu_list.html` | 分类筛选、排序、分页、URL 同步 |
| 图书详情 | `frontend/xu_detail.html` | `?id=` 取数、简介、书评、相关推荐、AI 导读、收藏 |
| 搜索结果 | `frontend/xu_search.html` | 关键词搜索、过滤、历史记录、AI 荐书 |
| 排行榜 | `frontend/xu_ranking.html` | 新书榜 / 畅销榜 / 好评榜选项卡 |
| 图书资讯 | `frontend/xu_news.html` | 分类筛选、置顶、搜索、分页 |
| 登录 | `frontend/xu_login.html` | 邮箱密码、Canvas 验证码、登录态保持 |
| 注册 | `frontend/xu_register.html` | 昵称、邮箱、密码强度、自动登录 |
| 个人中心 | `frontend/xu_profile.html` | 资料编辑、我的收藏、我的书评 |
| 关于/帮助 | `frontend/xu_about.html` | 项目说明、FAQ 手风琴、开发者信息 |

| 后台页面 | 路径 | 说明 |
| --- | --- | --- |
| 仪表盘 | `frontend/admin/index.html` | 4 个统计卡片 + 饼图/折线图/柱状图 |
| 图书管理 | `frontend/admin/xu_books.html` | 列表、搜索、分页、新增、编辑、删除 |
| 分类管理 | `frontend/admin/xu_categories.html` | 列表、搜索、分页、新增、编辑、删除 |
| 书评管理 | `frontend/admin/xu_reviews.html` | 审核状态筛选、编辑、删除 |
| 用户管理 | `frontend/admin/xu_users.html` | 角色/状态编辑、新增、删除 |

## 接口一览

- `GET /books/list`、`GET /books/detail`、`GET /books/search`
- `GET /categories/list`、`GET /news/list`、`GET /reviews/list`
- `POST /auth/register`、`POST /auth/login`、`GET /auth/me`
- `PUT /user/profile`、`GET/POST/DELETE /favorites`、`GET/POST/DELETE /reviews`
- `GET /admin/stat/overview`
- `GET/POST/PUT/DELETE /admin/{books|categories|reviews|users}`
- `POST /ai/guide`、`POST /ai/recommend`

统一响应：`{ code: 0, message: "ok", data: ... }`；未登录 `401`，非管理员 `403`，业务错误在 `message` 中说明。详见 [24001010927-徐昕妤-interface.md](./24001010927-徐昕妤-interface.md)。

## 数据库

- 项目：Supabase `nmactivbehjrgkqwbeox`
- 数据表：`xu_categories`(20)、`xu_books`(32)、`xu_profiles`、`xu_reviews`、`xu_favorites`、`xu_news`(20)、`xu_config`
- 所有表启用 RLS；匿名用户只读已上架图书、已发布书评与分类
- 完整 SQL 见 `backend/sql/schema.sql`，变更记录见 `xu_database.md`

## 演示账号

| 角色 | 邮箱 | 密码 |
| --- | --- | --- |
| 管理员 | `admin24001010927@xu.com` | 见答辩演示说明 |
| 普通用户 | `test24001010927@xu.com` | 见答辩演示说明 |

密码由 Supabase Auth 加密存储，仓库中不保存明文。

## 交互与动画清单

- JS 效果：榜单选项卡切换、搜索历史 localStorage、表单校验、资讯防抖搜索、分页、滚动吸顶与返回顶部、Canvas 图形验证码、后台搜索防抖与弹窗
- 动画：Canvas 验证码/背景、卡片与按钮 transition、骨架屏 shimmer animation、弹窗淡入

## 说明

- `douban_read.html` 为最初的首页视觉参考稿，保留不动；实际站点入口为 `frontend/index.html`。
- 站点仅用于课程学习，与豆瓣官方无关。
