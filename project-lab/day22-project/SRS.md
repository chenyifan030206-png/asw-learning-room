# D22 SRS v0.1 · 教学参考基线（待D23/D24项目评审）

范围：单车道、纵向、个人仿真，D21的净间距/相对速度/单位定义不变。输出仅候选模式和原因，尚无控制器或状态机；假定active由上游给出，退出锁存、恢复、目标ID生命周期留D36/D44–48。20 ms是虚拟控制周期候选，不是本函数的实测耗时；5–30 m/s和100 ms为教师暂定参数，待后续验证。短时预测需要可信估计，不保证实际控制。d0=5 m、Th=1.8 s沿D21候选值，D41设计控制，D52冻结性能判据。未定义的真实安全/性能阈值不得声称验收。

## R01 驾驶员取消
合法布尔输入且cancel=true时，本次调用返回WITHDRAW/CANCEL；优先于制动及后续判断。

## R02 驾驶员制动覆盖
未取消且brake=true时，本次调用返回WITHDRAW/BRAKE；优先于功能激活与后续判断。

## R03 功能未激活
未取消、未制动且active=false时，返回INACTIVE/NOT_ACTIVE。

## R04 运行域和健康状态
其余情况下，仅有限数值5≤ego_mps≤30且healthy=true才继续；否则WITHDRAW/SPEED或WITHDRAW/SENSOR。5–30是教学暂定的每周期运行域，不仅是激活条件。

## R05 时效与输入契约
同一仿真单调时基的整数毫秒now_ms、sample_ms须在0…2^53−1且0≤now_ms−sample_ms≤100；非法时间戳返回WITHDRAW/TIME，超100返回WITHDRAW/STALE。100ms为教学暂定值，非标准；健康无目标使用明确无目标报告的时间戳，PRESENT用当前测量时间，MISSING用最后可用测量时间。

## R06 健康、及时的目标状态
前序条件通过：ABSENT→CRUISE/NO_TARGET；PRESENT且有限gap_m>0→FOLLOW/TARGET；PRESENT且非法/非正间距→WITHDRAW/GAP；MISSING且estimate_usable=true→PREDICT/SHORT_MISSING，否则WITHDRAW/NO_ESTIMATE；未知状态→WITHDRAW/TARGET_STATE。estimate_usable由上游保证同一轨迹与估计可信，D36才实现。

## R07 输入与输出语义
active/cancel/brake必须是布尔，错误→WITHDRAW/FLAGS（输入契约检查先于正常优先级）；healthy/estimate_usable只有精确布尔true才接受。输出仅是候选模式及原因，不是控制加速度、request_valid或完整状态机；仅在后续控制与约束验证后才可发布有效请求。

优先级：输入布尔契约→取消→制动→未激活→运行域→健康→时间戳→过期→目标状态。每次调用返回一个结果。真实周期调度、退出时限、加速度/jerk、状态恢复、诊断编码及端到端验证留后续课。SRS与测试矩阵独立预期见cases.json；测试程序执行后才有实测。
