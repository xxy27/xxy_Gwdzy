<!--
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
-->

# 提示词记录

格式：时间 | 提示词全文 | 大模型名称（一律追加写入）

---

## 2026-11-30 14:20 | DeepSeek-V4.1-Flash

在当前项目根目录创建 AGENTS.md，写入以下规则。

## 项目结构与技术栈
- 前端：frontend/ 目录
  - 原生 HTML、CSS、JavaScript
  - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
    fonts/ 存放 iconfont 图标文件（如果有）
 后台和数据库使用supabase，cdn下载到本地，每个表里有20条有意义的模拟数据。。所有修改的文件都在frontend目录，使用supabase mcp。
## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 xu_ 开头
- 每个文件头部包含注释块：
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）
- xuxinyu_prompt.md（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
-
xu_database.md：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），

## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log /
  console.error）；
- 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；
  文件名包含 detail 的页面除外

---

## 2026-11-30 14:23 | DeepSeek-V4.1-Flash

写一个记录提示词的页面

---

## 2026-11-30 14:32 | DeepSeek-V4.1-Flash

请初始化本项目：
1、 git init + .gitignore（排除 node_modules、.env）+ 首次提交
2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页index.html，包括姓名徐昕妤、学号927、项目名称、项目类别（自选、模仿），所有完成的html页面的超链接。有canvas背景动画。主体是页面链接导航。页面美观，用白色和浅紫色。
4、创建readme.md，在根目录下，包括学号、姓名。

---

## 2026-11-30 14:41 | DeepSeek-V4.1-Flash

安装mcp：claude mcp add --scope project --transport http supabase "https://mcp.supabase.com/mcp?project_ref=nmactivbehjrgkqwbeox&features=docs%2Caccount%2Cdatabase%2Cdebugging%2Cdevelopment%2Cfunctions%2Cbranching%2Cfeedback%2Cnotebooks"安装skill：npx skills add supabase/agent-skills

---

## 2026-11-30 14:51 | DeepSeek-V4.1-Flash

完成一个新闻列表的设计与实现，包括建立数据库表，后台和数据库使用supabase，cdn下载到本地，表里有20条有意义的模拟数据。数据库信息在根目录的database.md文件中记录。所有修改的文件都在frontend目录，不修改任何backend目录，使用supabase mcp。

---

## 2026-12-07 09:10 | DeepSeek-V4.1-Flash

/spec 完成项目的规划，生成规划文档，暂不实际开发项目。我的 github 仓库地址是 https://github.com/xxy27/xxy_Gwdzy.git，硅基项目的 api-key 是（略，已配置到服务端）。附硅基流动 chat/completions 调用示例。

产出：.trae/specs/plan-douban-reading-site/spec.md、tasks.md、checklist.md。

---

## 2026-12-07 10:00 | DeepSeek-V4.1-Flash

好的，按这个方案开始开发。

---

## 2026-12-07 10:10 | DeepSeek-V4.1-Flash

在 Supabase 创建 xu_categories、xu_books、xu_profiles、xu_reviews、xu_favorites 五张表，启用 RLS，每表插入 20 条有意义的模拟数据；图书封面使用本地 SVG，不引用外链；SQL 追加到 xu_database.md。

---

## 2026-12-07 10:40 | DeepSeek-V4.1-Flash

实现 Supabase Edge Function xu-api 统一接口层：统一响应 {code,message,data}，覆盖图书列表/详情/搜索、分类、注册/登录、收藏、我的书评、后台 4 实体 CRUD、统计接口和 AI 导读/荐书；verify_jwt 关闭，函数内部校验 JWT 与管理员角色；密钥只从服务端配置读取。

---

## 2026-12-07 11:10 | DeepSeek-V4.1-Flash

实现首页与关于页：绿色主题、Canvas 粒子、3 张轮播、8 个分类入口、热门图书 8 本、新书速递 5 条、阅读榜单 Top5；关于页含技术栈、功能清单、FAQ 手风琴；页头页脚由公共脚本注入，全部资源本地。

---

## 2026-12-07 11:10 | DeepSeek-V4.1-Flash

实现图书列表、详情、搜索三页：列表含分类 tab、排序、分页与 URL 同步；详情按 ?id= 取数，展示 AI 导读、收藏、书评、相关推荐；搜索含历史记录、分页与 AI 荐书；接口结果输出控制台。

---

## 2026-12-07 11:10 | DeepSeek-V4.1-Flash

实现登录、注册、个人中心：表单正则校验、密码显示切换、密码强度条、登录态保持、管理员按角色跳转后台；个人中心展示资料、收藏与我的书评，未登录自动跳登录页。

---

## 2026-12-07 11:10 | DeepSeek-V4.1-Flash

实现后台 5 个页面：仪表盘、图书管理、分类管理、书评管理、用户管理；每页先做管理员鉴权；4 个实体支持列表、搜索、分页、新增、编辑、删除；仪表盘用本地 ECharts 展示统计卡片、折线图、饼图、柱状图和 Top5 浏览榜。

---

## 2026-12-07 12:00 | DeepSeek-V4.1-Flash

修复详情页相关推荐不足 4 本的问题：同分类不足时按评分跨分类补齐；重新部署 xu-api 并验证 related 数量。

---

## 2026-12-07 12:30 | DeepSeek-V4.1-Flash

补充 README、接口文档与数据库文档；检查各页面控制台无红色报错；用管理员账号验证登录、后台仪表盘、图书搜索分页、分类/用户管理、AI 导读与收藏；准备 Git 提交。

---

## 2026-12-07 14:25 | DeepSeek-V4.1-Flash

豆瓣阅读的首页要求用我给你的douban_read.html长得一模一样，其他页面可以修改。要求是复刻，要和豆瓣读书网页一样

（附 douban_read.html 参考文件与 img3 图片目录）


