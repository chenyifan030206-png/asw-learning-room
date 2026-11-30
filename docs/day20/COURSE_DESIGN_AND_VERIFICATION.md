# D20 教学设计与验收记录

基线：main 8097f966101e0591e7bfc3afcddf9c702c32f1ed；采用 docs/PROJECT_BASED_CURRICULUM_V2.md 第1、3、4、5、6、7节；D20未实现ACC控制软件。新站 project-lab/ 为独立入口，与旧站JS、CSS、课程ID和个人数据无共享写入。D21–84路线由正式规范65行直接生成，D20唯一实际制作课程。D25最小Python闭环、D31真实C++最小切片、D55 SIL v0.1为关键节点。D24创建主工程，今日不创建虚假空工程。

## 设计与教学
目标：独立解释ACC与AEB边界、运行域、非目标、输入输出和三类故障，形成project brief。对话讲授原理、架构思考；网页仅短工单、P01–08草案、S01–08预期分类、Q01–06、参考文档、证据及路线。参考方案默认折叠；个人先写后看。D20选择文档而非代码是依照日程；不把浏览器情景分类冒充控制器仿真。D20环境预检为补充，实际完整工具链D24验证。

## 资料
2026-11-30：NHTSA https://www.nhtsa.gov/vehicle-safety/driver-assistance-technologies （ACC辅助纵向、AEB独立功能，驾驶责任）；Bosch https://www.bosch-mobility.com/en/solutions/assistance-systems/adaptive-cruise-control/ （定速与跟车需求）；Autoware https://docs.autoware.org/main/design/autoware-architecture-v1/components/control/ （通用控制命令与车辆适配分离，不等同本项目ACC）。PRIMM、逐步撤除支架、主动提取来自正式V2规范T01–04。D20候选运行域5–30m/s仅仿真教学假设，D21–23继续验证并批准，不作为行业参数。

## 交付与测试
index.html、style.css、app.js、data.js、project-brief-template.md、project-brief-reference.md。静态站无服务器、无凭据、无外部CDN；localStorage键mini-adas-project-lab:v1:d20；个人记录JSON导出/确认替换导入，个人文件副本和选区批注仅保存在本地。新站不复用旧站云同步：未实现跨设备自动同步，使用JSON备份；旧站不变。文件导出为Markdown而非虚构工程ZIP；D24后再按commit提供真实项目快照和FUNCTION_GUIDE。

真实Chromium工作流验证P表单持久化、参考锁、选区批注、S/Q评分、搜索65行、证据备份恢复、文本安全和移动端宽度。预期S01–08：CRUISE、FOLLOW、PREDICT、WITHDRAW、RESET、WITHDRAW、INACTIVE、WITHDRAW；Q01–06索引0,1,2,1,2,0；这些是独立教学契约，不是程序控制行为。CI状态以PR实际结果为准；学员本地环境预检、独立任务与审查尚未执行。发布需要确认PR检查和Pages部署，不宣称真实C++验收。

## V2.1 初学者导学重构（2026-11-30）
用户明确反馈此前工单式起始难以独立完成。保持D20目标与D21–84路线，改为8节完整讲解（L01–08）、具体例子、可展开自测、逐节疑问、已读进度、先示范后P01–08跟做。约70%时间讲授只是建议；不再要求零基础先独立设计。学习说明书guide.html与LEARNING_GUIDE.md、反馈导出随站。原KEY与v1备份格式保留，仅新增lessonIndex/readLessons/lessonNotes；旧数据缺字段用默认值。在线题目与ID、个人副本、批注、记录及旧站不改。D20无真实代码，预检不替代编译。回归增加首屏、教学顺序、旧备份兼容、疑问保存、说明书移动端检查。
## V2.2 连续讲授
8节连续阅读，同一两车场景串联；教师章程直接展示；原P/S/Q移到选做归档。右栏正文划线、提问、建议；独立私人文件project-lab-d20.json，2秒防抖自动同步，授权由用户自行完成。CI使用模拟GitHub API，不写真实私有仓库，不宣称真实授权已完成。原本地KEY、历史数据和旧站records.json不变。

## V2.3 课堂演示与兼容补强
以已发布V2.2为基线，保持readingMarks锚点及现有云端mini-adas-d20-v1格式，新增四项非计分交互演示（车距、valid、异常、执行链）；明确旧题为选学。复用旧站已有专用授权须本人点击，2秒防抖、45秒重试；实际API授权由本人完成。保留原记录文件和历史版本。真实Chromium与模拟API回归，不触及真实用户私有仓库。