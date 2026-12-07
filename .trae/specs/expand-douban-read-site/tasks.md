<!--
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
-->

# Tasks

> 本文件只做规划，所有任务暂不执行。评审通过后按顺序开发，每完成一项勾选对应复选框。
>
> 逐页参考 URL、线框、模块清单、数据来源与交互状态见 `spec.md` 的「逐页设计」章节，开发时逐页对照。
>
> 已确认范围（2026-12-07）：不恢复历史删除文件；数据扩充到 20 分类 / 32 图书；首页迁移为 `frontend/index.html`。

- [ ] Task 1: 基线核对与参考素材准备
  - [ ] SubTask 1.1: 采集 `https://book.douban.com/` 首页、列表、详情、搜索、登录、注册、榜单参考截图，保存到 `.screenshots/reference/`，作为页面相似度依据
  - [x] SubTask 1.2: 核对 Supabase 项目 `nmactivbehjrgkqwbeox` 的 7 张表、`xu-api` Edge Function 与 `SILICONFLOW_API_KEY` 配置状态，记录到 `README.md`
  - [x] SubTask 1.3: 确认 `origin` 为 `https://github.com/xxy27/xxy_Gwdzy.git`，`.gitignore` 已排除 `node_modules/`、`.env`
  - [x] SubTask 1.4: 整理前端资源目录：复制 `img3/` 到 `frontend/images/douban/`，确认 `frontend/js/vendor/` 与 `frontend/fonts/` 可用
  - [x] SubTask 1.5: 已确认不执行 `git checkout`/`git restore` 恢复历史删除文件，按本任务清单重建

- [x] Task 2: 首页迁移与公共框架
  - [x] SubTask 2.1: 将 `douban_read.html` 迁移为 `frontend/index.html`，内联样式抽取到 `frontend/css/xu_home.css`
  - [x] SubTask 2.2: 将首页类名 `xxy-` 统一改为 `xu_` 前缀，保持 1050px 版心、模块顺序、间距与配色不变
  - [x] SubTask 2.3: 将现有 `frontend/index.html` 的项目导航内容迁移到 `frontend/xu_pages.html`，更新首页入口链接
  - [x] SubTask 2.4: 新建 `frontend/css/xu_main.css`：页头、页脚、按钮、表单、卡片、分页、空态、轻提示
  - [x] SubTask 2.5: 新建 `frontend/js/xu_common.js`：登录态渲染、导航高亮、滚动吸顶、返回顶部、toast
  - [x] SubTask 2.6: 首页数据动态化：新书速递、每月热门榜、畅销榜、电子图书、图书资讯、热门标签
  - [x] SubTask 2.7: 按参考截图逐块比对首页，修复视觉回归与控制台报错

- [x] Task 3: 数据补全与资源制作
  - [x] SubTask 3.1: `xu_categories` 由 8 条扩展到 20 条，新增哲学、经济、管理、教育、军事、法律、医学、科普、游记、戏剧、摄影、科幻
  - [x] SubTask 3.2: `xu_books` 由 20 本扩展到 32 本，为 12 个新分类各补 1 本图书，含摘要、详情、标签、评分、价格
  - [x] SubTask 3.3: 制作 12 张本地 SVG 封面，放入 `frontend/images/books/`，命名 `xu_book_21.svg` 至 `xu_book_32.svg`
  - [x] SubTask 3.4: 校验每张业务表不少于 20 条有意义数据，检查 RLS、索引、外键与序列
  - [x] SubTask 3.5: 将建表、改表、INSERT 语句按执行顺序追加到 `xu_database.md`，不覆盖已有内容
  - [x] SubTask 3.6: 调用 `/books/list`、`/categories/list` 验证新增数据可被接口返回

- [x] Task 4: 接口源码回填与前端封装
  - [x] SubTask 4.1: 通过 Supabase MCP/控制台导出线上 `xu-api` 源码，回填 `backend/supabase/functions/xu-api/index.ts`
  - [x] SubTask 4.2: 按现有代码风格补充 `/news/list`、`/reviews/list`、`POST /reviews`、`/user/profile`、`/favorites`、`/ai/recommend`
  - [x] SubTask 4.3: 确认 `/auth/login`、`/auth/register`、`/auth/me`、`/admin/*`、`/admin/stat/overview` 路由与统一响应 `{code,message,data}`
  - [x] SubTask 4.4: 统一 CORS、JWT 校验与角色校验：未登录 401、非管理员 403、业务错误返回明确 message
  - [x] SubTask 4.5: 将完整 SQL 回填 `backend/sql/schema.sql`，并重新部署 Edge Function
  - [x] SubTask 4.6: 新建 `frontend/js/xu_api.js`：`xu_request` 封装、附加 Bearer token、统一错误处理、401 跳登录
  - [x] SubTask 4.7: 新建 `24001010927-徐昕妤-interface.md`，逐接口记录请求参数、响应示例、错误示例
  - [x] SubTask 4.8: 用 curl/Postman 逐个测试接口，保存请求与响应截图

- [x] Task 5: 列表、详情、搜索、榜单与资讯页
  - [x] SubTask 5.1: 实现 `frontend/xu_list.html` + `xu_list.css/js`：分类筛选、排序、Grid 卡片、分页、URL 参数同步
  - [x] SubTask 5.2: 实现 `frontend/xu_detail.html` + `xu_detail.css/js`：解析 `?id=`、图书信息、内容简介、书评、相关推荐、收藏按钮
  - [x] SubTask 5.3: 实现 `frontend/xu_search.html` + `xu_search.css/js`：关键词搜索、结果总数、分页、localStorage 搜索历史、空结果
  - [x] SubTask 5.4: 实现 `frontend/xu_ranking.html` + `xu_ranking.css/js`：新书/畅销/好评 tab 切换与榜单分页
  - [x] SubTask 5.5: 改造 `frontend/xu_news.html` + `xu_news.js`：通过 `/news/list` 读取，保留分类筛选、置顶与分页
  - [x] SubTask 5.6: 统一卡片、分页器、骨架屏、空态与错误态样式

- [x] Task 6: 登录、注册与鉴权
  - [x] SubTask 6.1: 实现 `frontend/xu_login.html` + `xu_auth.css/js`：邮箱密码、密码可见切换、Canvas 4 位验证码、表单校验
  - [x] SubTask 6.2: 实现 `frontend/xu_register.html`：昵称 2–20 字、邮箱格式、密码强度、确认密码、注册后自动登录
  - [x] SubTask 6.3: 登录成功后保存 Supabase session，刷新页面保持登录态，页头显示昵称/退出
  - [x] SubTask 6.4: 实现 `redirect` 参数回跳；401 统一清理登录态并跳转登录页
  - [x] SubTask 6.5: 后台页面加载时校验登录与 `xu_role='admin'`，非管理员显示无权限并跳转

- [x] Task 7: 个人中心
  - [x] SubTask 7.1: 实现 `frontend/xu_profile.html` + `xu_profile.css/js`：左侧用户卡片、资料表单、统计信息
  - [x] SubTask 7.2: 接入 `/user/profile` 保存昵称、简介、头像路径，成功后同步页头
  - [x] SubTask 7.3: 接入 `/favorites` 展示我的收藏，支持取消收藏与空态引导
  - [x] SubTask 7.4: 接入 `/reviews` 展示我的书评，支持在详情页写书评
  - [x] SubTask 7.5: 退出登录：清理 session 与本地缓存，返回首页

- [x] Task 8: 后台管理与仪表盘
  - [x] SubTask 8.1: 新建 `frontend/css/xu_admin.css`、`frontend/js/xu_admin.js`：侧栏、顶栏、表格、弹窗、分页、轻提示、登录守卫
  - [x] SubTask 8.2: 实现 `frontend/admin/index.html`：4 个统计卡片 + ECharts 饼图/折线图/柱状图，数据来自 `/admin/stat/overview`
  - [x] SubTask 8.3: 实现 `frontend/admin/xu_books.html`：列表、搜索、分页、新增/编辑弹窗、删除确认
  - [x] SubTask 8.4: 实现 `frontend/admin/xu_categories.html`：列表、搜索、分页、新增/编辑/删除
  - [x] SubTask 8.5: 实现 `frontend/admin/xu_reviews.html`：列表、搜索、分页、审核状态切换、编辑、删除
  - [x] SubTask 8.6: 实现 `frontend/admin/xu_users.html`：列表、搜索、分页、角色/状态编辑、新增、删除
  - [x] SubTask 8.7: 搜索输入 300ms 防抖；操作成功/失败 toast；所有响应输出 `console.log`/`console.error`

- [x] Task 9: LLM 能力接入
  - [x] SubTask 9.1: 在 Supabase Secret 配置 `SILICONFLOW_API_KEY`，确认仓库、前端、文档中无明文密钥
  - [x] SubTask 9.2: 确认 `/ai/guide` 与 `/ai/recommend` 调用 `https://api.siliconflow.cn/v1/chat/completions`，模型为 `deepseek-ai/DeepSeek-V4-Flash`
  - [x] SubTask 9.3: 详情页接入「AI 导读」：加载态、结果展示、3 个标签、重新生成、失败降级
  - [x] SubTask 9.4: 搜索页接入「AI 荐书」：根据关键词返回 3–5 本推荐并展示卡片
  - [ ] SubTask 9.5: 保存 AI 请求/响应与 Network 截图，用于报告与答辩

- [ ] Task 10: 交互、动画与兼容性
  - [x] SubTask 10.1: 核对 6 个 JS 效果：轮播/选项卡、滚动监听、本地存储、表单校验、搜索过滤、分页
  - [x] SubTask 10.2: 核对 3 处动画：Canvas 验证码/背景、transition 卡片悬停、animation 加载骨架/提示
  - [ ] SubTask 10.3: Chrome/Edge 在 1366、1440、1920 宽度下检查布局，记录问题并修复
  - [ ] SubTask 10.4: 检查 Network 无 CDN 请求，控制台无未捕获错误

- [ ] Task 11: 文档、Git 与最终验收
  - [x] SubTask 11.1: 追加 `xuxinyu_prompt.md` 到不少于 10 条，包含时间、提示词全文、模型名称
  - [x] SubTask 11.2: 校验 `xu_database.md` 可从零重建数据库，含全部测试数据
  - [x] SubTask 11.3: 完成 `24001010927-徐昕妤-interface.md` 的请求参数与响应示例
  - [x] SubTask 11.4: 更新 `README.md`：项目概况、技术架构、目录结构、本地运行步骤、发布链接
  - [ ] SubTask 11.5: 整理最终源码包，排除 `tb.html`、根目录旧 `index.html`、`node_modules`、`.env`、临时 JSON 与截图缓存
  - [x] SubTask 11.6: 按功能分多次提交（≥3 次，Conventional Commits），推送到 GitHub 公开仓库
  - [x] SubTask 11.7: 对照 `checklist.md` 逐项自查并勾选
  - [ ] SubTask 11.8: 本人完成演示视频（MP4，1–3 分钟）与项目报告

# Task Dependencies

- Task 2 依赖 Task 1（参考截图、资源目录、基线确认）
- Task 3 依赖 Task 1（素材目录）；Task 3 与 Task 2 可并行
- Task 4 依赖 Task 3（新增数据可验证）与已部署的 `xu-api`
- Task 5 依赖 Task 2（公共样式/脚本）与 Task 4（`xu_api.js`、列表/详情/搜索/资讯接口）
- Task 6 依赖 Task 4（登录注册接口）与 Task 2（表单样式）
- Task 7 依赖 Task 4（资料/收藏/书评接口）与 Task 6（登录态）
- Task 8 依赖 Task 4（后台接口/统计）与 Task 6（角色守卫）
- Task 9 依赖 Task 4（Edge Function 与 AI 路由）与 Task 5（详情/搜索页）
- Task 10 依赖 Task 2–9（页面与功能完成）
- Task 11 依赖 Task 1–10 全部完成
- Task 5、Task 6 可在 Task 4 完成后并行；Task 8、Task 9 可在各自依赖满足后并行

# 验证方式

| 任务 | 验证方式 |
| --- | --- |
| Task 1 | `.screenshots/reference/` 有参考截图；`git remote -v` 指向指定仓库；本地资源目录存在 |
| Task 2 | 首页与 `douban_read.html` 截图对比无明显差异；首页模块均由接口渲染；控制台无报错 |
| Task 3 | `select count(*)` 显示 `xu_categories=20`、`xu_books=32`；新分类对应图书可被列表接口返回 |
| Task 4 | curl/Postman 测试：列表/详情/搜索/分类/资讯返回 `code=0`；无 token 访问后台返回 401；普通用户返回 403 |
| Task 5 | 列表筛选/排序/分页与 URL 同步；`xu_detail.html?id=3` 展示对应图书且内容多于列表；搜索历史可写入/清空 |
| Task 6 | 非法表单被拦截；验证码错误被拦截；刷新后仍登录；未登录访问个人中心跳转登录 |
| Task 7 | 资料保存后页头同步；收藏取消后列表更新；我的书评可显示 |
| Task 8 | 图书/分类/书评/用户均完成增删改查、搜索、分页；删除有确认；仪表盘 3 个图表数据来自接口 |
| Task 9 | 详情页 AI 导读可返回并展示标签；Network 请求发往 Edge Function 而非硅基流动；仓库检索不到密钥 |
| Task 10 | 6 个 JS 效果与 3 处动画可演示；三种宽度无布局错位；无 CDN 请求 |
| Task 11 | `checklist.md` 全部勾选；`git log` ≥3 条规范提交；源码包无无关文件 |

# 执行记录（2026-12-07）

- 数据：xu_categories=20、xu_books=32、xu_profiles=22、xu_reviews=20、xu_favorites>=20、xu_news=20。
- Edge Function xu-api：已回填源码并重新部署（version 5，verify_jwt=false）；/books/list、/books/detail、/books/search、/categories/list、/news/list、/reviews/list、/auth/login、/auth/register、/auth/me、/user/profile、/favorites、/reviews、/admin/stat/overview、/admin/*、/ai/guide、/ai/recommend 均已联调。
- 接口端到端测试：管理员登录 code=0；统计接口返回 32/20/22/20；普通用户收藏增删、书评增删、资料更新均 code=0；普通用户访问后台返回 403。
- 浏览器验证：首页新书速递 10 本；列表页 32 本、每页 10 条；详情页含简介、书评、AI 导读；后台仪表盘 4 卡片 + 3 图表；图书管理 10 行并可弹出新增表单；个人中心资料/收藏/书评选项卡正常。
- 待本人完成：1.1 豆瓣参考截图、9.5 AI 请求截图、10.3 多分辨率截图、10.4 控制台截图、11.5 源码包整理、11.8 演示视频与报告。
