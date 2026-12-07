# Tasks

> 说明：本次仅完成规划，不执行以下开发任务；评审通过后按顺序实施。每个任务完成后更新本文件复选框。

- [ ] Task 1: 工程基线与项目规范
  - [ ] SubTask 1.1: 配置 Git remote `origin https://github.com/xxy27/xxy_Gwdzy.git`，确认 `.gitignore` 排除 `node_modules/`、`.env`
  - [ ] SubTask 1.2: 更新 `README.md`（项目概况、技术架构、目录说明、本地运行步骤、发布链接占位）
  - [ ] SubTask 1.3: 完善 `AGENTS.md`（命名约定、目录约定、代码风格、记录文件规则）
  - [ ] SubTask 1.4: 创建接口文档 `24001010927-徐昕妤-interface.md` 骨架（统一响应、鉴权说明）
  - [ ] SubTask 1.5: 规划本地资源目录（`images/books/`、`fonts/`、`js/vendor/`），下载 ECharts 与 iconfont 到本地

- [ ] Task 2: Supabase 数据层
  - [ ] SubTask 2.1: 创建 `xu_categories`、`xu_books`、`xu_profiles`、`xu_reviews`、`xu_favorites` 五张表，设置主键、外键、索引、注释
  - [ ] SubTask 2.2: 配置 RLS：前台只读表允许匿名/登录读，写操作仅 service role；用户资料按 `auth.uid()` 限制
  - [ ] SubTask 2.3: 每表插入 20 条有意义的模拟数据（图书含本地封面路径、评分、标签）
  - [ ] SubTask 2.4: 将全部 SQL 按执行顺序追加到 `xu_database.md`，并验证可按文档重建

- [ ] Task 3: 统一接口层（Supabase Edge Function `xu-api`）
  - [ ] SubTask 3.1: 创建 `backend/supabase/functions/xu-api/index.ts`，实现路由与统一响应 `{code,message,data}`
  - [ ] SubTask 3.2: 实现公开接口：图书列表、详情、搜索、分类列表、书评列表
  - [ ] SubTask 3.3: 实现注册/登录接口（Supabase Auth + `xu_profiles`），返回 token 与用户资料
  - [ ] SubTask 3.4: 实现后台接口：图书/分类/书评/用户的列表（搜索+分页）、新增、编辑、删除
  - [ ] SubTask 3.5: 实现 `/admin/stat/overview` 统计接口（分类图书数、近 7 天新增用户/书评）
  - [ ] SubTask 3.6: 实现 JWT 与角色校验，未登录/非管理员返回 401/403
  - [ ] SubTask 3.7: 编写 `frontend/js/xu_api.js` 统一 fetch 封装（附加 token、错误处理、401 跳转）
  - [ ] SubTask 3.8: 用 Apifox/Postman 逐个测试接口，补全接口文档的请求参数与响应示例

- [ ] Task 4: 前台公共样式与首页
  - [ ] SubTask 4.1: 编写 `frontend/css/xu_main.css`（版心、配色、页头、页脚、按钮、卡片、表单统一风格）
  - [ ] SubTask 4.2: 编写公共脚本（导航登录态渲染、滚动监听吸顶、返回顶部、消息提示）
  - [ ] SubTask 4.3: 重构 `frontend/index.html` 为站点首页：页头导航、轮播、分类入口、热门/新书推荐、页脚
  - [ ] SubTask 4.4: 实现首页轮播与 Canvas 粒子背景，接入本地 iconfont 图标（≥3 处）
  - [ ] SubTask 4.5: 首页数据改为调用列表接口渲染，替代写死内容

- [ ] Task 5: 列表页、详情页与搜索页
  - [ ] SubTask 5.1: 实现 `frontend/list.html`：分类 tab 筛选、排序、Grid 卡片、分页
  - [ ] SubTask 5.2: 实现 `frontend/detail.html`：URL `?id=` 解析、详情接口加载、书评列表、相关推荐
  - [ ] SubTask 5.3: 详情页增加收藏按钮（登录校验 + 本地存储/`xu_favorites` 双写）与评分展示
  - [ ] SubTask 5.4: 实现 `frontend/search.html`：关键词搜索、结果过滤、分页、搜索历史（localStorage）
  - [ ] SubTask 5.5: 全站卡片悬停 transition、内容入场 animation、加载骨架动画

- [ ] Task 6: 登录、注册与个人中心
  - [ ] SubTask 6.1: 实现 `frontend/login.html`：表单校验、密码可见切换、登录调用、token 保存、按角色跳转
  - [ ] SubTask 6.2: 实现 `frontend/register.html`：用户名/邮箱/密码正则校验、密码强度提示、注册后自动登录
  - [ ] SubTask 6.3: 实现 `frontend/profile.html`：用户资料、我的收藏、我的书评、退出登录
  - [ ] SubTask 6.4: 全站登录态保持（刷新不掉线）与 401 统一跳转

- [ ] Task 7: 后台管理与仪表盘
  - [ ] SubTask 7.1: 编写 `frontend/css/xu_admin.css` 与后台公共脚本，实现侧栏导航与登录/角色守卫
  - [ ] SubTask 7.2: 实现 `frontend/admin/index.html`：统计卡片 + ECharts 图表，数据来自 `/admin/stat/overview`
  - [ ] SubTask 7.3: 实现 `frontend/admin/books.html`：列表、搜索、分页、新增/编辑弹窗、删除确认
  - [ ] SubTask 7.4: 实现 `frontend/admin/categories.html`：同上 CRUD
  - [ ] SubTask 7.5: 实现 `frontend/admin/reviews.html`：同上 CRUD + 状态管理
  - [ ] SubTask 7.6: 实现 `frontend/admin/users.html`：列表、搜索、分页、角色/状态编辑、删除
  - [ ] SubTask 7.7: 后台表单校验与操作成功/失败提示，所有请求结果输出到控制台

- [ ] Task 8: LLM 能力接入
  - [ ] SubTask 8.1: 在 Supabase 配置 Secret `SILICONFLOW_API_KEY`（不写入仓库）
  - [ ] SubTask 8.2: 在 `xu-api` 中实现 `/ai/guide` 与 `/ai/recommend`，调用 `https://api.siliconflow.cn/v1/chat/completions`，模型 `deepseek-ai/DeepSeek-V4-Flash`
  - [ ] SubTask 8.3: 详情页接入「AI 导读」，列表/搜索页接入「AI 荐书」，含加载态与失败降级文案
  - [ ] SubTask 8.4: 保存请求/响应与 Network 截图，用于报告

- [ ] Task 9: 测试、发布与过程文档
  - [ ] SubTask 9.1: 对照评分标准自查：URL 传参、未登录拦截、图表真实数据、无 CDN、无多余文件
  - [ ] SubTask 9.2: Chrome/Edge 与不同视口宽度兼容性测试，记录问题并修复
  - [ ] SubTask 9.3: 确认 `xuxinyu_prompt.md` ≥10 条、`xu_database.md` 与接口文档完整
  - [ ] SubTask 9.4: 分功能提交（≥3 次，Conventional Commits）并推送到 GitHub 公开仓库
  - [ ] SubTask 9.5: 更新 `README.md` 发布链接，整理源码包（不含 `node_modules`、`.env`）
  - [ ] SubTask 9.6: 演示视频（MP4，1–3 分钟）与项目报告素材准备（本人完成）

# Task Dependencies

- Task 2 依赖 Task 1（目录与本地资源就绪）
- Task 3 依赖 Task 2（表结构、测试数据完成）
- Task 4 依赖 Task 1、Task 3（公共样式与接口封装可用）
- Task 5 依赖 Task 4（公共样式/脚本）与 Task 3（列表/详情/搜索接口）
- Task 6 依赖 Task 3（登录注册接口）与 Task 4（表单样式）
- Task 7 依赖 Task 3（后台接口与统计）与 Task 6（登录态与角色）
- Task 8 依赖 Task 3（Edge Function 基础设施）与 Task 5（详情/列表页面）
- Task 9 依赖 Task 1–8 全部完成
- Task 4 与 Task 6 可在 Task 3 完成后并行；Task 7 与 Task 8 可在各自依赖满足后并行

# 验证方式

| 任务 | 验证方式 |
| --- | --- |
| Task 1 | `git remote -v` 显示指定仓库；README/AGENTS 章节齐全；本地 `js/vendor/echarts.min.js` 与 `fonts/iconfont.css` 可直接引用 |
| Task 2 | 在 Supabase 执行 `backend/sql/schema.sql` 无报错；`select count(*)` 每表为 20；`xu_database.md` 可从头重放 |
| Task 3 | 用 Apifox/Postman 逐接口测试：列表/详情/搜索返回 `code=0`；无 token 访问后台返回 401；普通用户返回 403；统计数值与 SQL 查询一致 |
| Task 4 | 首页 8 个模块齐全；轮播自动与手动均可用；Canvas 动画流畅；控制台无报错；无外部资源请求 |
| Task 5 | 列表筛选/排序/分页与 URL 同步；`detail.html?id=3` 展示对应图书且内容多于列表；搜索与历史记录可用；收藏需登录 |
| Task 6 | 非法表单被拦截；注册重复邮箱提示 409；登录后刷新保持登录；401 自动跳登录并带 redirect；普通用户无法进入后台 |
| Task 7 | 4 个实体均完成增删改查、搜索、分页；删除有确认；仪表盘 3 个图表数据来自接口且与数据库一致 |
| Task 8 | 详情页 AI 导读可返回并展示标签；Network 中请求发往 Edge Function 而非硅基流动；模拟 429 时展示降级文案；仓库中检索不到密钥 |
| Task 9 | 按 `checklist.md` 逐项自查；Chrome/Edge 三种宽度无布局错位；`git log` ≥3 条规范提交；源码包无 `node_modules`/`.env` |

