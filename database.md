<!--
  姓名：【徐昕妤】 | 学号：【24001010927】 |
  时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
-->

# 数据库记录

项目：豆瓣读书 · 阅读社区（复刻）
数据库：Supabase（project_ref：nmactivbehjrgkqwbeox，API：https://nmactivbehjrgkqwbeox.supabase.co）

> 规则：每次建表、改表或插入数据后，按执行顺序在文末追加 SQL，禁止覆盖已有内容。

---

## 2026-11-30 14:48 | 创建新闻表 xu_news

```sql
create table if not exists public.xu_news (
  id bigint generated always as identity primary key,
  xu_title text not null,
  xu_summary text not null,
  xu_category text not null,
  xu_source text not null,
  xu_author text not null,
  xu_is_top boolean not null default false,
  xu_views integer not null default 0,
  xu_published_at timestamptz not null default now(),
  xu_created_at timestamptz not null default now()
);

comment on table public.xu_news is '新闻列表数据表';
comment on column public.xu_news.xu_title is '新闻标题';
comment on column public.xu_news.xu_summary is '新闻摘要';
comment on column public.xu_news.xu_category is '新闻分类';
comment on column public.xu_news.xu_source is '来源媒体';
comment on column public.xu_news.xu_author is '作者/编辑';
comment on column public.xu_news.xu_is_top is '是否置顶';
comment on column public.xu_news.xu_views is '阅读量';
comment on column public.xu_news.xu_published_at is '发布时间';
comment on column public.xu_news.xu_created_at is '入库时间';

create index if not exists xu_news_published_at_idx on public.xu_news (xu_published_at desc);
create index if not exists xu_news_category_idx on public.xu_news (xu_category);

alter table public.xu_news enable row level security;

create policy "xu_news_public_read" on public.xu_news
  for select
  to anon, authenticated
  using (true);

grant select on public.xu_news to anon, authenticated;
```

---

## 2026-11-30 14:50 | 插入 20 条新闻测试数据

```sql
insert into public.xu_news (xu_title, xu_summary, xu_category, xu_source, xu_author, xu_is_top, xu_views, xu_published_at) values
('国产大模型发布多模态新版本，长视频理解能力提升', '新版本在视频问答、文档解析与代码生成三项基准测试中刷新纪录，并同步开放企业接口。', '科技', '新华网', '李明', true, 12800, '2026-11-30 09:20:00+08'),
('我国首条光子芯片中试线投产，算力能耗降低四成', '中试线面向光计算芯片提供流片与封装服务，首批产品将用于数据中心互联场景。', '科技', '人民日报', '王珊', false, 9800, '2026-11-29 15:40:00+08'),
('6G 技术研发进入关键阶段，多地启动外场试验', '试验重点验证太赫兹通信与智能超表面技术，为下一步标准制定积累实测数据。', '科技', '央视新闻', '张弛', false, 7600, '2026-11-28 10:05:00+08'),
('开源社区发布新一代数据库工具链，兼容国产操作系统', '工具链覆盖迁移评估、性能诊断与容灾演练，已有多家金融机构参与内测。', '科技', '36氪', '陈默', false, 5400, '2026-11-27 18:12:00+08'),
('前三季度高技术制造业增加值同比增长 9.2%', '装备制造与电子信息产业贡献突出，工业投资结构持续优化。', '财经', '经济日报', '刘畅', true, 8900, '2026-11-30 08:30:00+08'),
('央行开展 5000 亿元中期借贷便利操作，利率保持不变', '操作期限为一年，旨在保持银行体系流动性合理充裕，稳定市场预期。', '财经', '上海证券报', '赵敏', false, 6700, '2026-11-29 09:00:00+08'),
('新能源汽车出口连续六个月保持两位数增长', '海外市场需求回暖，多家车企加快布局本地化生产与售后网络。', '财经', '第一财经', '周航', false, 7200, '2026-11-28 16:20:00+08'),
('国家图书馆推出古籍数字化平台，首批开放两万册', '平台支持全文检索与高清影像比对，读者可在线查阅宋元明清珍本。', '文化', '光明日报', '孙悦', false, 4600, '2026-11-30 10:15:00+08'),
('冬季演出季启幕，百余台剧目将在全国巡演', '演出涵盖话剧、舞剧、戏曲与音乐会，多地剧院推出惠民票价。', '文化', '中国新闻网', '林深', false, 3200, '2026-11-29 20:40:00+08'),
('考古新发现：殷墟遗址出土一批商代青铜礼器', '新出土器物保存较为完整，为研究商代礼制与铸造工艺提供重要材料。', '文化', '新华社', '郑言', false, 5100, '2026-11-27 11:30:00+08'),
('全国青少年足球联赛落幕，校园球队首夺冠军', '决赛通过点球大战决出胜负，赛事共吸引三百余支队伍报名参赛。', '体育', '中国体育报', '高原', false, 6100, '2026-11-30 11:00:00+08'),
('短道速滑世界杯分站赛收官，中国队收获两金', '年轻选手在接力项目中表现稳定，为下阶段备战积累信心。', '体育', '央视体育', '韩冰', true, 8300, '2026-11-29 22:10:00+08'),
('城市马拉松周末开跑，三万名跑者参与', '赛事设置全程、半程与健康跑三个项目，沿线设置二十个补给点。', '体育', '澎湃新闻', '吴桐', false, 2900, '2026-11-28 07:45:00+08'),
('教育部发布中小学人工智能课程指南', '指南明确分学段教学目标，强调实践体验与数据安全教育。', '教育', '中国教育报', '何静', false, 7700, '2026-11-30 09:45:00+08'),
('多所高校试点本研贯通培养，课程互选学分互认', '试点聚焦基础学科与关键领域，建立导师组联合指导机制。', '教育', '人民网', '徐立', false, 4300, '2026-11-29 14:05:00+08'),
('职业教育产教融合项目新增 200 个实训基地', '基地由院校与龙头企业共建，重点服务先进制造与现代服务业。', '教育', '中国青年报', '马骁', false, 3500, '2026-11-27 09:20:00+08'),
('联合国气候大会就适应资金安排达成初步共识', '各方同意加强资金透明度与项目跟踪，具体额度将在后续会议确认。', '国际', '新华社', '沈川', false, 5600, '2026-11-30 06:30:00+08'),
('多国科研机构联合发布深海生态调查报告', '报告基于三年科考数据，提出建立深海保护区网络的建议。', '国际', '环球时报', '罗晨', false, 2700, '2026-11-28 13:50:00+08'),
('全国多地启动冬季供暖保障专项检查', '检查覆盖热源厂、管网与居民小区，重点排查老旧设备安全隐患。', '社会', '央视新闻', '于洋', false, 3900, '2026-11-30 07:10:00+08'),
('社区食堂扩容提质，覆盖老年助餐点超五千个', '多地通过政府补贴与社会力量参与，提升助餐服务可及性与餐品质量。', '社会', '澎湃新闻', '蒋宁', false, 3400, '2026-11-29 12:25:00+08');
```

**执行结果**：表 `public.xu_news` 创建成功，插入 20 条数据，`select count(*)` 返回 `20`。
