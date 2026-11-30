# D22 API和语法手册

## 自定义函数
gate.valid_number(value) → bool：先检查类型，再借用D21的finite；拒绝布尔、字符串、NaN和Inf。valid_timestamp(value) → bool：整数毫秒与可精确表示范围。decide(active,cancel,brake,ego_mps,healthy,target_state,now_ms,sample_ms,gap_m=None,estimate_usable=False) → tuple[str,str]（概念类型）：依次判断R01–R07，返回候选模式、原因。例：decide(True,False,False,25,True,"PRESENT",1000,900,50) → ("FOLLOW","TARGET")。默认参数只适合无目标/缺测，不代替必要输入。
motion.py 是D21完整原样参考模块。本课仅复用finite(value,name)；float和math.isfinite定义见D21：float("25")→25.0，math.isfinite(float("inf"))→False。finite非法输入抛ValueError；超大整数转换可能抛OverflowError，本课外层捕获。

## 内置类型和控制
- type(value)：返回对象的精确类型。type(True) is bool 为True；type(True) is int 为False。bool、int、float是内置类型；is比较对象身份（类型对象或True单例），==比较值。例True==1为True，但True is 1为False（直接与数字字面量用is不推荐）。此处避免把整数1当驾驶员事件。
- in/not in：成员关系；type(3) in (int,float) 为True；元组是固定顺序容器。and/or短路求值，not取反，链式比较0<=x<=100等价于两次边界比较。if与提前return：一旦返回，后续分支不执行。
- **：2**53为乘方；函数调用decide(**case["input"])则把字典展开为关键字参数。例def f(a,b): return a+b；f(**{"a":2,"b":3})→5。字典合并{**frame,"gap_m":0}产生新字典，原frame不变。
- try/except (ValueError,OverflowError)：捕获两种失败，返回False；ValueError表示值非法，OverflowError表示数值超出转换范围。不要用裸except隐藏其他缺陷。
- None是无适用值对象；True/False是布尔值；字符串"ABSENT"、"PRESENT"、"MISSING"是目标状态标签，不等同布尔值。mode,reason=...解包元组。
- list(iterable)：构造列表，list(("FOLLOW","TARGET"))→["FOLLOW","TARGET"]，便于与JSON数组比较。dict(active=True)创建{"active":True}。len(cases)返回元素个数。
- f-string：f"{mode}"把值插入字符串；三元表达式 "PASS" if condition else "FAIL"。print默认换行，返回None。列表推导[c["id"] for c in cases]逐项取ID。
- if __name__=="__main__"：仅直接运行时进入入口；raise SystemExit(0)正常退出，1代表失败，PowerShell可查看$LASTEXITCODE。

## 标准库API
- pathlib.Path(__file__)：路径对象，__file__指脚本所在文件。Path("a/demo.py").with_name("cases.json")→a/cases.json。with_name(name)更换最后一个路径名；read_text(encoding="utf-8")读文本返回str，缺文件FileNotFoundError。路径不硬编码电脑用户名。
- json.loads(text)：把JSON字符串变成Python数据，例如json.loads('{"active":true,"gap":null}')→{"active":True,"gap":None}；非法JSON抛JSONDecodeError。
- argparse.ArgumentParser(description=...)：创建解析器；add_argument("--case",choices=["T01","T02"],default="T01")添加选项并限制合法值；parse_args()读取命令行并返回Namespace，args.case读取属性。--help展示用法。
- unittest.TestCase是测试基类；test_方法被发现；self是当前实例。assertEqual(actual,expected)不一致即失败；self.subTest(case="T07")返回上下文管理器，with块失败会记录该子项，继续循环。unittest.main()启动测试。math.nan和math.inf是非有限浮点常量，特意用于异常测试。
- import/from import：导入模块或指定对象。上述标准库均不需pip安装。函数自定义与第三方API不混淆。
