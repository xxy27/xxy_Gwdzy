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


## 2026-12-07 13:10 | DeepSeek-V4.1-Flash

/spec 完成项目的规划，生成规划文档，暂不实际开发项目。我的题目是：豆瓣读书页面复刻。douban_read.html 是我已经复刻完成的豆瓣读书首页，在这个基础上添加东西，参考 https://book.douban.com/ 继续复刻。我是 PC 端。我的 GitHub 仓库地址是 https://github.com/xxy27/xxy_Gwdzy.git，硅基项目的 api-key 为 sk-****（仅本地使用，不写入仓库），接口地址 https://api.siliconflow.cn/v1/chat/completions，模型 deepseek-ai/DeepSeek-V4-Flash。

---

## 2026-12-07 14:05 | DeepSeek-V4.1-Flash

继续执行已评审通过的规格：不恢复历史删除文件；数据库扩充到 20 个分类、32 本图书；把首页迁移为 frontend/index.html；重建前台 10 页与后台 5 页；统一使用 xu_ 前缀、页头注释与原生 HTML/CSS/JS。

---

## 2026-12-07 14:40 | DeepSeek-V4.1-Flash

回填并重新部署 Supabase Edge Function xu-api，补齐 /news/list、/reviews/list、GET|POST /reviews、/user/profile、/favorites、/ai/recommend 以及后台 /admin/{books|categories|reviews|users} 的增删改查路由，保持统一响应 {code,message,data}，未登录返回 401，非管理员返回 403。

---

## 2026-12-07 15:20 | DeepSeek-V4.1-Flash

实现图书列表页 frontend/xu_list.html 与图书详情页 frontend/xu_detail.html：列表支持分类筛选、排序、分页并与 URL 同步；详情解析 ?id=，展示出版信息、内容简介、读者书评、相关推荐，并接入收藏与 AI 导读（加载态、标签、重新生成、失败降级）。

---

## 2026-12-07 16:00 | DeepSeek-V4.1-Flash

实现搜索结果页、排行榜、图书资讯页、登录页、注册页、个人中心与关于页：搜索页支持关键词、过滤、分页、localStorage 搜索历史与 AI 荐书；登录页包含 Canvas 4 位验证码与密码显隐；个人中心支持资料编辑、我的收藏、我的书评与退出登录。

---

## 2026-12-07 16:30 | DeepSeek-V4.1-Flash

实现后台 5 个页面与 ECharts 仪表盘：侧栏布局、管理员守卫、统计卡片、分类图书占比饼图、近 7 天新增折线图、评分区间柱状图；图书/分类/书评/用户均支持列表、搜索防抖、分页、新增、编辑、删除与操作提示。

---

## 2026-12-07 16:55 | DeepSeek-V4.1-Flash

`d:\AI Web 4\douban_read.html#L346-395` `frontend/css/xu_search.css` `frontend/css/xu_detail.css` 两个模块位置有些不对，按照我给的去修改位置（确认为首页「热门标签」「畅销图书榜」两个侧栏模块，按 douban_read.html 的侧栏定位调整）。

---

## 2026-12-07 17:10 | DeepSeek-V4.1-Flash

`d:\AI Web 4\douban_read.html#L167-217` 新书速递模块的样式也找给的修改了。

---

## 2026-12-07 17:15 | DeepSeek-V4.1-Flash

上传到github

---

## 2026-12-07 17:35 | DeepSeek-V4.1-Flash

`d:\AI Web 4\douban_read.html#L398-718`首页的数据用我已有的这些，同步更新数据库里的数据，图片在 `d:\24001010927-徐昕妤\img3\`里
