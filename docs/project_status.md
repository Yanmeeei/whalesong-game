# Whalesong · 当前交接

## 从这里继续

[M1 第二轮](milestones/m01.md)已通过负责人本地验收，范围为鲸的造型与短程自动直游姿态。实现提交为 `ddafe80`，六个实现与测试文件均与[独立复核](reviews/m1.md)记录一致。完整本地检查通过。负责人原话及验证步骤见 M1。

在 M2 试玩分支按 [README](../README.md#run-the-scene) 启动当前版本。鲸从静止开始，轻按 W 摆尾一次，长按持续推进，松开后滑行，A/D 控制左右转向，按住 S 快速减速，R 重置。取代了 M1 的自动演示。[F001](prototype.md) 的下潜、鱼群等仍待后续讨论。

[M2 第三轮](milestones/m02.md)已试玩。分支 `milestone/m02-swimming`，试玩提交 `64ea6ac`。相比第二轮 `49d83fb`，首次下摆的推进更早，保留原动作与第一拍结束后的速度。已通过本地检查和[独立复核](reviews/m2.md)。负责人认可起步、滑行和减速。交接提交 `008739c`。讨论记录见 `7ef6bad`。

[M2 第四轮](milestones/m02.md)试玩提交 `cfaabca`。方案 C 的水平转向、开阔岩柱和跟随镜头已通过复测和独立复核。下一步试玩绕柱，判断侧倾、转速和镜头跟随。M2 整体验收待定，未合并或推送。

[长期待办清单](backlog.md)收录未排期的探索方向。后续设计遵循 [D008 与 D009](decisions.md)，尊重鲸类习性，保留自由探索，不引入任务系统、战斗、升级机制或生存压力。

## 验证与遗留事项

- M0 基础版本 `5a6a5bc` 的 [CI](https://github.com/Yanmeeei/whalesong-game/actions/runs/52431652806) 通过。含 M1 及路线图的 `e504839` 已推送，[CI](https://github.com/Yanmeeei/whalesong-game/actions/runs/52433007773) 通过。以上结果不覆盖 M2。
- 按 [D010](decisions.md) 保存每轮试玩提交。

- 本地检查和截图复现见 M2。网页部署尚未验证。脚本体积仍有 Vite 警告。
- 保留 M0 氛围，岩石和海水配色留到后续。首轮采用键盘，其他输入方式和目标设备待定。
