# D22 运行说明
教学参考，Python 3，无第三方依赖。先解压，在PowerShell确认当前目录含demo.py、gate.py、cases.json及motion.py。
```powershell
Get-Location
Get-ChildItem
python demo.py --case T07
python demo.py --case T08
python -m unittest -v test_gate
```
T07预期FOLLOW/TARGET（100 ms包含边界）；T08预期WITHDRAW/STALE（101 ms）。这是一组老师示范的真实Python函数和测试，不是正式项目、真实ECU、控制器或SIL。网页用JS等价判定；Python验证独立。先理解SRS，再读gate.py；cases.json是独立手算预期；traceability.csv的结果未填，不能把参考值当实测。D24建主项目。
