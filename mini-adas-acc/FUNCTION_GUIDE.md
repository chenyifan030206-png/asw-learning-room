# D23 函数、对象与语法手册
## 本课新增
- @dataclass(frozen=True)：标准库dataclasses的类装饰器；按字段生成__init__、__repr__、__eq__等；frozen=True禁止普通字段赋值（FrozenInstanceError），不保证嵌套对象不可变。例 @dataclass(frozen=True) class Point: x: int（实际分行写），Point(2).x→2。类型提示不是运行时校验。
- class / self / __init__：定义对象类型，构造时自动调用初始化方法；self引用当前实例。例 MemoryInput([frame])初始化游标0；read()改变这个实例的游标。下划线字段是内部使用约定，不是强制私有。
- object、str：内置类型，object提示尚未验证的原始值，str提示字符串。类型标注不自动转换。None默认值与缺失含义按SRS。
- @property：内置装饰器，把只读方法暴露成属性；source.consumed读取整数，不写source.consumed()。无setter时普通赋值失败。records属性返回tuple快照。
- tuple(iterable)：生成元组；tuple([1,2])→(1,2)。len(x)返回元素数。list.append(x)原地追加，返回None；例如 a=[]; a.append(1)后a为[1]。索引从0开始，+=更新游标。
- dict(mapping)：浅复制字典；dict({"a":1})返回新字典。dict.pop(key)删除并返回指定键值；缺键KeyError。prepare用复制避免删除测试原始now_ms。**raw把键值展开为同名关键字参数。
- zip(a,b)：返回逐项配对的迭代器，zip([1,2],[3,4])迭代得到(1,3),(2,4)；默认遇最短序列停止。本课rows/times来自同一prepare，长度相等；不用于任意未验证的外部流。
- EOFError、OSError：输入序列耗尽、写出故障；raise向调用方传播。run_once成功返回Decision，失败不假装输出成功，不自动回滚。
## 自定义接口
InputFrame(...)构造原始快照；Decision(now_ms,mode,reason)构造候选结果。MemoryInput(frames).read()→InputFrame，耗尽EOFError；consumed→int；MemoryOutput().write(decision)→None，records→tuple。run_once(now_ms,source,sink)→Decision：读一次、判定一次、写一次；不保存历史状态。prepare(rows)→(frames,times)，load_scenarios()→dict，main()→退出码0/1。gate.decide、valid_number、valid_timestamp及motion所有函数见D21/D22手册；原样复用。
## 本地运行与测试API
- Path(__file__).resolve().parent：脚本绝对目录；/拼接路径，is_file()检查文件，read_text(encoding="utf-8")读字符串；with_name替换末尾文件名，FileNotFoundError表示文件缺失。Path.cwd()是当前工作目录（不同概念）。
- json.loads(text)解析JSON字符串→字典/列表等。argparse.ArgumentParser(description=...)创建解析器；add_argument("--case",choices=...,default=...,help=...)注册参数；parse_args()→Namespace，args.case取值。print和f-string输出；raise SystemExit(main())传递退出码。列表推导构造ID列表；+连接列表；条件表达式x if condition else y。
- unittest.TestCase、self.subTest(case=...)、assertEqual(a,b)、assertRaises(ExceptionType)用于自动测试；assertIn(needle,text)检查包含关系。unittest.main()运行测试。with上下文管理结束自动清理资源。
- tempfile.TemporaryDirectory()创建临时目录上下文，退出自动清理；with ... as folder 得到目录路径字符串。sys.executable是当前解释器路径；str(Path(...))转换为字符串。
- subprocess.run([sys.executable,str(entry),*args],cwd=folder,capture_output=True,text=True,encoding="utf-8",env=...)等待子进程结束，返回CompletedProcess；returncode是退出码，stdout/stderr是输出文本。cwd仅设置子进程工作目录，不改变当前进程；*args展开列表。os.environ为环境映射，{**os.environ,"PYTHONUTF8":"1"}复制并设置子进程UTF-8模式，避免终端编码差异。例 subprocess.run([sys.executable,"-c","print(2)"],capture_output=True,text=True).stdout→"2\n"（平台换行可能不同）。本课真实测试跨目录与错误参数。
- import/from import、type、is、math.isfinite、float、try/except、链式比较、元组解包等D21/D22已讲过；这里沿用，未引入第三方库。

## D24 新增
- sys.version为解释器版本文本；split()按空白分词，[0]取版本。sys.version_info可与(3,10)比较；sys.executable为解释器路径。Path.cwd()返回当前工作目录。
- shutil.which(cmd)查找可执行命令，返回路径字符串或None；or在左侧为假时返回右侧。发现不等于能编译。missing列表推导保留缺失文件；非空列表为真。
- argparse.ArgumentParser/parse_args提供默认--help，非法参数退出2；SystemExit传递退出码。
- C的#include <stdio.h>引入I/O声明；int main(void)无参数，返回进程退出码；double双精度，printf(format,value)输出格式化文本，%.1f为一位小数，\\n换行；成功返回字符数。条件表达式condition ? 0 : 1选择退出码。gcc/cc为编译驱动，-std=c11选择标准，-Wall/-Wextra启用警告，-o指定产物。真实编译与运行分开。
- Git命令见README：git diff只读，git add选择暂存，git commit创建本地快照；身份与远端登录不同。
