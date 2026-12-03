# D23 教学设计及验证
基线 fd36a3580cc6dcb6a162f6ef9f22a0eb773fc898。D22反馈为空，未推断薄弱项或本地完成。按正式D23及第12–13节：对话详讲架构，网页代码与演示。保留D22 gate/motion/SRS原样，24条独立预期，新增8帧虚拟时间序列及架构接口/ADR。D24才建主工程；D25才Python闭环。采用冻结数据类、两个内存适配器和无状态run_once，避免空壳模块。D23唯一入口d23_demo.py，ZIP固定根目录D23-architecture-reference，README含路径搜索、Test-Path、父目录与项目目录命令，真实Linux CI跨目录验证；未实测用户Windows。虚拟20ms不是墙钟实时，外部active/estimate_usable为构造，不实现恢复锁存或KF。未声称发布有效控制请求。资料：
- Parnas 1972 · https://doi.org/10.1145/361598.361623 · 模块化及信息隐藏
- VDA QMC · https://vda-qmc.de/en/automotive-spice/automotive-spice-veroeffentlichungen/ · SWE.2架构与接口过程
- Cockburn · https://alistair.cockburn.us/hexagonal-architecture · 端口与适配器思想
- AUTOSAR Classic · https://www.autosar.org/standards/classic-platform/ · 应用与RTE/BSW分离
- Python dataclasses · https://docs.python.org/3/library/dataclasses.html · frozen数据类
验证：D20–D22回归；D23真实Python架构测试、24案例+8帧、适配器替换、读写失败与跨目录CLI；Chromium全部32案例及序列演示、ZIP逐字核验、批注/个人副本和模拟私人同步。实际结果以CI为准，真实私人仓库未写，个人本地未验收。

## D23 V2 逐行代码词典（2026-12-03）
7个Python源文件每个物理行逐一人工编写中文解释，空行说明结构作用；scenarios.json按实际案例ID、字段值、预期及需求编号生成具体解释。只绑定原始源码；源码文本完全保留，行号由CSS伪元素实现，解释在独立dialog中默认隐藏。支持点击、键盘、关闭与选区划线互不冲突；保留存储键、个人副本、ZIP及私人同步。CI逐行检查、逐文件首尾弹窗、跨行选区偏移、移动端和原有D20–23回归。不改Python原始文件。


## V3 单栏代码阅读器
增加文件标签、Python/JSON词法颜色、缩进参考线、Tab宽度4及自动折行；无横向源码滚动。移除可见个人副本编辑器，原状态键、历史副本字段、备份与同步语义保留。测试覆盖多宽度各源码完整显示、文本对账、跨着色节点划线、逐行弹窗和历史副本保留。原始Python和ZIP不改。
