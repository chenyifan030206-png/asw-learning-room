# D21 函数与语法说明（不要求背诵）
## 自定义函数
finite(value,name)：检查可转换为有限浮点数；返回float，非法抛ValueError。
nonnegative(value,name)：复用finite再检查非负；用于速度、d0、Th，不用于相对速度或有符号间距。
kmh_to_mps(speed_kmh)：非负速度除以3.6。
relative_speed(ego_mps,lead_mps)：前车减本车。
reference_gap(ego_mps,d0_m,headway_s)：d0+Th*v。
time_headway(gap_m,ego_mps)：d/v，静止或重叠时None。
ttc(gap_m,rel_mps)：已接触0；非接近None；接近时d/(-rel)。
step_vehicle(x_m,v_mps,a_mps2,dt_s)：恒加速度单步，返回(next_x,next_v)。区间内跨过停车点会报错。
## 外部API与语言结构
- float(value)：Python内置类型构造器，将数字或数字字符串转成浮点数。例如float("20")→20.0；非法字符串ValueError，None等TypeError。
- math.isfinite(x)：标准库函数，有限值True；NaN和正负无穷False；例math.isfinite(float("inf"))→False。
- try/except (TypeError, ValueError) as exc：捕获两种异常，exc绑定原错误；raise ValueError(...) from exc保留原异常原因。
- None：没有适用的结果，不是0。if rel>=0先判断，再决定是否计算除法。return a,b返回元组，x,v=...解包；_也是变量名，惯例表示不使用该值。
- argparse.ArgumentParser(description=...)：构造命令行解析器；description用于--help说明。
- parser.add_argument("--lead-kmh",type=float,default=72.0)：注册可选参数并自动转换类型；默认72.0。
- parser.parse_args()：读取终端参数，返回Namespace；args.lead_kmh是属性。python demo.py --lead-kmh 90即传入90。
- print(...)：打印值，默认换行。f-string中的:g省略多余尾零，:.4f保留4位小数；{}中的表达式先求值。
- if __name__ == "__main__"：直接运行当前文件时执行入口；被import时不自动执行。
- unittest.TestCase：测试类基类；test_开头方法被发现。assertEqual比较相等，assertAlmostEqual比较近似（默认7位小数），assertIsNone检查对象为None，assertRaises(ValueError)上下文要求内部抛指定异常。
- unittest.main()：直接执行测试文件时启动测试发现和报告。python -m unittest -v test_motion则通过模块运行，-v显示详细测试名。
- import math / import argparse / from motion import ...：加载标准库或同目录自定义模块。from motion import *仅测试示例使用；正式项目推荐显式导入。
