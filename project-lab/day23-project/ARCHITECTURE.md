# D23 架构、接口与ADR-001（教学设计基线）

## 静态视图
d23_demo.py（组合根与虚拟调度）依赖 contracts、adapters、application；application 依赖 contracts.Decision、gate.decide；gate 依赖 motion.finite。adapters不依赖gate/application；core不读取文件、不打印、不依赖外部通信。contracts定义输入快照/输出候选。测试是独立调用者。D22 gate.py/motion.py/SRS.md原样继承。
```mermaid
flowchart TD
  demo[d23_demo.py] --> app[application.run_once]
  demo --> adapters[MemoryInput / MemoryOutput]
  demo --> contracts[InputFrame]
  app --> gate[gate.decide]
  app --> result[Decision]
  gate --> motion[motion.finite]
```
图中箭头表示代码依赖/调用入口，不是车辆物理反馈。

## 动态视图（虚拟调度）
调度方提供now_ms=1000、1020...1140；不是sleep、实时墙钟或实测20ms执行时长。每次run_once: source.read()→显式字段映射→gate.decide()→Decision→sink.write()→return。所有成功调用只读一帧、写一次。source耗尽抛EOFError，不造健康无目标；sink失败向调用者传播，不假装已发布或自动重试。没有事务回滚；输入可能已消费。I/O失效处理D48/D60设计。
## 接口契约
InputFrame为frozen dataclass（普通赋值受限，不是深度不可变或线程安全保证）；原始字段object，运行校验由gate承担。active/cancel/brake为bool，ego_mps为m/s，healthy为bool，target_state为ABSENT/PRESENT/MISSING，sample_ms为同一虚拟时钟整数毫秒，gap_m为m或None，estimate_usable为bool；合法性、优先级、边界按SRS R01–07。now_ms为调用方提供；MISSING使用最后有效测量时间；ABSENT使用明确无目标报告时间。Decision: now_ms原样回显（非法输入可回显非法时间，不能当合法时钟），mode/reason为候选判定，**没有request_valid和加速度**。read()→InputFrame；write(Decision)→None；适配器契约假定返回正确帧类型，结构错误由调用者发现，不承诺任意对象可恢复。
## 所有权与生命周期
demo创建输入/输出对象一次；输入持有tuple和游标；输出持有list，records返回tuple快照；InputFrame/Decision在周期中传递，不修改旧值；run_once局部变量每调用建立，gate无跨帧状态。active/estimate_usable来自构造上游，未实现锁存、KF和目标ID生命周期。未来plant拥有真值，估计器拥有x/P，控制器拥有积分，状态机拥有模式，调度器拥有时间；这些尚未实现。
## ADR-001
选择最小函数编排+数据类+可替换read/write适配器。备选：全写main（短但I/O和业务难分离）、完整类层次/框架（现阶段复杂度高）。好处：替换输入输出无需改gate，行为回归保留，独立验证读写次数；代价：多三个小文件、需维护契约。未使用Protocol/ABC、异步、线程、真实RTE；D24创建主项目再根据实际需求演进。
## 追踪
R01–07→gate.decide（原样）→原24个case；A01一次读写→test_d22_regression/test_sequence；A02独立虚拟时间及所有权→test_sequence/test_snapshot_and_ownership；A03替换适配器→test_replace_adapter_and_order；A04失败传播→test_sequence/test_sink_failure；A05跨目录运行→test_cli_from_other_directory。架构参考不等于ACC闭环、量产或ASPICE合规。D25才建立Python最小闭环。