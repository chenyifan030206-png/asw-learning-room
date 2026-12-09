"""D24：检查Python、工程文件及PATH，不安装软件。"""
import argparse
import shutil
import sys
from pathlib import Path

PROJECT_DIR = Path(__file__).resolve().parent

def main():
    parser = argparse.ArgumentParser(description="Mini-ADAS 环境预检")
    parser.parse_args()
    print("python:", sys.version.split()[0])
    print("executable:", sys.executable)
    print("cwd:", Path.cwd())
    print("project:", PROJECT_DIR)
    required = ("d23_demo.py", "scenarios.json", "gate.py", "c_probe.c")
    missing = [name for name in required if not (PROJECT_DIR / name).is_file()]
    for tool in ("git", "cmake", "gcc", "g++", "clang", "cl"):
        print(tool + ":", shutil.which(tool) or "NOT_FOUND_ON_PATH")
    # 找到编译器不代表编译通过；另行编译并运行c_probe.c。
    if sys.version_info < (3, 10) or missing:
        print("FAIL: Python >= 3.10 required; missing:", missing)
        return 1
    print("PYTHON_AND_FILES_OK (C compilation and Git not tested here)")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
