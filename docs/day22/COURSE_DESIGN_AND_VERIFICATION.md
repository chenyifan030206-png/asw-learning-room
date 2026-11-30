# D22 教学设计与验证
基线 a8e711c60e51540e2d889966ff97b6ca77dfba2e。依据正式课程规范D22，D21物理模型及学员反馈：标记固定距离与速度关系，未明确疑问、未证明本地运行。对话承担详细理论、需求工程与设计推导；网页只承载代码文件、执行链、独立预期、演示和记录。无形式化答题。D22产物SRS v0.1、24个独立场景与初版追踪矩阵、候选功能判定参考。阈值5–30m/s、100ms、20ms是教学暂定，非量产，D23–25复核。取消/制动优先，未来/过期时间、目标状态区分；输出不含有效控制请求。D21 motion.py原样复用，不创建正式主工程；D24初始化。D22云文件与本地键独立，旧记录不写。资料：
- NASA · 好需求检查清单 · https://www.nasa.gov/reference/system-engineering-handbook-appendix/ · 清晰、可验证、无冲突、追踪
- VDA QMC · Automotive SPICE 正式出版页 · https://vda-qmc.de/en/automotive-spice/automotive-spice-veroeffentlichungen/ · 汽车软件需求分析及验证过程
- NASA · Software Test Procedures · https://swehb.nasa.gov/spaces/7150/pages/16449688/SWE-114%2B-%2BSoftware%2BTest%2BProcedures · 独立预期、边界和需求追踪
- ASTQB · 黑盒测试方法 · https://astqb.org/4-2-black-box-test-techniques/ · 边界值与决策表
CI：D20/D21回归，D22真实浏览器24个JSON独立预期、ZIP与源码逐字对账、批注/个人副本/模拟私人同步；Python test_gate含24行与额外非法类型，demo两边界。实际结果以CI为准，学员本地和真实私人云未验收。JSON不支持NaN故Python额外非有限测试。Python时间戳类型严格int，JS JSON数字不区分整数浮点写法，跨语言对账限定合法JSON整数时间戳及列出的场景。