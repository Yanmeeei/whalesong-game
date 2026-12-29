# Whalesong

游戏项目筹备中。玩法、目标平台、引擎和编程语言待定。目前只有开发约定和仓库检查工具，没有可运行的游戏。

## 开始一次开发

1. 在 [原型计划](docs/prototype.md) 写下这次想验证的一个问题和验收方法。
2. 阅读 [开发约定](docs/development.md)。与 AI 协作时，仓库根目录的 [AGENTS.md](AGENTS.md) 提供工作指引。
3. 完成改动并验证后，按文件暂存，再在仓库根目录运行以下命令（需要 Git 和 POSIX shell）。

```sh
git status --short
git diff --cached --stat
sh scripts/check.sh
```

检查只覆盖暂存内容的空白错误和常见敏感文件名。提交前仍需查看 `git diff --cached`，确认内容和资源来源。

选定引擎后，在这里补充工具版本、启动、测试和构建命令。
