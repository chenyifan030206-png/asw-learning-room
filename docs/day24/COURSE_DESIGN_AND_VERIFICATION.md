# D24 教学设计及验证
基线 9a36cb0093e7e790bbbd42b594d47ccb9589bd08；依据D24及第12–15节。连接器未提供创建独立仓库操作，按规范选用独立目录mini-adas-acc/作为唯一维护源；D23历史保持。D23源码、场景、需求和架构原样继承；新增d24_check.py、c_probe.c、.gitignore，README及API手册更新。网页为固定快照，沿用单栏高亮、自动折行、逐行词典与独立D24笔记/同步。D23原词典继承，新增3文件逐行解释。CI验证继承字节、Python和跨目录、真实C编译运行、D20–24浏览器及ZIP和模拟同步。未实现闭环/真实ECU；学员本地工具链及提交未验收。资料：
- Pro Git · 记录修改 · https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository · 工作区、暂存与提交
- GitHub Flow · https://docs.github.com/en/get-started/using-github/github-flow · 分支与PR
- Python sys · https://docs.python.org/3/library/sys.html · 解释器信息
- Microsoft C 编译 · https://learn.microsoft.com/en-us/cpp/build/walkthrough-compile-a-c-program-on-the-command-line · 真实编译预检
- Microsoft WSL · https://learn.microsoft.com/en-us/windows/wsl/setup/environment · 开发环境
