"""D21 纵向运动学教学参考：SI单位，不连接车辆，不实现控制器。"""
import math

def finite(value, name):
    """转成浮点数并拒绝NaN/Inf；失败直接抛出ValueError。"""
    try:
        number = float(value)
    except (TypeError, ValueError) as exc:
        raise ValueError(f"{name}必须是数字") from exc
    if not math.isfinite(number):
        raise ValueError(f"{name}必须是有限值")
    return number

def nonnegative(value, name):
    """仅用于本课不倒车的速度、距离参数；净间距允许非正。"""
    number = finite(value, name)
    if number < 0:
        raise ValueError(f"{name}不得为负")
    return number

def kmh_to_mps(speed_kmh):
    """km/h转换为m/s；本教学运行域不包含倒车。"""
    return nonnegative(speed_kmh, "speed_kmh") / 3.6

def relative_speed(ego_mps, lead_mps):
    """前车减本车；负数表示净间距正在缩小。"""
    ego = nonnegative(ego_mps, "ego_mps")
    lead = nonnegative(lead_mps, "lead_mps")
    return lead - ego

def reference_gap(ego_mps, d0_m, headway_s):
    """恒定时距参考距离：教学目标，不是安全保证。"""
    ego = nonnegative(ego_mps, "ego_mps")
    d0 = nonnegative(d0_m, "d0_m")
    h = nonnegative(headway_s, "headway_s")
    return finite(d0 + h * ego, "reference_gap")

def time_headway(gap_m, ego_mps):
    """实际净时距；本车静止或净间距为负时不适用。"""
    gap = finite(gap_m, "gap_m")
    ego = nonnegative(ego_mps, "ego_mps")
    if ego == 0 or gap < 0:
        return None
    return finite(gap / ego, "time_headway")

def ttc(gap_m, rel_mps):
    """恒速同路径假设；接触/重叠返回0，非接近返回None。"""
    gap = finite(gap_m, "gap_m")
    rel = finite(rel_mps, "rel_mps")
    if gap <= 0:
        return 0.0
    if rel >= 0:
        return None
    return finite(gap / (-rel), "ttc")

def step_vehicle(x_m, v_mps, a_mps2, dt_s):
    """单步恒加速度；先使用旧速度计算位移，再返回新状态。
    区间内若跨越停车点则拒绝；停车事件将在后续plant中处理。
    """
    x = finite(x_m, "x_m")
    v = nonnegative(v_mps, "v_mps")
    a = finite(a_mps2, "a_mps2")
    dt = finite(dt_s, "dt_s")
    if dt <= 0:
        raise ValueError("dt必须大于0")
    next_v = finite(v + a * dt, "next_v")
    if next_v < 0:
        raise ValueError("步长内跨越停车点：本课不模拟倒车")
    next_x = finite(x + v * dt + 0.5 * a * dt * dt, "next_x")
    return next_x, next_v
