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

