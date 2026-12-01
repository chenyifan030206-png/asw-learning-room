"""唯一入口：python d23_demo.py --case sequence 或 --case T07。"""
import argparse
import json
from pathlib import Path
from contracts import InputFrame
from adapters import MemoryInput, MemoryOutput
from application import run_once

PROJECT_DIR = Path(__file__).resolve().parent

def load_scenarios():
    path = PROJECT_DIR / "scenarios.json"
    if not path.is_file():
        raise FileNotFoundError(f"找不到 {path}，请完整解压D23参考包")
    return json.loads(path.read_text(encoding="utf-8"))

def prepare(rows):
    """适配原始JSON记录：拆开调度时间与传感器帧。"""
    frames, times = [], []
    for row in rows:
        raw = dict(row["input"])  # 复制，不能修改原始测试数据。
        times.append(raw.pop("now_ms"))
        frames.append(InputFrame(**raw))
    return frames, times

def main():
    data = load_scenarios()
    parser = argparse.ArgumentParser(description="D23 ACC架构参考")
    parser.add_argument("--case", choices=["sequence"] + [c["id"] for c in data["cases"]],
                        default="sequence", help="连续8帧或D22独立案例ID")
    args = parser.parse_args()
    rows = data["sequence"] if args.case == "sequence" else [
        c for c in data["cases"] if c["id"] == args.case]
    frames, times = prepare(rows)
    # 对象只创建一次；每个周期复用同一读写端。
    source, sink = MemoryInput(frames), MemoryOutput()
    passed = True
    for row, now_ms in zip(rows, times):
        result = run_once(now_ms, source, sink)
        actual = [result.mode, result.reason]
        ok = actual == row["expected"]
        passed = passed and ok
        print(f'{row["id"]} now={now_ms} mode={result.mode} reason={result.reason} '
              f'{"PASS" if ok else "FAIL"}')
    print(f"read={source.consumed} write={len(sink.records)}")
    return 0 if passed else 1

if __name__ == "__main__":
    raise SystemExit(main())
