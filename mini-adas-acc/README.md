# Mini-ADAS ACC · D24 基线
唯一维护源为学习室仓库的 mini-adas-acc/ 目录。D23的Python源码、需求、架构及32个预期输入原样继承；D24新增环境预检和真实C编译探针。后续逐渐分包、引入C++17；不提前创建空壳模块。网页与ZIP为本课固定快照，不作为另一正式主干。行为入口仍为d23_demo.py。当前没有闭环控制、有效加速度输出或实车连接。
## 获取及运行
在PowerShell进入已有asw父目录，执行git --version。若不存在同名目录，执行：
```powershell
git clone https://github.com/chenyifan030206-png/asw-learning-room.git asw-learning-room
cd .\asw-learning-room\mini-adas-acc
Get-Location
Test-Path .\d24_check.py -PathType Leaf
python .\d24_check.py
python .\d23_demo.py --case sequence
python -m unittest -v test_architecture
```
已有clone先git status，干净main才git pull --ff-only；不覆盖个人修改。ZIP解压到asw得到mini-adas-acc/，运行同样Python命令；ZIP没有.git，Git实作使用clone。父目录运行：python ".\asw-learning-room\mini-adas-acc\d24_check.py"（clone）或 python ".\mini-adas-acc\d24_check.py"（ZIP）。找不到入口先用 Get-ChildItem -Path . -Filter d24_check.py -Recurse -File | Select-Object FullName，选择实际路径。--help查看参数，原行为CLI为--case T07。
## 真实C预检（任选已配置工具链）
GCC PowerShell：
```powershell
gcc --version
gcc -std=c11 -Wall -Wextra .\c_probe.c -o .\c_probe.exe
if ($LASTEXITCODE -eq 0) { .\c_probe.exe; $LASTEXITCODE }
```
MSVC在Developer PowerShell for VS进入项目目录，执行 cl /nologo /W4 /TC c_probe.c /Fe:c_probe.exe，编译成功后运行 .\c_probe.exe。Linux/WSL：cc --version；cc -std=c11 -Wall -Wextra c_probe.c -o /tmp/mini-adas-c-probe && /tmp/mini-adas-c-probe；echo $?。预期relative_mps=-5.0且退出0。无工具链记BLOCKED；网页不编译C。
## 首次本地Git实作
从clone目录（确保git status工作区干净）执行：
```powershell
git switch -c learn/d24-first-change
git status
```
在VS Code编辑当前README.md末尾，增加一行普通运行说明，不写私人信息。保存后：
```powershell
git diff -- README.md
python -m unittest -v test_architecture
git add README.md
git diff --cached -- README.md
git commit -m "docs: clarify baseline run instructions"
git log -1 --oneline
git status
```
缺少Git身份先查看git config user.name及git config user.email；仅在当前仓库配置本人认可的名称和GitHub no-reply邮箱。提交只保存在本地，不要求推送或合并。测试失败不要提交。切回main前先确认工作区干净。记录实际版本、运行结果、退出码和commit，勿将AI/CI代替个人实作。
