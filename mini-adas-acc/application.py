"""应用编排：每次调用读取一帧，判定一次，写入一次。"""
from contracts import Decision
from gate import decide

def run_once(now_ms, source, sink):
    # source/read 与 sink/write 是约定接口，不绑定具体适配器类型。
    frame = source.read()

    # 显式映射字段；现在时刻由调用方提供，而非来自传感器。
    mode, reason = decide(
        active=frame.active, cancel=frame.cancel, brake=frame.brake,
        ego_mps=frame.ego_mps, healthy=frame.healthy,
        target_state=frame.target_state, now_ms=now_ms,
        sample_ms=frame.sample_ms, gap_m=frame.gap_m,
        estimate_usable=frame.estimate_usable,
    )

    # 先生成候选判定，再交给输出端；不发布任何实际加速度。
    result = Decision(now_ms, mode, reason)
    sink.write(result)
    return result
