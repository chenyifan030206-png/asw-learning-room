"""测试预期来自SRS和手算表，不调用实现生成预期。"""
import json
import math
import unittest
from pathlib import Path
from gate import decide

class ContractTest(unittest.TestCase):
    def test_independent_matrix(self):
        cases = json.loads(Path(__file__).with_name("cases.json").read_text(encoding="utf-8"))
        self.assertEqual(len(cases), 24)
        for case in cases:
            # subTest把每一行的失败定位到具体编号，失败不会掩盖其他行。
            with self.subTest(case=case["id"]):
                self.assertEqual(list(decide(**case["input"])), case["expected"])

    def test_nonfinite_and_types(self):
        frame = dict(active=True, cancel=False, brake=False, ego_mps=25,
                     healthy=True, target_state="PRESENT", now_ms=1000,
                     sample_ms=980, gap_m=50)
        for value in (math.nan, math.inf, "25", True):
            with self.subTest(value=value):
                self.assertEqual(decide(**{**frame, "ego_mps": value}), ("WITHDRAW", "SPEED"))
        for value in (math.nan, math.inf, "50", False):
            with self.subTest(value=value):
                self.assertEqual(decide(**{**frame, "gap_m": value}), ("WITHDRAW", "GAP"))
        for value in (-1, 980.0, True, 2**53):
            with self.subTest(value=value):
                self.assertEqual(decide(**{**frame, "sample_ms": value}), ("WITHDRAW", "TIME"))

if __name__ == "__main__":
    unittest.main()
