<!--
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
-->

# 豆瓣读书 · 阅读社区（PC 端复刻）

《高级网页设计 I》三级项目。项目以豆瓣读书 PC 站为参考，使用原生 HTML / CSS / JavaScript 实现前台 8 个页面与后台 5 个管理页面，后端采用 Supabase（路径 B）。

## 项目信息

| 项目 | 内容 |
| --- | --- |
| 姓名 | 徐昕妤 |
| 学号 | 24001010927 |
| 选题 | 豆瓣读书 · 阅读社区（复刻） |
| 端 | PC 端（固定版心 1050px，不做响应式） |
| 项目类别 | 模仿 |
| 仓库 | https://github.com/xxy27/xxy_Gwdzy.git |
| 技术栈 | 原生 HTML5 / CSS3 / ES6+、Supabase（Postgres + Auth + Edge Functions）、ECharts、本地 SVG 图标与封面 |
| LLM | 硅基流动 `deepseek-ai/DeepSeek-V4-Flash`（仅服务端调用） |

## 功能概览

### 前台（8 页）

| 页面 | 路径 | 主要功能 |
| --- | --- | --- |
| 首页 | `frontend/index.html` | 按参考页 `douban_read.html` 1:1 复刻：顶部导航、搜索框、新书速递 10 本、每月热门图书榜、图书资讯、电子图书、热门标签与畅销图书榜 |
| 图书列表 | `frontend/list.html` | 分类 tab、排序、4 列卡片、分页、URL 参数同步 |
| 图书详情 | `frontend/detail.html?id=` | URL 传参取数、评分、标签、AI 导读、收藏、书评、相关推荐 |
| 搜索结果 | `frontend/search.html?kw=` | 搜索、结果分页、搜索历史、AI 荐书 |
| 登录 | `frontend/login.html` | 表单校验、密码显示切换、登录态保持、按角色跳转 |
| 注册 | `frontend/register.html` | 昵称/邮箱/密码校验、密码强度条、注册后自动登录 |
| 个人中心 | `frontend/profile.html` | 资料、我的收藏、我的书评、退出登录 |
| 关于/帮助 | `frontend/about.html` | 项目简介、技术栈、功能清单、FAQ 手风琴 |

### 后台（5 页）

| 页面 | 路径 | 主要功能 |
| --- | --- | --- |
| 仪表盘 | `frontend/admin/index.html` | 统计卡片 + ECharts 折线图/饼图/柱状图 + Top5 浏览榜 |
| 图书管理 | `frontend/admin/books.html` | 列表、搜索、分页、新增、编辑、删除 |
| 分类管理 | `frontend/admin/categories.html` | 列表、搜索、分页、新增、编辑、删除 |
| 书评管理 | `frontend/admin/reviews.html` | 列表、搜索、状态筛选、新增、编辑、删除 |
| 用户管理 | `frontend/admin/users.html` | 列表、搜索、分页、编辑角色/状态、删除 |

### 交互与动画

- JS 效果：轮播、分类 tab、搜索过滤、滚动监听、本地存储、表单校验、分页、FAQ 手风琴。
- 动画：Canvas 粒子、卡片/按钮 transition、轮播指示点与加载骨架 animation、内容入场动画。

## 目录结构

```
.
├── frontend/
│   ├── index.html / list.html / detail.html / search.html
│   ├── login.html / register.html / profile.html / about.html
│   ├── admin/                 # 后台 5 页
│   ├── css/                   # xu_main.css 及页面样式
│   ├── js/                    # 接口、鉴权、公共脚本与页面脚本
│   │   └── vendor/            # supabase.js、echarts.min.js（本地）
│   ├── fonts/                 # 本地图标样式
│   ├── img3/                  # 首页复刻所用的本地图片
│   └── images/                # 本地图书封面、轮播、图标、头像
├── backend/
│   ├── supabase/functions/xu-api/index.ts   # 统一接口层
│   └── sql/schema.sql                       # 建表、RLS、测试数据
├── .trae/specs/plan-douban-reading-site/    # 项目规划文档
├── 24001010927-徐昕妤-interface.md          # 接口文档
├── xu_database.md                           # 数据库文档
├── xuxinyu_prompt.md                        # 提示词记录
├── AGENTS.md                                # 开发规则
└── readme.md
```

## 本地运行

```bash
python -m http.server 8848
```

浏览器访问：

- 前台首页：`http://localhost:8848/frontend/index.html`
- 后台入口：`http://localhost:8848/frontend/admin/index.html`（需管理员登录）

## Supabase 配置

| 项目 | 值 |
| --- | --- |
| 项目 URL | `https://nmactivbehjrgkqwbeox.supabase.co` |
| Edge Function | `xu-api`（`verify_jwt: false`，函数内部自行校验 JWT 与角色） |
| 接口地址 | `https://nmactivbehjrgkqwbeox.supabase.co/functions/v1/xu-api` |
| 数据表 | `xu_categories`、`xu_books`、`xu_profiles`、`xu_reviews`、`xu_favorites`、`xu_config` |
| 测试数据 | 分类 8 条，图书/用户/书评/收藏各 20 条 |

重新建库：按 `xu_database.md` 或 `backend/sql/schema.sql` 顺序执行 SQL。

### LLM 密钥

- 推荐在 Supabase Dashboard → Edge Functions → Secrets 配置 `SILICONFLOW_API_KEY`。
- 演示环境写入仅 service role 可读的 `xu_config` 表；前端、SQL 文档与 Git 仓库均不包含明文密钥。
- 未配置或调用失败时，AI 导读/荐书自动返回预设内容（`source=fallback`），页面不中断。

### 管理员账号

管理员账号已在 Supabase Auth 中创建（`admin24001010927@xu.com`），密码在答辩演示说明中单独提供，不写入公开仓库。普通用户可通过注册页自行注册。

## 接口与数据库文档

- 接口文档：[24001010927-徐昕妤-interface.md](./24001010927-徐昕妤-interface.md)
- 数据库文档：[xu_database.md](./xu_database.md)
- 提示词记录：[xuxinyu_prompt.md](./xuxinyu_prompt.md)

## 开发与规范

- CSS 类名、JS 变量/函数、数据库表名及字段统一 `xu_` 前缀。
- 每个 HTML/CSS/JS/SQL 文件头部包含姓名、学号、时间、大模型。
- 图片、图标、字体、Supabase SDK、ECharts 全部本地化，不使用 CDN。
- 接口返回与错误统一输出到浏览器控制台。
- 后台写操作经 Edge Function service role 执行，前台只读，RLS 已启用。
- 密码由 Supabase Auth 加密存储，业务表不保存密码。

## 评分项自查

| 评分项 | 完成情况 |
| --- | --- |
| 8 个前台页面 + 目录分离 | 已完成 |
| 高保真复刻与统一样式 | 已完成，PC 1050px 版心 |
| 本地资源与图标 | 已完成，无 CDN |
| 列表/详情 URL 传参 | 已完成 |
| 6+ JS 效果、3+ 动画 | 已完成 |
| 5+ 统一接口 | 已完成，Edge Function 统一响应 |
| 登录注册与鉴权 | 已完成，Supabase Auth + 401/403 拦截 |
| 后台 4 实体 CRUD | 已完成，含搜索与分页 |
| 图表真实数据 | 已完成，ECharts + 统计接口 |
| LLM 调用 | 已完成，AI 导读/荐书 + 降级 |
| 提示词/接口/数据库文档 | 已完成 |
| Git 发布 | 仓库地址见上 |
