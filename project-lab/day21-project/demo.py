"""运行：python demo.py 或 python demo.py --lead-kmh 90"""
import argparse
from motion import kmh_to_mps, relative_speed, reference_gap, time_headway, ttc, step_vehicle

def main():
    parser = argparse.ArgumentParser(description="D21 两车纵向运动")
    parser.add_argument("--lead-kmh", type=float, default=72.0)
    args = parser.parse_args()
    ego = kmh_to_mps(90.0)
    lead = kmh_to_mps(args.lead_kmh)
    gap = 50.0
    rel = relative_speed(ego, lead)
    print(f"ego={ego:g} m/s, lead={lead:g} m/s, rel={rel:g} m/s")
    print(f"reference_gap={reference_gap(ego, 5, 1.8):g} m")
    print(f"time_headway={time_headway(gap, ego)} s, ttc={ttc(gap, rel)}")
    # 使用前保险杠/后保险杠坐标；一帧内本车减速，前车恒速。
    xe, ve = step_vehicle(0, ego, -2, 0.02)
    xl, vl = step_vehicle(gap, lead, 0, 0.02)
    print(f"next_ego={ve:.4f} m/s, next_lead={vl:.4f} m/s, next_gap={xl-xe:.4f} m")
    print(f"contact_or_overlap={xl-xe <= 0}")

if __name__ == "__main__":
    main()
