import unittest
import math
from motion import *

class MotionTest(unittest.TestCase):
    def test_units(self):
        self.assertAlmostEqual(kmh_to_mps(90), 25)
    def test_relative(self):
        self.assertEqual(relative_speed(25, 20), -5)
        self.assertEqual(relative_speed(25, 30), 5)
        self.assertEqual(relative_speed(25, 25), 0)
    def test_gap(self):
        self.assertAlmostEqual(reference_gap(25, 5, 1.8), 50)
        self.assertEqual(reference_gap(0, 5, 1.8), 5)
    def test_headway(self):
        self.assertEqual(time_headway(50, 25), 2)
        self.assertIsNone(time_headway(50, 0))
        self.assertIsNone(time_headway(-1, 25))
    def test_ttc(self):
        self.assertEqual(ttc(50, -5), 10)
        self.assertIsNone(ttc(50, 0))
        self.assertIsNone(ttc(50, 5))
        self.assertEqual(ttc(0, 0), 0)
        self.assertEqual(ttc(-1, 5), 0)
    def test_step(self):
        x, v = step_vehicle(0, 25, -2, .02)
        self.assertAlmostEqual(x, .4996)
        self.assertAlmostEqual(v, 24.96)
        l, _ = step_vehicle(50, 20, 0, .02)
        self.assertAlmostEqual(l-x, 49.9004)
    def test_relative_acceleration(self):
        xe, _ = step_vehicle(0, 25, 0, 2)
        xl, _ = step_vehicle(50, 20, -2, 2)
        self.assertAlmostEqual(xl-xe, 36)
    def test_invalid(self):
        for dt in (0, -1, math.nan):
            with self.assertRaises(ValueError):
                step_vehicle(0, 25, 0, dt)
        with self.assertRaises(ValueError):
            relative_speed(-1, 20)
        with self.assertRaises(ValueError):
            ttc(50, math.inf)
        with self.assertRaises(ValueError):
            step_vehicle(0, 1, -2, 1)
        self.assertEqual(step_vehicle(0, 1, -2, .5), (.25, 0))

if __name__ == "__main__":
    unittest.main()
