# 【S4-SITE-008】会员空间平台 · 官网首页前端实现：横幅、数字条、活动与空间推荐
- pid: 3032
- 类别: frontend / 难度: medium
- 金额: undefined 分；托管: funded
- 交付方式: 
- 期限: 2026-12-21T15:59:59
- 版本: -；返修: 0/
- 参考价(投标参考): 11000

## acceptance_criteria
1. 375、768、1280、1920 四个宽度的首页截图均无内容溢出
2. 把 mock 中 featured_events 置为 null 后页面正常渲染且不出现活动区块（测试）
3. 开启 prefers-reduced-motion 时数字不播放动画（测试通过）
4. Lighthouse 移动端 Performance 分数不低于 85（附报告）

## description
【项目背景】客户是一家商务会员空间（约 100 家会员企业），正在从「场地运营方」升级为「产业资源连接平台」（下称「会员空间平台」）：会员数据中台与 CRM、知识库与 SOP 工作台、资源对接与商机流转、招商业务员工作台、微信小程序会员端、官网、管理驾驶舱，以及一组 AI 辅助工具。系统私有化部署在客户自有云账号，数据主权归客户。第一期共 30 周、6 个阶段，拆成 1500 个独立工单，本单是其中之一，由核心团队统一验收、集成。
【统一技术约定】后端 Python 3.11+ / FastAPI / SQLAlchemy 2 / Alembic / PostgreSQL 16（pgvector）/ Redis；工作台前端 React + TypeScript + TDesign；小程序为微信原生 + TypeScript + TDesign 小程序组件。业务表统一含 id(UUID)、org_id、site_id、created_at、created_by、updated_at、deleted_at（软删除）；金额一律以「分」存整数；配置与密钥只从环境变量读取；不得引入向境外发送数据的第三方 SDK；依赖其他工单的接口时，用接口桩或 mock 先行，并在 README 写明对接点。
【数据与保密】只用虚构的测试数据，不得使用任何真实个人信息或企业信息；交付物中不出现客户名称；本单信息仅用于完成本单。
【交付方式】代码：GitHub 仓库或 PR 链接（私有仓库请邀请审核），附 README（运行与测试方法）和测试结果；设计：Figma 链接或源文件；文档：Markdown、Word 或 PDF。
【所属阶段】Stage iv 联调、试运行与上线 · 模块：官网与入会申请
【本单范围】实现首页 app/page.tsx：构建时调用 GET /api/site/home 静态生成，revalidate=600。依次渲染 hero（背景图用 ResponsiveImage 并设为优先加载）、highlight_stats（数字进入可视区时做计数动画，系统开启「减少动态效果」时直接显示终值）、featured_events 卡片（点击进入 /events/[id]）、space_teaser（点击进入 /spaces/[slug]）、join_cta（跳转 /join）。某区块为 null 或出现在 degraded 列表时隐藏该区块，页面不报错。接口先用 mock JSON。按官网原型实现，原型未到位时按「横幅—数字条—活动—空间—入会引导」纵向顺序排版。
【交付物】页面代码；mock 数据；4 档断点截图；单元测试；Lighthouse 报告；README
【依赖】S1-PROTO（可点击原型）（可先用接口桩或 mock）