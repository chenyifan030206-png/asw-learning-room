"""D22：候选功能判定，教学纯函数；不是完整ACC状态机或有效控制输出。"""
from motion import finite

# 这些是已写入教学需求的临时参数，不是实车标定或标准阈值。
MIN_SPEED_MPS = 5.0
MAX_SPEED_MPS = 30.0
MAX_AGE_MS = 100
MAX_EXACT_MS = 2 ** 53 - 1

def valid_number(value):
    """只接收普通int/float；拒绝布尔、字符串和非有限数。返回bool。"""
    if type(value) not in (int, float):
        return False
    try:
        finite(value, "signal")
    except (ValueError, OverflowError):
        return False
    return True

def valid_timestamp(value):
    """整数毫秒，范围限制为Python/JavaScript均可精确表示的非负整数。"""
    return type(value) is int and 0 <= value <= MAX_EXACT_MS

def decide(active, cancel, brake, ego_mps, healthy, target_state,
           now_ms, sample_ms, gap_m=None, estimate_usable=False):
    """返回(mode, reason)，本函数不拥有跨周期状态，不输出加速度。

    sample_ms含义随目标状态而定：ABSENT为无目标报告时间；
    PRESENT为当前测量时间；MISSING为最后可用测量时间。
    estimate_usable由上游负责确认同一目标与估计可信度。
    """
    # R07：结构契约先于正常行为。is与type用于严格布尔类型判定。
    if type(active) is not bool or type(cancel) is not bool or type(brake) is not bool:
        return "WITHDRAW", "FLAGS"
    # R01/R02：提前return，保证取消与制动不会被后面的跟车结果覆盖。
    if cancel:
        return "WITHDRAW", "CANCEL"
    if brake:
        return "WITHDRAW", "BRAKE"
    # R03：未激活不计算候选控制模式。
    if not active:
        return "INACTIVE", "NOT_ACTIVE"
    # R04：每周期检查本车运行域和传感器健康。
    if not valid_number(ego_mps) or not MIN_SPEED_MPS <= ego_mps <= MAX_SPEED_MPS:
        return "WITHDRAW", "SPEED"
    if healthy is not True:
        return "WITHDRAW", "SENSOR"
    # R05：先验证时钟，再计算年龄；未来时间不能当成新鲜数据。
    if not valid_timestamp(now_ms) or not valid_timestamp(sample_ms) or sample_ms > now_ms:
        return "WITHDRAW", "TIME"
    age_ms = now_ms - sample_ms
    if age_ms > MAX_AGE_MS:
        return "WITHDRAW", "STALE"
    # R06：明确无目标、测到目标和短时缺测具有不同语义。
    if target_state == "ABSENT":
        return "CRUISE", "NO_TARGET"
    if target_state == "PRESENT":
        if not valid_number(gap_m) or gap_m <= 0:
            return "WITHDRAW", "GAP"
        return "FOLLOW", "TARGET"
    if target_state == "MISSING":
        if estimate_usable is True:
            return "PREDICT", "SHORT_MISSING"
        return "WITHDRAW", "NO_ESTIMATE"
    return "WITHDRAW", "TARGET_STATE"
