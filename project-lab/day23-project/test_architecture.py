"""架构验证：独立行为预期 + 读写次数 + 生命周期 + 故障传播。"""
import unittest
import subprocess
import sys
import tempfile
import os
from pathlib import Path
from dataclasses import FrozenInstanceError
from contracts import InputFrame
from adapters import MemoryInput, MemoryOutput
from application import run_once
from d23_demo import prepare, load_scenarios

class ArchitectureTest(unittest.TestCase):
    def test_d22_regression(self):
        rows = load_scenarios()["cases"]
        self.assertEqual(len(rows), 24)
        for row in rows:
            with self.subTest(case=row["id"]):
                frames, times = prepare([row])
                source, sink = MemoryInput(frames), MemoryOutput()
                result = run_once(times[0], source, sink)
                self.assertEqual([result.mode, result.reason], row["expected"])
                self.assertEqual(source.consumed, 1)
                self.assertEqual(sink.records, (result,))

    def test_sequence(self):
        rows = load_scenarios()["sequence"]
        frames, times = prepare(rows)
        source, sink = MemoryInput(frames), MemoryOutput()
        for row, now in zip(rows, times):
            result = run_once(now, source, sink)
            self.assertEqual([result.mode, result.reason], row["expected"])
            self.assertEqual(result.now_ms, now)
        self.assertEqual(times, [1000,1020,1040,1060,1080,1100,1120,1140])
        self.assertEqual(source.consumed, 8)
        self.assertEqual(len(sink.records), 8)
        with self.assertRaises(EOFError):
            run_once(1160, source, sink)
        self.assertEqual(len(sink.records), 8)

    def test_snapshot_and_ownership(self):
        frames, times = prepare(load_scenarios()["sequence"])
        with self.assertRaises(FrozenInstanceError):
            frames[0].sample_ms = 0
        source, sink = MemoryInput(frames), MemoryOutput()
        run_once(times[0], source, sink)
        previous = sink.records
        run_once(times[1], source, sink)
        self.assertEqual(len(previous), 1)
        self.assertEqual(len(sink.records), 2)
        self.assertEqual(frames[0].sample_ms, 1000)

    def test_replace_adapter_and_order(self):
        frames, times = prepare(load_scenarios()["sequence"])
        events = []
        class OtherSource:
            def read(self):
                events.append("read")
                return frames[0]
        class OtherSink:
            def write(self, result):
                events.append(("write", result.mode))
        result = run_once(times[0], OtherSource(), OtherSink())
        self.assertEqual(events, ["read", ("write", "CRUISE")])
        self.assertEqual(result.reason, "NO_TARGET")

    def test_sink_failure(self):
        frames, times = prepare(load_scenarios()["sequence"])
        class BrokenSink:
            def write(self, result):
                raise OSError("教学写出失败")
        source = MemoryInput(frames)
        with self.assertRaises(OSError):
            run_once(times[0], source, BrokenSink())
        self.assertEqual(source.consumed, 1)  # 已消费，不假装事务回滚。

    def test_cli_from_other_directory(self):
        entry = Path(__file__).resolve().with_name("d23_demo.py")
        with tempfile.TemporaryDirectory() as folder:
            for args, code, needle in [
                (["--case","T07"],0,"mode=FOLLOW reason=TARGET"),
                (["--case","T08"],0,"mode=WITHDRAW reason=STALE"),
                (["--help"],0,"--case"),
                (["--T07"],2,"unrecognized arguments"),
            ]:
                with self.subTest(args=args):
                    p = subprocess.run([sys.executable,str(entry),*args],cwd=folder,
                                       capture_output=True,text=True,encoding="utf-8",
                                       env={**os.environ,"PYTHONUTF8":"1"})
                    self.assertEqual(p.returncode,code,p.stderr)
                    self.assertIn(needle,p.stdout+p.stderr)

if __name__ == "__main__":
    unittest.main()
