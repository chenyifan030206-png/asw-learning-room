# D21 教学设计和验证
基线 37babdb404587946202c03a1bedb626fed8be5a7，依据 PROJECT_BASED_CURRICULUM_V2.md D21及第10–11节。D20阅读状态未核实，不替用户记录完成。D21采用D20演示25/20 m/s和50 m；另有教学d0=5 m、Th=1.8 s、dt=.02 s。单车道同路径，以保险杠定义净距。先观察→坐标和单位→相对速度→离散时间→参考距离→净时距/TTC→相对加速度→函数职责→调用链→真实本地示例；没有重复评分题。核心成果 PHYSICAL_MODEL.md。D24建主项目，本课参考模块非正式控制器。资料核对2026-11-30：
- OpenStax · 一维恒加速度运动 · https://openstax.org/books/university-physics-volume-1/pages/3-4-motion-with-constant-acceleration · 支持运动学方程及恒加速度假设
- SUMO · Car-Following Models · https://sumo.dlr.de/docs/Car-Following-Models.html · 区分minGap和期望时距tau，具体模型实现不同
- FHWA · Surrogate Safety Measures · https://www.fhwa.dot.gov/publications/research/safety/03050/02.cfm · TTC基于当前位置、当前速度和路径假设
- Autoware · PID Longitudinal Controller · https://autowarefoundation.github.io/autoware_universe/latest/control/autoware_pid_longitudinal_controller/ · 真实开源控制请求与车辆接口的分离；本课不复制其控制器
D21独立本地键和云文件project-lab-d21.json，沿用D20同步脚本，D20 meta键及kind不变，D21 meta独立，授权共享；不访问真实私人仓库。原文及源码选区批注、个人副本、问题与建议、备份。浏览器采用JS演示；真实Python标准库单元测试由CI执行；学员本地未验证。ZIP由原始文本生成并在浏览器测试中逐字核对。参考值：默认v_rel=-5，d_ref=50，h=2，TTC=10，下一帧49.9004；前车同速TTC=None，下一帧50.0004；前车减速2秒36m。拒绝dt≤0、非有限数和跨停车点，不声称碰撞避免或实际车载安全。