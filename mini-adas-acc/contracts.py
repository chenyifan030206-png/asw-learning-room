"""D23：模块间的数据契约。类型提示不负责运行时校验。"""
from dataclasses import dataclass

@dataclass(frozen=True)
class InputFrame:
    # 原始信号可能非法；object表示尚未验证，不能冒充已检查的float/bool。
    active: object
    cancel: object
    brake: object
    ego_mps: object
    healthy: object
    target_state: object
    sample_ms: object
    gap_m: object = None
    estimate_usable: object = False

@dataclass(frozen=True)
class Decision:
    # now_ms是调用方提供的虚拟时间，不是实测执行时长。
    now_ms: object
    mode: str
    reason: str
