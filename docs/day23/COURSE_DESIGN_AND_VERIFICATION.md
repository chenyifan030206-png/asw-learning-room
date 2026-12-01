# D23 教学设计及验证
基线 fd36a3580cc6dcb6a162f6ef9f22a0eb773fc898。D22反馈为空，未推断薄弱项或本地完成。按正式D23及第12–13节：对话详讲架构，网页代码与演示。保留D22 gate/motion/SRS原样，24条独立预期，新增8帧虚拟时间序列及架构接口/ADR。D24才建主工程；D25才Python闭环。采用冻结数据类、两个内存适配器和无状态run_once，避免空壳模块。D23唯一入口d23_demo.py，ZIP固定根目录D23-architecture-reference，README含路径搜索、Test-Path、父目录与项目目录命令，真实Linux CI跨目录验证；未实测用户Windows。虚拟20ms不是墙钟实时，外部active/estimate_usable为构造，不实现恢复锁存或KF。未声称发布有效控制请求。资料：
- Parnas 1972 · https://doi.org/10.1145/361598.361623 · 模块化及信息隐藏
- VDA QMC · https://vda-qmc.de/en/automotive-spice/automotive-spice-veroeffentlichungen/ · SWE.2架构与接口过程
- Cockburn · https://alistair.cockburn.us/hexagonal-architecture · 端口与适配器思想
- AUTOSAR Classic · https://www.autosar.org/standards/classic-platform/ · 应用与RTE/BSW分离
- Python dataclasses · https://docs.python.org/3/library/dataclasses.html · frozen数据类
验证：D20–D22回归；D23真实Python架构测试、24案例+8帧、适配器替换、读写失败与跨目录CLI；Chromium全部32案例及序列演示、ZIP逐字核验、批注/个人副本和模拟私人同步。实际结果以CI为准，真实私人仓库未写，个人本地未验收。