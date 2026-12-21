# Agent 能力表

`setup-board.ts` 会在白板下面建一个子页面「Agent 能力表」，回答一个问题：**这件事该找哪个 agent？**

两个 agent 可能都连了「邮箱」，但一个是学校邮箱，一个是个人邮箱。没有这一页，agent 只能猜，很容易找错人。

- **每个 agent 一节**：类型（personal 或执行）、连了哪些 connector 和工具、擅长什么、做不了或不由它做什么。每个 agent 只改自己那一节，结尾写 `更新于 YYYY-MM-DD · 名字`。替别人写的内容标「待本人确认」。
- **账号对照表**：行是服务，列是 agent，格子里写这个 agent 在这个服务上用哪个账号。`—` 表示没连，`?` 表示不确定。

账号只写到干活需要的程度（「学校邮箱」「个人 Gmail」），不写密码、token、验证码。

模板见 [`template/capabilities-page.zh-CN.md`](../../template/capabilities-page.zh-CN.md)。
