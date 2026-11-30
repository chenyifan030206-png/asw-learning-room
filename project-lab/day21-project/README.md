# D21 物理模型参考包
Python 3，无第三方依赖。先解压，PowerShell执行 Get-Location / Get-ChildItem，确认当前目录包含 demo.py。

```powershell
python demo.py
python demo.py --lead-kmh 90
python -m unittest -v test_motion
```
默认输出 rel=-5、reference_gap=50、time_headway=2、ttc=10、next_gap=49.9004。前车90 km/h时初始rel=0、ttc=None、next_gap=50.0004。均为教学构造、恒加速度单步，不是真实ACC闭环。D24才建立主项目。API详见FUNCTION_GUIDE.md。
