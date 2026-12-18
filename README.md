# dsh-turn-notify

macOS 系统通知插件（DeepSeek Harness）：一轮任务结束时提醒你，并支持「提问等回答」提醒。

macOS-only: it posts notifications through `terminal-notifier` (or the bundled `DSHNotify` helper) — there is no Linux/Windows backend.

## 功能

| 时机 | 通知 |
|---|---|
| `turn/end` · `completed` | `✅ 任务完成` |
| `turn/end` · 其它原因 | `⛔ 任务中断` |
| 提问待回答（`user-questions/request`） | `❓ 等你回答` + 问题标题 |

子 agent 会话不提醒；正文用会话标题；点击通知会激活 DeepSeek Harness。

## 安装

```sh
dsh plugin --profile desktop add 1135144060/dsh-turn-notify
```

或从 GitHub Release 的 tgz：

```sh
dsh plugin --profile desktop add https://github.com/1135144060/dsh-turn-notify/releases/latest/download/dsh-turn-notify.tgz
```

装完重启 DSH 或重载 profile 生效。

## 依赖的通知通道

插件只做一件事：用 `-title/-subtitle/-message/-sound/-activate` 调 `terminal-notifier`。

- 有 `/usr/local/bin/terminal-notifier`（或用 `brew install terminal-notifier`）即可工作，但通知的发送方会是 terminal-notifier。
- 想要 DSH 图标 + 点击跳回 DSH，需要配套的 `DSHNotify.app`（本仓库不含，可参考同一作者的 `dsh-notify` 构建方式自行编译，或直接改 `NOTIFIER` 常量指向你自己的通知程序）。

## 配置

常量在 `lib/index.js` 顶部：`NOTIFIER`（通知程序路径）、`TITLE`（通知标题）、`-sound`（提示音）。

## 许可

MIT
