"""在当前目录执行 python demo.py --case T07；默认T01。"""
import argparse
import json
from pathlib import Path
from gate import decide

def main():
    # __file__是当前脚本路径；with_name更换末尾文件名，避免依赖终端当前目录。
    path = Path(__file__).with_name("cases.json")
    cases = json.loads(path.read_text(encoding="utf-8"))
    parser = argparse.ArgumentParser(description="D22 候选行为验证")
    parser.add_argument("--case", choices=[c["id"] for c in cases], default="T01")
    args = parser.parse_args()
    for case in cases:
        if case["id"] == args.case:
            # **把字典的键和值展开为同名关键字参数，不是乘方运算。
            mode, reason = decide(**case["input"])
            print(f'{case["id"]} {case["title"]}')
            print(f'expected={case["expected"]}')
            print(f'actual={[mode, reason]}')
            print("PASS" if [mode, reason] == case["expected"] else "FAIL")
            return 0 if [mode, reason] == case["expected"] else 1

if __name__ == "__main__":
    raise SystemExit(main())
