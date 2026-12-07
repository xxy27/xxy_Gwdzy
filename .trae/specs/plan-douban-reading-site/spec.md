# 豆瓣读书 · 阅读社区（PC 端复刻）三级项目规划 Spec

## Why

完成《高级网页设计 I》三级项目：以现有 `frontend/` 骨架与「豆瓣读书 · 阅读社区（复刻）」定位为基础，规划一个可直接对照评分标准落地的完整 PC 端网站。本规格只产出规划文档，不实现代码；评审通过后再按 `tasks.md` 开发。

## 项目定位

| 项目 | 内容 |
| --- | --- |
| 选题 | 豆瓣读书 · 阅读社区（复刻，参考豆瓣读书 PC 站） |
| 端 | PC 端（固定版心约 1050px，不要求响应式） |
| 后端路径 | 路径 B：Supabase（BAAS，真实数据库 + Auth + Edge Functions） |
| 技术栈 | 原生 HTML5 / CSS3 / ES6+、Supabase JS SDK（本地化）、ECharts（本地化）、iconfont（本地） |
| 仓库 | `https://github.com/xxy27/xxy_Gwdzy.git`（当前本地仓库未配置 remote） |
| LLM | 硅基流动 `deepseek-ai/DeepSeek-V4-Flash`，仅由 Supabase Edge Function 代理调用，密钥不入前端、不入库 |
| 命名 | CSS 类名、JS 变量/函数、数据库表名及字段统一以 `xu_` 开头 |
| 文件头 | 姓名：徐昕妤 / 学号：24001010927 / 时间 / 大模型 |

## 视觉与体验规范

| 项目 | 规范 |
| --- | --- |
| 品牌配色 | 主色 `#2e7d5b`（豆瓣绿）、深色 `#1f5a41`、强调色 `#e07b39`、页面底色 `#f7f7f5`、卡片白 `#ffffff`、正文 `#333333`、次要文字 `#666666`、弱化文字 `#999999`、分割线 `#ececec` |
| 字体 | `"PingFang SC","Microsoft YaHei","Helvetica Neue",Arial,sans-serif`；正文 14px / 行高 1.7；卡片标题 16px / 600；页面标题 24–28px；榜单数字使用 18px 加粗 |
| 版心 | 主内容 1050px 居中；列表/详情采用「主栏 690px + 间距 30px + 侧栏 330px」；后台内容区自适应侧栏以外的宽度 |
| 间距 | 8 / 12 / 16 / 24 / 32px 五档；模块之间 32px，卡片内边距 16–20px |
| 圆角与阴影 | 卡片圆角 6px、按钮与输入框 4px；默认阴影 `0 1px 3px rgba(0,0,0,.06)`，悬停 `0 6px 18px rgba(0,0,0,.10)` |
| 按钮 | 主按钮绿底白字，悬停加深；次按钮白底绿边；危险操作红底白字；统一 `cursor:pointer` 与禁用态 |
| 状态反馈 | 输入框聚焦绿色描边；加载显示骨架屏或按钮 loading；成功/失败使用顶部轻提示，不弹系统 `alert` |
| 图片规格 | 图书封面 3:4（150×200），首页轮播 1050×320，头像 64×64，空状态插图 240×160；全部本地路径 |
| 图标 | iconfont 字号 16/20px，颜色继承文字色；至少用于导航、评分星、收藏、搜索、后台侧栏 |
| 端适配 | 仅 PC 端，`body{min-width:1100px}`，不写媒体查询；滚动条与 hover 反馈按桌面端设计 |

**统一页头**：左侧 Logo + 站名「豆瓣读书」；中部导航「首页 / 图书 / 搜索 / 关于」；右侧搜索入口、登录/注册或用户昵称下拉（个人中心、后台管理、退出）。当前页导航高亮。

**统一页脚**：关于本站、帮助中心、开发者信息（徐昕妤 · 24001010927）、技术栈说明、版权年份；链接均指向站内页面。

### 组件尺寸规范

| 组件 | 规格 |
| --- | --- |
| 页头 | 高 64px，白底，底部 1px 分割线；Logo 28px；导航字号 15px，当前项绿色下划线 2px |
| 图书卡片 | 宽 156px，封面 150×200，内边距 12px；书名两行截断；评分星 12px |
| 主按钮 | 高 40px，左右内边距 20px，圆角 4px；小按钮高 32px |
| 输入框 | 高 40px，内边距 0 12px，边框 `#ddd`，聚焦 `#2e7d5b` |
| 分页器 | 按钮 32×32px，间距 6px，当前页绿底白字 |
| 弹窗 | 宽 560px，圆角 8px，遮罩 `rgba(0,0,0,.45)`，右上角关闭 |
| 后台侧栏 | 宽 220px，深绿底，菜单项高 44px |
| 后台表格 | 表头高 44px，行高 48px，斑马纹与悬停高亮 |
| 轻提示 | 顶部居中，距顶 24px，显示 2.5s 后自动消失 |

## What Changes

- 将现有演示页（`xu_news.html`、`douban_read.html`、`tb.html`）调整为非最终导航内容，重构为完整豆瓣读书社区；原有文件与数据保留，不删除。
- 新增 8 个前台页面：首页、图书列表、图书详情、搜索结果、登录、注册、个人中心、关于/帮助。
- 新增 5 个后台页面：仪表盘、图书管理、分类管理、书评管理、用户管理。
- 建立 5 张业务表（图书、分类、用户资料、书评、收藏），每表 20 条有意义的模拟数据。
- 新增 Supabase Edge Function `xu-api` 作为统一 RESTful 接口层：统一响应 `{code,message,data}`、JWT 鉴权、401 统一拦截、统计聚合、LLM 代理。
- 接入登录注册（Supabase Auth 密码加密存储 + 登录态保持 + 后台角色校验）。
- 接入 LLM：详情页「AI 导读」、列表/搜索页「AI 荐书」，密钥仅存 Edge Function Secret。
- 补全项目规范文件：`README.md`、`AGENTS.md`（已有，按需补充）、`24001010927-徐昕妤-interface.md`、`xu_database.md`、`xuxinyu_prompt.md`（≥10 条）。
- 使用 Git 推送到指定 GitHub 仓库，提交次数 ≥3，采用 Conventional Commits。
- **BREAKING**：`frontend/index.html` 由「页面导航页」改为正式站点首页；现有演示入口不再作为主站导航。

## 信息架构

### 前台页面清单（8 页）

| 序号 | 文件 | 页面 | 层级 | 主要功能 |
| --- | --- | --- | --- | --- |
| 1 | `frontend/index.html` | 首页 | 一级 | 页头导航、轮播、分类入口、热门/新书推荐、页脚、Canvas 背景 |
| 2 | `frontend/list.html` | 图书列表 | 二级 | 分类 tab 筛选、排序、Grid 卡片列表、分页 |
| 3 | `frontend/detail.html` | 图书详情 | 三级 | URL `?id=` 取数、封面/评分/简介/目录、书评列表、相关推荐、AI 导读、收藏 |
| 4 | `frontend/search.html` | 搜索结果 | 二级 | 关键词搜索、结果过滤、分页、搜索历史、AI 荐书 |
| 5 | `frontend/login.html` | 登录 | — | 表单校验、密码可见切换、登录态保持、按角色跳转 |
| 6 | `frontend/register.html` | 注册 | — | 用户名/邮箱/密码校验、用户名唯一性、注册后自动登录 |
| 7 | `frontend/profile.html` | 个人中心 | — | 用户资料、我的收藏、我的书评、退出登录 |
| 8 | `frontend/about.html` | 关于/帮助 | — | 项目说明、FAQ 手风琴、评分与联系我们 |

### 后台页面清单（不计入 8 页）

| 文件 | 页面 | 功能 |
| --- | --- | --- |
| `frontend/admin/index.html` | 仪表盘 | 统计卡片 + ECharts 图表（分类图书数、近 7 天新增书评/用户） |
| `frontend/admin/books.html` | 图书管理 | 列表、搜索、分页、新增、编辑、删除 |
| `frontend/admin/categories.html` | 分类管理 | 列表、搜索、分页、新增、编辑、删除 |
| `frontend/admin/reviews.html` | 书评管理 | 列表、搜索、分页、新增、编辑、删除、审核状态 |
| `frontend/admin/users.html` | 用户管理 | 列表、搜索、分页、编辑角色/状态、删除 |

### 页面跳转关系

```
首页 index
 ├─ 轮播/推荐 ─────────────→ 详情 detail?id=
 ├─ 分类入口 ──────────────→ 列表 list?category=
 ├─ 搜索框 ────────────────→ 搜索 search?kw=
 └─ 登录状态区 ──┬──────────→ 个人中心 profile
                 ├──────────→ 登录 login → 注册 register
                 └─ 管理员可见 ─→ 后台 admin/index

列表/搜索 ──点击卡片──→ 详情 detail?id=
详情 ──相关推荐──→ 详情 detail?id=
后台页面 ──未登录──→ 登录 login（带 redirect 参数）
```

### 页面线框示意

**首页**

```
┌──────────────────────────────────────────────────────────┐
│ Logo 豆瓣读书   首页  图书  搜索  关于      [搜索] 登录/昵称│ 64px
├──────────────────────────────────────────────────────────┤
│                 Banner 轮播 1050×320（3 张）               │
├──────────────────────────────────────────────────────────┤
│ [文学] [小说] [历史] [社科] [科技] [艺术] [心理] [传记]    │
├───────────────────────────────────┬──────────────────────┤
│ 热门图书（4 列 × 2 行卡片）        │ 阅读榜单 Top5        │
│ ┌────┐ ┌────┐ ┌────┐ ┌────┐      │ 1. 活着        9.4   │
│ │封面│ │封面│ │封面│ │封面│      │ 2. 百年孤独    9.3   │
│ └────┘ └────┘ └────┘ └────┘      │ 3. ……                │
├───────────────────────────────────┤ 热门标签             │
│ 新书速递（左图右文 5 条）          │                      │
└───────────────────────────────────┴──────────────────────┘
│ 页脚：关于 | 帮助 | 徐昕妤 · 24001010927 | © 2026         │
└──────────────────────────────────────────────────────────┘
```

**图书详情**

```
┌ 页头 ────────────────────────────────────────────────────┐
│ 首页 / 图书 / 活着                                        │
├──────────────────────────────────────────────────────────┤
│ ┌──────┐  活着 · 余华作品                                 │
│ │ 封面 │  作者：余华 | 出版社：作家出版社 | 2012-08-01     │
│ │150×200│  ★★★★★ 9.4（1280 人评价）   定价 39.50          │
│ └──────┘  [当代文学] [人生] [经典]    [收藏] [写书评]     │
├──────────────────────────────────────────────────────────┤
│ AI 导读  [生成导读]                                       │
│ 这是一部……（80–120 字）        标签：#人生 #苦难 #经典    │
├───────────────────────────────────┬──────────────────────┤
│ 内容简介                           │ 相关推荐             │
│ 作者简介 / 目录                    │ ┌────┐ ┌────┐        │
│ 书评列表（20 条）                  │ └────┘ └────┘        │
└───────────────────────────────────┴──────────────────────┘
```

**后台仪表盘**

```
┌──────────┬───────────────────────────────────────────────┐
│ 豆瓣读书  │ 仪表盘  图书 20  分类 8  用户 20  书评 20      │
│ 仪表盘 ●  ├───────────────────────────────────────────────┤
│ 图书管理  │ ┌─────────────┐ ┌─────────────┐               │
│ 分类管理  │ │ 折线图 近7天 │ │ 饼图 分类占比 │               │
│ 书评管理  │ └─────────────┘ └─────────────┘               │
│ 用户管理  │ ┌─────────────┐ ┌─────────────┐               │
│ 返回前台  │ │ 柱状图 评分  │ │ Top5 浏览榜  │               │
│ 退出      │ └─────────────┘ └─────────────┘               │
└──────────┴───────────────────────────────────────────────┘
```

### 前台页面详细设计

| 页面 | 布局与模块 | 数据来源 | 交互与验收要点 |
| --- | --- | --- | --- |
| 首页 `index.html` | ① 页头导航；② 1050×320 轮播（3 张，自动 4s 切换、指示点、左右箭头）；③ 6 个分类快捷入口；④ 「热门图书」4 列 × 2 行卡片；⑤ 「新书速递」左图右文列表 5 条；⑥ 侧栏「阅读榜单 Top5」；⑦ 页脚；⑧ 固定 Canvas 粒子背景 | `/categories/list`、`/books/list?sort=views`、`/books/list?sort=new` | 轮播自动+手动、导航吸顶、卡片入场动画、登录态显示昵称；首屏无空白、无控制台报错 |
| 列表 `list.html` | ① 页头；② 面包屑「首页 / 图书」；③ 分类 tab 栏 + 排序（综合/评分/最新/价格）；④ 4 列卡片（封面、书名、作者、评分星、评价数、价格）；⑤ 分页器；⑥ 右侧分类说明与热门标签；⑦ 页脚 | `/books/list?category=&sort=&page=&size=12` | URL 保留 `category/page`，刷新不丢筛选；tab 切换只请求数据不整页刷新；卡片悬停浮起 |
| 详情 `detail.html` | ① 页头；② 面包屑「首页 / 列表 / 书名」；③ 顶部信息区：封面、书名、副标题、作者/出版社/出版日期/ISBN、评分星级与人数、价格、标签、收藏按钮、写书评按钮；④ 「AI 导读」卡片；⑤ 内容简介；⑥ 作者简介与目录；⑦ 书评列表（头像、昵称、评分、时间、内容、点赞）；⑧ 相关推荐 4 本；⑨ 页脚 | `/books/detail?id=`、`/books/list?category=`（相关推荐）、`/ai/guide` | 从 `location.search` 解析 id；id 缺失或不存在显示空状态；收藏需登录；AI 导读可加载/降级；详情内容明显多于列表 |
| 搜索 `search.html` | ① 页头；② 大号搜索框 + 搜索按钮；③ 结果统计「共 N 本」；④ 结果卡片网格；⑤ 分页；⑥ 侧栏搜索历史（可清空）与热门关键词；⑦ 空结果插图与建议；⑧ 页脚 | `/books/search?kw=&page=`、`/ai/recommend` | 回车与按钮均可搜索；关键词写入 localStorage；空关键词提示；搜索历史最多 10 条 |
| 登录 `login.html` | 居中双栏卡片：左侧品牌插画与标语，右侧表单（邮箱、密码、显示密码、记住我、登录按钮、去注册、返回首页） | `/auth/login` | 邮箱格式、密码长度校验；错误提示在表单内；成功后按角色跳 `profile.html` 或 `admin/index.html`；token 持久化 |
| 注册 `register.html` | 居中卡片表单：昵称、邮箱、密码、确认密码、密码强度条、同意条款、注册按钮、去登录 | `/auth/register` | 昵称 2–20 字、邮箱格式、密码 ≥8 位含字母数字、两次一致；邮箱/昵称重复提示；注册成功自动登录 |
| 个人中心 `profile.html` | 左侧用户卡片（头像、昵称、简介、编辑资料、退出）+ 菜单（我的资料/我的收藏/我的书评）；右侧内容区：资料表单、收藏卡片网格、书评列表；顶部统计（收藏数、书评数） | `/auth/me`、`/user/favorites`、`/user/reviews` | 未登录跳登录页；资料保存后页头昵称同步；收藏可取消；空列表有引导 |
| 关于 `about.html` | ① 页头；② 项目简介 Banner；③ 技术栈卡片；④ 功能清单；⑤ FAQ 手风琴 5 条；⑥ 开发者信息；⑦ 页脚 | 静态内容 | 手风琴同时只展开一项；锚点导航；无外部链接资源 |

### 后台页面详细设计

后台统一布局：左侧固定侧栏 220px（Logo、仪表盘、图书管理、分类管理、书评管理、用户管理、返回前台、退出），顶部栏显示当前管理员与面包屑，内容区为白色卡片。

| 页面 | 关键模块 | 表格/表单字段 | 交互要点 |
| --- | --- | --- | --- |
| 仪表盘 `admin/index.html` | 4 个统计卡片（图书总数、分类数、用户数、书评数）；折线图「近 7 天新增书评/用户」；饼图「各分类图书占比」；柱状图「评分区间分布」；Top5 浏览榜表格 | 数据均来自 `/admin/stat/overview` | 图表使用本地 ECharts 初始化与 `resize`；无数据时显示空态；刷新按钮重新拉取 |
| 图书管理 `admin/books.html` | 工具栏（关键词、分类筛选、新增）、数据表格、分页、编辑/删除 | 表格：封面、书名、作者、分类、评分、价格、浏览量、状态、操作；表单：书名、副标题、作者、出版社、出版日期、ISBN、分类、封面路径、评分、价格、简介、详情、标签、状态 | 搜索 300ms 防抖；新增/编辑共用弹窗；删除二次确认；操作后刷新当前页 |
| 分类管理 `admin/categories.html` | 工具栏、表格、分页、新增/编辑/删除 | 名称、slug、描述、排序、图书数量、创建时间 | slug 唯一校验；排序值控制前台顺序；删除前提示关联图书数 |
| 书评管理 `admin/reviews.html` | 工具栏（关键词、状态筛选）、表格、分页、审核/编辑/删除 | 图书名、用户昵称、评分、内容摘要、点赞数、状态、时间 | 状态可切换 published/hidden/pending；内容过长省略并可查看详情 |
| 用户管理 `admin/users.html` | 工具栏（昵称/邮箱）、表格、分页、编辑/禁用/删除 | 头像、昵称、邮箱、角色、状态、注册时间 | 角色 user/admin 切换；禁用后该用户登录提示；不能删除当前登录管理员 |

### 页面文案与状态

| 场景 | 文案 |
| --- | --- |
| 首页轮播 1 | 在书页之间，遇见更大的世界 |
| 首页轮播 2 | 本周新书：20 本值得一读的好书 |
| 首页轮播 3 | AI 导读，帮你快速判断一本书 |
| 列表无数据 | 暂无符合条件的图书，试试其他分类 |
| 搜索无结果 | 没有找到与「{关键词}」相关的图书，换个关键词试试 |
| 收藏为空 | 还没有收藏，去图书列表逛逛吧 |
| 书评为空 | 还没有书评，来写第一条吧 |
| 图书不存在 | 这本书可能已下架或被删除 |
| 网络异常 | 网络开小差了，请稍后重试 |
| 登录过期 | 登录已过期，请重新登录 |
| 无权限 | 暂无权限访问该页面 |
| 邮箱重复 | 该邮箱已被注册，请直接登录 |
| AI 降级 | AI 服务繁忙，已为你展示示例导读 |
| 按钮 | 收藏 / 已收藏、生成导读 / 重新生成、登录、注册、新增图书、保存、取消、删除 |
| 成功提示 | 登录成功、注册成功、收藏成功、保存成功、删除成功 |

## 数据设计（Supabase，路径 B）

### 实体与字段

| 表 | 说明 | 关键字段 |
| --- | --- | --- |
| `xu_categories` | 图书分类 | `id`、`xu_name`、`xu_slug`、`xu_desc`、`xu_sort`、`xu_created_at` |
| `xu_books` | 图书主数据 | `id`、`xu_title`、`xu_subtitle`、`xu_author`、`xu_publisher`、`xu_publish_date`、`xu_isbn`、`xu_cover`、`xu_category_id`(FK)、`xu_rating`、`xu_rating_count`、`xu_price`、`xu_summary`、`xu_detail`、`xu_tags`、`xu_views`、`xu_created_at` |
| `xu_profiles` | 用户资料（关联 `auth.users`） | `id`(uuid PK)、`xu_nickname`、`xu_email`、`xu_avatar`、`xu_bio`、`xu_role`(user/admin)、`xu_status`、`xu_created_at` |
| `xu_reviews` | 书评 | `id`、`xu_book_id`(FK)、`xu_user_id`(FK)、`xu_rating`、`xu_content`、`xu_likes`、`xu_status`、`xu_created_at` |
| `xu_favorites` | 收藏关系 | `id`、`xu_user_id`(FK)、`xu_book_id`(FK)、`xu_created_at` |

约束与策略：

- 每张表插入 20 条有意义的模拟数据；图书封面放在 `frontend/images/books/`，不使用外部图片。
- 前台只读表开启 RLS 公共读；写操作仅通过 Edge Function（service role）完成。
- 密码由 Supabase Auth 加密存储，不在业务表中保存明文/密文密码。
- 所有建表、策略、测试数据 SQL 按执行顺序追加到 `xu_database.md`。

### 数据字典（字段级）

**xu_categories（图书分类）**

| 字段 | 类型 | 约束/默认值 | 说明与示例 |
| --- | --- | --- | --- |
| `id` | bigint | PK，identity | 分类 ID，如 1 |
| `xu_name` | text | not null，unique | 分类名，如「文学」 |
| `xu_slug` | text | not null，unique | URL 标识，如 `literature` |
| `xu_desc` | text | 可空 | 分类说明，40–80 字 |
| `xu_sort` | integer | not null，default 0 | 排序值，越小越靠前 |
| `xu_created_at` | timestamptz | default now() | 创建时间 |

**xu_books（图书主数据）**

| 字段 | 类型 | 约束/默认值 | 说明与示例 |
| --- | --- | --- | --- |
| `id` | bigint | PK，identity | 图书 ID |
| `xu_title` | text | not null | 书名，如「活着」 |
| `xu_subtitle` | text | 可空 | 副标题 |
| `xu_author` | text | not null | 作者，如「余华」 |
| `xu_publisher` | text | 可空 | 出版社 |
| `xu_publish_date` | date | 可空 | 出版日期 |
| `xu_isbn` | text | unique | ISBN，如 `9787506365437` |
| `xu_cover` | text | not null | 本地封面路径，如 `./images/books/xu_book_01.jpg` |
| `xu_category_id` | bigint | FK → `xu_categories(id)` | 分类 ID |
| `xu_rating` | numeric(3,1) | default 0，check 0–10 | 豆瓣式评分，如 9.4 |
| `xu_rating_count` | integer | default 0 | 评价人数 |
| `xu_price` | numeric(6,2) | 可空 | 定价，如 39.50 |
| `xu_summary` | text | not null | 列表/详情摘要，120–200 字 |
| `xu_detail` | text | not null | 详情正文，500 字以上，可含换行 |
| `xu_tags` | text[] | default `{}` | 标签数组，如 `{当代文学,人生,经典}` |
| `xu_views` | integer | default 0 | 浏览量 |
| `xu_status` | text | default `'on'`，check `on/off` | 上架状态 |
| `xu_created_at` | timestamptz | default now() | 入库时间 |

**xu_profiles（用户资料，关联 auth.users）**

| 字段 | 类型 | 约束/默认值 | 说明与示例 |
| --- | --- | --- | --- |
| `id` | uuid | PK，FK → `auth.users(id)` on delete cascade | 与 Auth 用户一致 |
| `xu_nickname` | text | not null，unique | 昵称，2–20 字 |
| `xu_email` | text | not null | 登录邮箱 |
| `xu_avatar` | text | 默认本地头像 | `./images/xu_avatar_default.png` |
| `xu_bio` | text | 可空 | 个人简介，≤120 字 |
| `xu_role` | text | default `'user'`，check `user/admin` | 角色 |
| `xu_status` | text | default `'active'`，check `active/disabled` | 账号状态 |
| `xu_created_at` | timestamptz | default now() | 注册时间 |

**xu_reviews（书评）**

| 字段 | 类型 | 约束/默认值 | 说明与示例 |
| --- | --- | --- | --- |
| `id` | bigint | PK，identity | 书评 ID |
| `xu_book_id` | bigint | FK → `xu_books(id)` on delete cascade | 图书 ID |
| `xu_user_id` | uuid | FK → `xu_profiles(id)` | 用户 ID |
| `xu_rating` | numeric(3,1) | check 0–10 | 评分 |
| `xu_content` | text | not null | 书评正文，20–500 字 |
| `xu_likes` | integer | default 0 | 点赞数 |
| `xu_status` | text | default `'published'`，check `published/pending/hidden` | 审核状态 |
| `xu_created_at` | timestamptz | default now() | 发布时间 |

**xu_favorites（收藏关系）**

| 字段 | 类型 | 约束/默认值 | 说明与示例 |
| --- | --- | --- | --- |
| `id` | bigint | PK，identity | 收藏 ID |
| `xu_user_id` | uuid | FK → `xu_profiles(id)` on delete cascade | 用户 ID |
| `xu_book_id` | bigint | FK → `xu_books(id)` on delete cascade | 图书 ID |
| `xu_created_at` | timestamptz | default now() | 收藏时间 |
| — | — | unique(`xu_user_id`,`xu_book_id`) | 同一用户不可重复收藏 |

**测试数据规划**：8 个分类（文学、小说、历史、社科、科技、艺术、心理、传记）；20 本图书覆盖 8 个分类，评分 7.0–9.8；20 条书评分布在 20 本图书；20 个用户资料（含 1 个管理员 `xu_role='admin'`）；20 条收藏关系。所有文本为原创或公版介绍，不使用带文字截图。

**20 本图书清单（初始数据）**

| 序号 | 书名 | 作者 | 分类 | 评分 |
| --- | --- | --- | --- | --- |
| 1 | 活着 | 余华 | 小说 | 9.4 |
| 2 | 许三观卖血记 | 余华 | 小说 | 9.1 |
| 3 | 百年孤独 | 加西亚·马尔克斯 | 文学 | 9.3 |
| 4 | 平凡的世界 | 路遥 | 文学 | 9.0 |
| 5 | 围城 | 钱钟书 | 文学 | 8.9 |
| 6 | 人类简史 | 尤瓦尔·赫拉利 | 历史 | 9.1 |
| 7 | 万历十五年 | 黄仁宇 | 历史 | 8.9 |
| 8 | 中国历代政治得失 | 钱穆 | 历史 | 9.2 |
| 9 | 乡土中国 | 费孝通 | 社科 | 9.2 |
| 10 | 娱乐至死 | 尼尔·波兹曼 | 社科 | 8.5 |
| 11 | 思考，快与慢 | 丹尼尔·卡尼曼 | 心理 | 8.3 |
| 12 | 被讨厌的勇气 | 岸见一郎 | 心理 | 8.6 |
| 13 | 亲密关系 | 罗兰·米勒 | 心理 | 9.0 |
| 14 | 代码大全 | 史蒂夫·迈克康奈尔 | 科技 | 9.3 |
| 15 | 深入理解计算机系统 | 兰德尔·布莱恩特 | 科技 | 9.8 |
| 16 | 人工智能：一种现代方法 | 斯图尔特·罗素 | 科技 | 9.0 |
| 17 | 艺术的故事 | 贡布里希 | 艺术 | 9.6 |
| 18 | 西方美术史 | 蒋勋 | 艺术 | 8.7 |
| 19 | 苏东坡传 | 林语堂 | 传记 | 8.8 |
| 20 | 史蒂夫·乔布斯传 | 沃尔特·艾萨克森 | 传记 | 8.7 |

分类分布：文学 3、小说 2、历史 3、社科 2、科技 3、艺术 2、心理 3、传记 2，合计 20。每本书的 `xu_summary` 120–200 字、`xu_detail` 500 字以上，由本人原创整理或引用公版简介，封面为本地统一规格图片。

### 接口设计（Edge Function `xu-api`）

统一响应：

```json
{ "code": 0, "message": "ok", "data": {} }
{ "code": 401, "message": "未登录", "data": null }
```

| 分组 | 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- | --- |
| 列表 | GET | `/books/list?page=1&size=12&category=&sort=` | 分页列表，返回 `total` 与 `list` | 否 |
| 详情 | GET | `/books/detail?id=3` | 单条完整数据 + 书评 | 否 |
| 搜索 | GET | `/books/search?kw=&page=1&size=12` | 标题/作者/标签模糊搜索并分页 | 否 |
| 分类 | GET | `/categories/list` | 分类导航数据 | 否 |
| 注册 | POST | `/auth/register` | 创建 Auth 用户 + 资料，校验邮箱唯一 | 否 |
| 登录 | POST | `/auth/login` | 返回 access_token 与用户资料 | 否 |
| 后台列表 | GET | `/admin/books?page=&kw=` | 图书后台列表（含搜索分页） | 是 |
| 新增 | POST | `/admin/books` | 新增图书 | 是 |
| 修改 | PUT | `/admin/books/:id` | 修改图书 | 是 |
| 删除 | DELETE | `/admin/books/:id` | 删除图书 | 是 |
| 分类/书评/用户 | GET/POST/PUT/DELETE | `/admin/{resource}` | 同类 CRUD + 搜索 + 分页 | 是 |
| 统计 | GET | `/admin/stat/overview` | 仪表盘图表真实数据 | 是 |
| AI 导读 | POST | `/ai/guide` | 生成图书导读与标签 | 是 |
| AI 荐书 | POST | `/ai/recommend` | 依据关键词返回推荐图书 id | 否 |

- 前端统一通过 `frontend/js/xu_api.js` 封装 `fetch`，附加 `Authorization: Bearer <token>`，统一处理 `code!==0` 与 401 跳转。
- 书评列表读取与收藏读取可走同一网关，保持响应格式统一。
- 接口文档写入根目录 `24001010927-徐昕妤-interface.md`，每个接口含请求参数与响应示例。

### 主要接口参数说明

**GET `/books/list`**

| 参数 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `page` | integer | 否 | 1 | 页码，≥1 |
| `size` | integer | 否 | 12 | 每页数量，1–50 |
| `category` | integer | 否 | — | 分类 id；为空表示全部 |
| `sort` | string | 否 | `default` | `default/rating/new/price/views` |
| `keyword` | string | 否 | — | 可选关键词，等价于搜索 |

**GET `/books/detail`**

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | integer | 是 | 图书 id；不存在返回 404 |

**GET `/books/search`**

| 参数 | 类型 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `kw` | string | 是 | — | 匹配书名、作者、标签 |
| `page` | integer | 否 | 1 | 页码 |
| `size` | integer | 否 | 12 | 每页数量 |

**POST `/auth/register`**：`xu_nickname`（必填，2–20 字）、`xu_email`（必填，唯一）、`xu_password`（必填，≥8 位含字母数字）。

**POST `/auth/login`**：`xu_email`、`xu_password`（均必填）。

**GET `/admin/{resource}`**：`page`、`size`、`kw`；`resource` 为 `books/categories/reviews/users`，仅管理员可访问。

**POST/PUT `/admin/books`**：书名、作者、分类必填；评分 0–10；价格 ≥0；ISBN 唯一；封面上传或填写本地路径。

**GET `/admin/stat/overview`**：无参数；返回统计卡片、分类分布、近 7 天新增、评分分布、Top5 浏览。

**POST `/ai/guide`**：`book_id`（必填）；返回 `guide`、`tags`、`source`。

**POST `/ai/recommend`**：`kw`（必填）、`candidate_ids`（可选数组）；返回 `ids`、`reason`。

### 接口请求与响应示例

**1）列表 GET `/books/list?page=1&size=12&category=2&sort=rating`**

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "total": 20,
    "page": 1,
    "size": 12,
    "list": [
      {
        "id": 3,
        "xu_title": "活着",
        "xu_author": "余华",
        "xu_cover": "./images/books/xu_book_03.jpg",
        "xu_category_id": 2,
        "xu_category_name": "小说",
        "xu_rating": 9.4,
        "xu_rating_count": 1280,
        "xu_price": 39.5,
        "xu_tags": ["当代文学", "人生", "经典"]
      }
    ]
  }
}
```

**2）详情 GET `/books/detail?id=3`**

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "book": {
      "id": 3,
      "xu_title": "活着",
      "xu_subtitle": "余华作品",
      "xu_author": "余华",
      "xu_publisher": "作家出版社",
      "xu_publish_date": "2012-08-01",
      "xu_isbn": "9787506365437",
      "xu_cover": "./images/books/xu_book_03.jpg",
      "xu_category_id": 2,
      "xu_rating": 9.4,
      "xu_rating_count": 1280,
      "xu_price": 39.5,
      "xu_summary": "……",
      "xu_detail": "……",
      "xu_tags": ["当代文学", "人生", "经典"],
      "xu_views": 3521
    },
    "reviews": [
      {
        "id": 11,
        "xu_user_id": "uuid",
        "xu_nickname": "读书的鱼",
        "xu_avatar": "./images/xu_avatar_default.png",
        "xu_rating": 9.0,
        "xu_content": "……",
        "xu_likes": 12,
        "xu_created_at": "2026-11-28T10:20:00+08:00"
      }
    ],
    "related": [
      { "id": 7, "xu_title": "许三观卖血记", "xu_cover": "./images/books/xu_book_07.jpg", "xu_rating": 9.1 }
    ],
    "favorited": false
  }
}
```

**3）搜索 GET `/books/search?kw=余华&page=1&size=12`**

```json
{
  "code": 0,
  "message": "ok",
  "data": { "total": 2, "page": 1, "size": 12, "list": [ { "id": 3, "xu_title": "活着", "xu_author": "余华" } ] }
}
```

**4）注册 POST `/auth/register`**

```json
// 请求
{ "xu_nickname": "读书的鱼", "xu_email": "fish@example.com", "xu_password": "Abc123456" }
// 响应
{ "code": 0, "message": "ok", "data": { "user": { "id": "uuid", "xu_nickname": "读书的鱼", "xu_role": "user" }, "access_token": "<jwt>" } }
```

**5）登录 POST `/auth/login`**

```json
// 请求
{ "xu_email": "fish@example.com", "xu_password": "Abc123456" }
// 响应
{ "code": 0, "message": "ok", "data": { "access_token": "<jwt>", "user": { "id": "uuid", "xu_nickname": "读书的鱼", "xu_role": "user", "xu_avatar": "./images/xu_avatar_default.png" } } }
```

**6）后台新增 POST `/admin/books`（Header: `Authorization: Bearer <jwt>`）**

```json
{
  "xu_title": "新书名称",
  "xu_author": "作者",
  "xu_category_id": 2,
  "xu_cover": "./images/books/xu_book_21.jpg",
  "xu_rating": 8.8,
  "xu_price": 45.0,
  "xu_summary": "……",
  "xu_detail": "……",
  "xu_tags": ["标签1", "标签2"],
  "xu_status": "on"
}
```

**7）统计 GET `/admin/stat/overview`**

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "cards": { "books": 20, "categories": 8, "users": 20, "reviews": 20 },
    "categoryDist": [ { "name": "文学", "value": 3 }, { "name": "小说", "value": 4 } ],
    "recent7": [ { "date": "11-27", "reviews": 2, "users": 1 } ],
    "ratingDist": [ { "range": "7.0-7.9", "count": 3 }, { "range": "8.0-8.9", "count": 9 } ],
    "topViewed": [ { "id": 3, "xu_title": "活着", "xu_views": 3521 } ]
  }
}
```

**8）错误响应**

| code | 场景 | 示例 message |
| --- | --- | --- |
| 400 | 参数缺失/格式错误 | 参数不合法 |
| 401 | 未登录或 token 失效 | 未登录 |
| 403 | 非管理员访问后台接口 | 无权限 |
| 404 | 图书/资源不存在 | 资源不存在 |
| 409 | 邮箱/昵称/slug 重复 | 邮箱已注册 |
| 429 | LLM 额度不足或限流 | AI 服务繁忙，请稍后再试 |
| 500 | 服务端异常 | 服务器内部错误 |

## 鉴权与登录流程

```
注册：表单校验 → POST /auth/register → Supabase Auth 创建用户（密码加密）
      → 写入 xu_profiles → 自动登录返回 JWT → 前端保存 token + user → 跳首页

登录：表单校验 → POST /auth/login → Supabase Auth 校验 → 返回 JWT + 资料
      → localStorage 保存 token/user → 按 xu_role 跳转 profile 或 admin/index

请求：xu_api.js 自动附加 Authorization: Bearer <token>
      → Edge Function 校验 JWT → /admin/* 额外校验 xu_role='admin'
      → 失败返回 401/403 → 前端清除本地登录态 → login.html?redirect=<当前页>

后台：页面加载先读取 token 并请求 /auth/me
      → 无 token 或非 admin → 立即跳登录页，不渲染管理内容

退出：Supabase signOut + 清除 localStorage → 跳首页
```

校验规则：

| 字段 | 规则 |
| --- | --- |
| 昵称 | 2–20 字，中英文/数字/下划线，不含空格 |
| 邮箱 | 标准邮箱正则，注册时唯一 |
| 密码 | ≥8 位，至少包含字母与数字；注册页显示强度条 |
| 确认密码 | 与密码完全一致 |
| 后台表单 | 书名/作者/分类必填；评分 0–10；价格 ≥0；ISBN 唯一 |

## 交互与动画规划

### JavaScript 效果（≥6）

| 编号 | 效果 | 位置 | 触发方式 |
| --- | --- | --- | --- |
| 1 | 轮播图 | 首页 | 自动播放 + 指示点/箭头点击 |
| 2 | tab 选项卡 | 列表页分类切换 | 点击标签 |
| 3 | 搜索过滤 | 搜索页 | 输入 + 回车/按钮 |
| 4 | 滚动监听 | 全站导航吸顶、返回顶部 | `scroll` 事件 |
| 5 | 本地存储 | 搜索历史、收藏缓存、token | `localStorage` 读写 |
| 6 | 表单校验 | 登录/注册/后台表单 | `submit` 事件 + 正则 |
| 7 | 分页 | 列表/搜索/后台 | 点击页码/上一页/下一页 |
| 8 | 手风琴 | 关于/帮助 FAQ | 点击标题展开 |

### 动画（≥3，覆盖 canvas/transition/animation）

| 编号 | 类型 | 效果 | 触发与参数 |
| --- | --- | --- | --- |
| 1 | canvas | 首页粒子背景 | 页面加载 + `requestAnimationFrame` |
| 2 | transition | 卡片/按钮悬停 | `hover`，`0.3s ease` |
| 3 | animation | 轮播指示点呼吸、加载骨架 | 自动，`1.5s infinite` |
| 4 | animation | 页面内容入场淡入上移 | 首屏加载，`0.6s ease-out` |

## LLM 接入方案

- 目的：在图书详情页生成「AI 导读」（80–120 字导读 + 3 个标签），在列表/搜索页生成「AI 荐书」推荐理由。
- 方式：前端调用 Edge Function `POST /ai/guide`、`/ai/recommend`；函数内使用 `SILICONFLOW_API_KEY`（Supabase Secret）请求 `https://api.siliconflow.cn/v1/chat/completions`，模型 `deepseek-ai/DeepSeek-V4-Flash`。
- 安全：密钥只存在于 Supabase Secret 与本地 `.env`（已被 `.gitignore` 排除），前端、文档、Git 仓库均不出现明文密钥。
- 降级：额度不足/超时/报错时返回预设导读文案并在前端提示「AI 导读暂不可用」，保证页面可用。
- 记录：报告中说明调用目的、实现方式、效果，并保留请求/响应截图与 Network 截图。

### 配置与调用细节

| 项目 | 说明 |
| --- | --- |
| 密钥配置 | 在 Supabase Dashboard 的 Edge Functions Secrets 新增 `SILICONFLOW_API_KEY`；本地开发可放 `.env`，`.env` 已被 `.gitignore` 排除 |
| 请求地址 | `https://api.siliconflow.cn/v1/chat/completions` |
| 模型 | `deepseek-ai/DeepSeek-V4-Flash` |
| 请求头 | `Content-Type: application/json`、`Authorization: Bearer ${SILICONFLOW_API_KEY}`（只在函数内部使用） |
| 超时与重试 | 15s 超时；失败不自动重试，直接返回降级结果；成功结果按图书 id 缓存到 `sessionStorage` |
| 费用控制 | 每本图书的 AI 导读只生成一次并缓存；演示时限制调用次数，避免额度耗尽 |

**AI 导读请求体**

```json
{
  "model": "deepseek-ai/DeepSeek-V4-Flash",
  "messages": [
    { "role": "system", "content": "你是资深图书编辑。请根据图书信息生成 80-120 字中文导读，并提炼 3 个标签。只输出 JSON：{\"guide\":\"...\",\"tags\":[\"...\"]}，不要输出其他内容。" },
    { "role": "user", "content": "书名：活着；作者：余华；分类：小说；简介：……" }
  ],
  "temperature": 0.7,
  "max_tokens": 300
}
```

**AI 荐书请求体**

```json
{
  "model": "deepseek-ai/DeepSeek-V4-Flash",
  "messages": [
    { "role": "system", "content": "你是图书推荐助手。根据用户关键词，从候选图书中选择最多 4 本，输出 JSON：{\"ids\":[1,2],\"reason\":\"...\"}。" },
    { "role": "user", "content": "关键词：余华 人生；候选：[{\"id\":3,\"title\":\"活着\"},{\"id\":7,\"title\":\"许三观卖血记\"}]" }
  ],
  "temperature": 0.5,
  "max_tokens": 200
}
```

**返回与降级**

```json
{ "code": 0, "message": "ok", "data": { "guide": "……", "tags": ["人生", "苦难", "经典"], "source": "ai" } }
{ "code": 0, "message": "ok", "data": { "guide": "这是一部讲述普通人在时代中坚韧生活的作品……", "tags": ["文学", "人生", "经典"], "source": "fallback" } }
```

- 前端根据 `source` 显示「AI 生成」或「示例导读」标识。
- 记录每次调用的耗时、状态码与是否降级，输出到浏览器控制台，便于报告截图。
- 提示词记录中单独记录 LLM 功能的系统提示词与调试过程（计入 ≥10 条）。

## 目录结构规划

```
24001010927-徐昕妤/
├── frontend/
│   ├── index.html                 # 首页
│   ├── list.html                  # 图书列表
│   ├── detail.html                # 图书详情
│   ├── search.html                # 搜索结果
│   ├── login.html                 # 登录
│   ├── register.html              # 注册
│   ├── profile.html               # 个人中心
│   ├── about.html                 # 关于/帮助
│   ├── admin/
│   │   ├── index.html             # 仪表盘
│   │   ├── books.html             # 图书管理
│   │   ├── categories.html        # 分类管理
│   │   ├── reviews.html           # 书评管理
│   │   └── users.html             # 用户管理
│   ├── css/
│   │   ├── xu_main.css            # 前台公共样式
│   │   ├── xu_home.css            # 首页样式
│   │   ├── xu_list.css            # 列表/搜索样式
│   │   ├── xu_detail.css          # 详情样式
│   │   ├── xu_auth.css            # 登录/注册/个人中心
│   │   └── xu_admin.css           # 后台样式
│   ├── js/
│   │   ├── vendor/
│   │   │   ├── supabase.js        # 已有，本地 SDK
│   │   │   └── echarts.min.js     # 本地 ECharts
│   │   ├── xu_api.js              # 接口封装（token、错误、401）
│   │   ├── xu_auth.js             # 登录态、守卫、退出
│   │   ├── xu_common.js           # 页头/页脚、提示、滚动监听
│   │   ├── xu_home.js             # 轮播、粒子背景、首页渲染
│   │   ├── xu_list.js             # 列表、tab、分页
│   │   ├── xu_detail.js           # URL 取参、详情、收藏、AI 导读
│   │   ├── xu_search.js           # 搜索、历史、AI 荐书
│   │   ├── xu_auth_page.js        # 登录注册表单
│   │   ├── xu_profile.js          # 个人中心
│   │   └── xu_admin.js            # 后台公共与各实体管理
│   ├── images/
│   │   ├── books/                 # 20 张本地图书封面
│   │   ├── banners/               # 首页轮播 3 张
│   │   ├── xu_avatar_default.png
│   │   └── xu_empty.png
│   └── fonts/                     # iconfont 字体与 CSS
├── backend/
│   ├── supabase/functions/xu-api/index.ts
│   └── sql/schema.sql             # 建表、策略、测试数据汇总
├── AGENTS.md
├── README.md
├── 24001010927-徐昕妤-interface.md
├── 24001010927-徐昕妤-database.md（内容合并至 xu_database.md）
├── xu_database.md
├── xuxinyu_prompt.md
├── .gitignore
└── .trae/specs/plan-douban-reading-site/   # 本规划文档
```

## 规范与资源

- 全部英文文件与目录命名；CSS 使用 `xu_` 前缀的 BEM 风格，如 `xu_book-card`、`xu_book-card__title`、`xu_book-card--active`。
- 资源全部本地：Supabase SDK、ECharts、iconfont、图片；禁止任何 CDN、Vue、React、jQuery、Bootstrap。
- iconfont 自定义图标不少于 3 处（导航、评分、收藏、搜索、后台菜单等），使用方式为 `<i class="iconfont xu-icon-star"></i>`。
- 每个 HTML/CSS/JS/SQL 文件头部含姓名、学号、时间、大模型注释。
- 新页面统一在 `frontend/index.html` 或后台导航中提供入口（`detail.html` 除外）。
- 浏览器控制台输出：接口成功/失败、AI 调用结果、鉴权结果统一 `console.log` / `console.error`，便于报告取证。

### 本地资源清单

| 资源 | 存放位置 | 数量/说明 |
| --- | --- | --- |
| 图书封面 | `frontend/images/books/` | 20 张，统一 3:4，命名 `xu_book_01.jpg` 至 `xu_book_20.jpg` |
| 首页轮播 | `frontend/images/banners/` | 3 张，1050×320 |
| 默认头像/空状态 | `frontend/images/` | 各 1 张 |
| iconfont | `frontend/fonts/` | 字体文件 + `iconfont.css`，至少 8 个图标 |
| Supabase SDK | `frontend/js/vendor/supabase.js` | 已有本地文件 |
| ECharts | `frontend/js/vendor/echarts.min.js` | 本地下载 5.x 版本 |

## 发布与文档

- 配置 remote：`origin https://github.com/xxy27/xxy_Gwdzy.git`，公开仓库，提交 ≥3 次，前缀 `feat/fix/docs/style/chore`。
- 根目录文档：`README.md`（项目概况、技术架构、本地运行步骤、发布链接）、`AGENTS.md`、`24001010927-徐昕妤-interface.md`、`xu_database.md`、`xuxinyu_prompt.md`（≥10 条）。
- 源码包不含 `node_modules`、`.env`；演示视频与项目报告由本人另行完成。

### Git 提交计划（≥8 次）

| 序号 | 提交信息 | 内容 |
| --- | --- | --- |
| 1 | `chore: 配置仓库与项目规范` | remote、README、AGENTS、gitignore |
| 2 | `feat(db): 创建图书社区数据表与测试数据` | 5 张表、RLS、20 条/表、xu_database.md |
| 3 | `feat(api): 实现 xu-api 统一接口层` | 列表/详情/搜索/登录/注册/后台/统计 |
| 4 | `feat(home): 实现首页与公共样式` | 页头页脚、轮播、粒子背景、分类入口 |
| 5 | `feat(books): 实现列表、详情与搜索页` | URL 传参、分页、筛选、收藏 |
| 6 | `feat(auth): 实现登录注册与个人中心` | 表单校验、token、401 拦截 |
| 7 | `feat(admin): 实现后台管理与仪表盘` | 4 实体 CRUD、ECharts |
| 8 | `feat(ai): 接入 AI 导读与荐书` | Edge Function、前端调用、降级 |
| 9 | `docs: 补充接口、数据库与提示词记录` | 文档与截图说明 |
| 10 | `fix: 兼容性与细节修复` | 浏览器测试问题修复 |

### 文档模板要求

- **README**：项目简介、在线/仓库链接、技术架构、目录结构、本地运行（`python -m http.server 8848`）、Supabase 配置说明、功能清单、评分项自查表。
- **interface 文档**：接口总览表 + 每个接口的路径、方法、鉴权、请求参数表、请求示例、成功响应、错误响应。
- **xu_database.md**：按时间顺序记录建表、索引、RLS、测试数据 SQL；每条记录含时间与说明；确保可从头执行。
- **xuxinyu_prompt.md**：每条含时间、完整提示词、模型名称、产出摘要、人工修改说明；只追加不覆盖。

### 过程截图留存清单

| 类别 | 截图内容 |
| --- | --- |
| 页面 | 8 个前台页面整页截图、5 个后台页面截图、移动端不需要 |
| 参考 | 豆瓣读书参考页截图、原创原型或线框稿 |
| 接口 | Apifox/Postman 列表、详情、搜索、登录、统计请求与响应 |
| 鉴权 | 未登录访问后台被拦截、401 响应、管理员登录后进入后台 |
| 后台 | 新增/编辑/删除操作前后、搜索与分页、仪表盘图表与数据库对比 |
| LLM | AI 导读生成前后、Network 请求、降级状态、请求/响应内容 |
| 合规 | 全局搜索 CDN 无结果、源码包目录结构、Git 提交记录 |


## 阶段实施计划（对应指导书 7 阶段）

| 阶段 | 工作内容 | 主要产出 | 完成标志 |
| --- | --- | --- | --- |
| 1 选题与规划 | 确定豆瓣读书复刻、PC 端、路径 B；整理页面清单与目录 | 本规格、页面清单、仓库与规范文件 | 选题与 8 页清单确认 |
| 2 数据与接口 | 5 张表、20 条/表、接口清单、统一响应 | 建表 SQL、接口文档、接口测试截图 | 列表/详情/搜索可返回数据 |
| 3 前台页面 | 公共样式、8 页、轮播/tab/搜索/滚动/存储/校验 | 8 个前台页面与效果截图 | 页面互通、无 CDN |
| 4 登录与后台 | 登录注册、鉴权拦截、4 实体 CRUD、仪表盘 | 后台 5 页、ECharts 图表 | 未登录被拦截、图表为真实数据 |
| 5 AI 辅助与 LLM | 提示词记录 ≥10 条、AI 导读/荐书 | LLM 页面、请求/响应截图 | AI 功能可演示并有降级 |
| 6 测试与发布 | 功能自查、兼容性测试、Git 推送 | 发布链接、测试记录 | 仓库公开、提交 ≥3 次 |
| 7 记录与答辩 | 提示词/接口/数据库文档、视频与报告 | 三份记录文件、MP4、报告 | 文档可按文档重建、视频达标 |

## 评分标准对照

| 评分项 | 规划落点 |
| --- | --- |
| 1 网站总体设计 | 8 个前台页面 + 5 个后台页面，统一页头/主体/页脚与 viewport |
| 2 网站目录结构 | `frontend/` 与 `backend/` 分离，资源分类，README 含运行步骤 |
| 3 项目规范与命名 | 全量 `xu_` 前缀、`AGENTS.md`、文件头注释 |
| 4 页面相似度 | 以现有 `douban_read.html` 为参考，选首页/详情页做高精度还原并保存参考截图 |
| 5 风格与美观 | `xu_main.css` 统一配色、间距、卡片与表单风格 |
| 6 静态资源与图标 | 全部本地，iconfont ≥3 处，无 CDN、无文字截图 |
| 7 列表与详情 | `list.html` Grid/Flex 布局，`detail.html?id=` 按 id 加载且内容更丰富 |
| 8 JavaScript 效果 | 轮播、tab、搜索、滚动监听、本地存储、表单校验、分页、手风琴共 8 项 |
| 9 动画设计 | Canvas 粒子、transition 悬停、animation 呼吸/入场共 4 处 |
| 10 数据与接口 | Supabase 真实数据库 + `xu-api` 统一 RESTful 接口 |
| 11 登录与注册 | Supabase Auth 密码加密 + token 保持 + 表单校验 |
| 12 后台管理 | 图书/分类/书评/用户 4 实体 CRUD + 搜索 + 分页 + 鉴权 |
| 13 图表设计 | ECharts 仪表盘，数据来自 `/admin/stat/overview` |
| 14 LLM 调用 | 硅基流动模型实现 AI 导读与 AI 荐书，密钥服务端保存 |
| 15 开发过程记录 | 提示词 ≥10 条、接口文档、数据库文档（每表 20 条） |
| 16 视频与报告 | 本人录制 MP4 与报告，附链接、截图、提示词截图 |
| 17 项目发布 | 推送到指定 GitHub 公开仓库，≥3 次规范提交 |
| 18 扩展技术 | Edge Function 统一网关、AI 能力、ECharts、收藏关系表 |
| 19 创新与实用 | AI 导读/荐书 + 个性化收藏，解决选书与阅读决策问题 |
| 20 项目问答 | 代码结构清晰、接口与表设计文档化，便于答辩讲解 |

## 现有资产处置

- 保留 `frontend/xu_news.html`、`douban_read.html`、`tb.html` 及 `xu_news` 表，不删除、不回滚已有内容。
- `douban_read.html` 作为「页面相似度」的参考截图来源；最终是否参与导航由 Task 4 决定，主站导航以 8 个正式页面为准。
- `frontend/index.html` 现有的导航卡片在 Task 4 重构时替换为正式站点导航；`xu_news` 数据不进入最终图书数据模型。

## 风险与应对

| 风险 | 影响 | 应对 |
| --- | --- | --- |
| LLM 免费额度有限 | AI 功能演示失败 | 控制调用次数、结果缓存、超时/额度不足时展示预设导读 |
| Supabase Edge Function 冷启动或部署失败 | 接口首请求慢/不可用 | 提前部署自测，前端加载态与错误提示 |
| RLS 与鉴权配置错误 | 数据泄露或被拒 | 写操作只走 service role 网关，前台只读策略逐表验证 |
| 本地封面素材不足 | 列表视觉不统一 | 统一尺寸与命名，使用本地渐变占位封面，不使用文字截图 |
| 开发周期紧张 | 必选项未完成 | 按阶段提交，先保 8 页/接口/登录/后台/图表，再做扩展与 AI |

## 测试与验收用例

| 编号 | 用例 | 步骤 | 通过标准 |
| --- | --- | --- | --- |
| T01 | 首页加载 | 打开 `index.html` | 页头/轮播/推荐/页脚完整，Canvas 动画运行，控制台无报错 |
| T02 | 列表分页 | 打开 `list.html?page=2` | 第 2 页数据正确，分页高亮正确，刷新不丢参数 |
| T03 | 分类筛选 | 在列表页切换分类 tab | 只刷新列表区域，URL 同步 `category`，数据与分类一致 |
| T04 | URL 传参详情 | 从列表点击卡片 | 跳到 `detail.html?id=<id>`，展示对应图书、书评、相关推荐 |
| T05 | 详情异常 | 访问 `detail.html?id=9999` | 显示「图书不存在」空状态，不出现 JS 报错 |
| T06 | 搜索 | 输入「余华」回车 | 返回匹配结果并显示总数；空关键词有提示 |
| T07 | 搜索历史 | 连续搜索 3 次后刷新 | 历史保留（≤10 条），可单条/全部清除 |
| T08 | 表单校验 | 登录页输入非法邮箱/短密码 | 表单内提示错误，不发请求 |
| T09 | 注册重复 | 使用已存在邮箱注册 | 返回 409 并提示「邮箱已注册」 |
| T10 | 登录态保持 | 登录后刷新任意页面 | 页头仍显示昵称，个人中心可进入 |
| T11 | 后台未登录拦截 | 清除 localStorage 后访问 `admin/index.html` | 立即跳转登录页，管理接口返回 401 |
| T12 | 非管理员拦截 | 普通用户访问后台 | 跳转首页或提示无权限，接口返回 403 |
| T13 | 实体 CRUD | 后台新增→编辑→删除一本图书 | 列表刷新，前台列表/详情同步变化，删除有二次确认 |
| T14 | 后台搜索分页 | 图书管理输入关键词并翻页 | 结果与关键词匹配，分页参数正确 |
| T15 | 仪表盘数据 | 打开后台仪表盘并对比数据库 | 卡片/图表数值与统计接口一致，无写死数据 |
| T16 | AI 导读 | 详情页点击「AI 导读」 | 展示导读与标签，Network 可见 Edge Function 调用 |
| T17 | AI 降级 | 断网或模拟 429 | 展示示例导读与提示，页面不中断 |
| T18 | 资源合规 | 全局搜索 `http://`、`https://`、`cdn` | 页面无外部资源引用（接口地址与文档除外） |
| T19 | 目录合规 | 检查源码包 | 无 `node_modules`、无 `.env`、无汉字文件名 |
| T20 | 兼容性 | Chrome、Edge 1100/1280/1440 宽度 | 版心居中、无横向错位、交互正常 |

## Impact

- Affected specs：前台页面体系、数据模型、接口层、鉴权、后台管理、LLM、发布与文档。
- Affected code：
  - `frontend/*.html`、`frontend/admin/*.html`
  - `frontend/css/*`、`frontend/js/*`、`frontend/js/vendor/*`
  - `frontend/images/*`、`frontend/fonts/*`
  - `backend/supabase/functions/xu-api/*`、`backend/sql/*`
  - `README.md`、`AGENTS.md`、`xu_database.md`、`xuxinyu_prompt.md`、接口文档

## 非目标

- 不做移动端与响应式布局（仅 PC 端固定版心）。
- 不引入任何前端框架、UI 组件库或 CDN 资源。
- 不实现支付、真实下单、邮件服务等与评分无关的功能。
- 本次变更不写业务代码，仅产出 `spec.md`、`tasks.md`、`checklist.md`。

## Requirements

### Requirement: 前台页面体系

系统 SHALL 提供不少于 8 个 PC 端前台页面，每页包含页头、主体、页脚，`viewport` 设置正确，并通过统一导航互相可达。

#### Scenario: 从列表进入详情

- **WHEN** 用户在列表页点击任意图书卡片
- **THEN** 浏览器跳转到 `detail.html?id=<图书id>`，详情页解析 URL 参数并加载对应图书、书评与推荐

#### Scenario: 页面结构完整

- **WHEN** 打开任意前台页面
- **THEN** 页面包含页头导航、主体内容、页脚，且不依赖任何在线 CDN 资源

### Requirement: 数据与接口

系统 SHALL 使用 Supabase 作为路径 B 后端，提供不少于 5 个统一格式的接口，覆盖列表、详情、搜索、登录、注册及后台 CRUD。

#### Scenario: 统一响应格式

- **WHEN** 前端调用任一接口
- **THEN** 返回 `{code,message,data}`，成功 `code=0`，未登录 `code=401`，前端统一处理并输出到控制台

#### Scenario: 测试数据完整

- **WHEN** 按 `xu_database.md` 重建数据库
- **THEN** 5 张业务表各含 20 条可展示的模拟数据，前台列表、详情、搜索均可正常渲染

### Requirement: 登录注册与鉴权

系统 SHALL 提供登录、注册页面与接口，密码由 Supabase Auth 加密存储，登录后 token 持久化，未登录访问后台页面或管理接口被拦截。

#### Scenario: 登录态保持

- **WHEN** 用户登录成功后刷新页面
- **THEN** 仍保持登录状态，页头显示用户昵称与个人中心入口

#### Scenario: 后台未登录拦截

- **WHEN** 清除 token 后直接访问 `/admin/index.html` 或调用管理接口
- **THEN** 页面跳转登录页，接口返回 401

### Requirement: 后台管理

系统 SHALL 提供后台管理，至少对图书、分类、书评、用户 4 个实体实现列表、搜索、分页、新增、编辑、删除，并提供由真实统计接口驱动的 ECharts 仪表盘。

#### Scenario: 实体 CRUD

- **WHEN** 管理员在图书管理中新增/编辑/删除图书
- **THEN** 操作成功后列表刷新，前台列表与详情同步变化

#### Scenario: 仪表盘真实数据

- **WHEN** 打开后台仪表盘
- **THEN** 图表数据来自 `/admin/stat/overview`，与数据库统计一致，不使用写死数据或截图

### Requirement: 交互与动画

系统 SHALL 实现不少于 6 个 JavaScript 效果和不少于 3 处动画，动画至少覆盖 canvas、transition、animation 中的 2 种。

#### Scenario: 效果可演示

- **WHEN** 演示轮播、tab、搜索、滚动监听、本地存储、表单校验
- **THEN** 每项效果均按预期触发，并在报告中记录用途、触发方式与关键代码

### Requirement: LLM 能力

系统 SHALL 通过 Supabase Edge Function 调用硅基流动大模型，为详情页提供 AI 导读、为列表/搜索页提供 AI 荐书，密钥不得出现在前端。

#### Scenario: AI 导读可用

- **WHEN** 登录用户在详情页点击「AI 导读」
- **THEN** 页面展示模型生成的导读与标签，Network 中可见对 Edge Function 的调用

#### Scenario: 额度不足降级

- **WHEN** 大模型接口超时或额度不足
- **THEN** 页面展示预设导读并提示暂不可用，不出现空白或报错中断

### Requirement: 规范、发布与过程记录

系统 SHALL 遵守 `xu_` 命名与文件头注释规范，资源全部本地，使用 Git 推送到指定 GitHub 仓库，并完整记录提示词、接口与数据库变更。

#### Scenario: 仓库可访问

- **WHEN** 打开 `https://github.com/xxy27/xxy_Gwdzy.git`
- **THEN** 仓库公开可 clone，提交 ≥3 次且提交信息符合 Conventional Commits

#### Scenario: 记录可追溯

- **WHEN** 检查根目录文档
- **THEN** 提示词记录 ≥10 条、接口文档含请求与响应示例、数据库文档可按顺序重建库表与测试数据
