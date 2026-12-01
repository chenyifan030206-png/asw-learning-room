# D23 架构参考包
Python 3.10+，仅标准库。ZIP内统一包含 D23-architecture-reference/ 文件夹（其中有唯一入口 d23_demo.py）。
如果你将ZIP解压到 asw 中，目录应为：
```text
asw/
  D23-architecture-reference/
    d23_demo.py
    application.py
    adapters.py
    contracts.py
    gate.py
    motion.py
    scenarios.json
    test_architecture.py
    ARCHITECTURE.md
    SRS.md
    FUNCTION_GUIDE.md
    README.md
```
## PowerShell：从asw父目录执行（先确认实际位置）
```powershell
Get-Location
Get-ChildItem -Path . -Filter d23_demo.py -Recurse -File | Select-Object FullName
Test-Path ".\D23-architecture-reference\d23_demo.py" -PathType Leaf
python ".\D23-architecture-reference\d23_demo.py" --help
python ".\D23-architecture-reference\d23_demo.py" --case sequence
```
若Test-Path为False，使用搜索出的D23实际完整路径（可能有额外解压层）；不可盲取其他文件。若无结果，完整解压ZIP。
## 进入实际项目目录后运行
```powershell
cd ".\D23-architecture-reference"
Get-ChildItem
Test-Path .\d23_demo.py -PathType Leaf
python .\d23_demo.py --case sequence
python .\d23_demo.py --case T07
python -m unittest -v test_architecture
$LASTEXITCODE
```
Linux在实际项目目录：pwd; ls; python3 d23_demo.py --case sequence; python3 -m unittest -v test_architecture。父目录可用python3 ./D23-architecture-reference/d23_demo.py --case T07。
sequence预期8帧：CRUISE、FOLLOW、PREDICT、WITHDRAW/CANCEL、INACTIVE、INACTIVE、INACTIVE、WITHDRAW/STALE；read=8 write=8。T07年龄100ms，FOLLOW/TARGET。T08年龄101ms，WITHDRAW/STALE。参数--case T07，不是--T07。随包JSON按脚本绝对目录读取，不依赖终端位置。Windows命令为实际路径示例，CI在Linux执行。这里不是控制器或SIL，虚拟时钟不代表真实实时调度。