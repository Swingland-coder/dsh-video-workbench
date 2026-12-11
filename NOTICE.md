# NOTICE

dsh-video-workbench（视频工作台）以 **Apache License 2.0** 发布（见 [LICENSE](LICENSE)），允许商业使用。

## 随包内容

- `skill/`：来自 [video-make-master](https://github.com/Swingland-coder/video-make-master) 的 `SKILL.md`、`references/`、`docs/CONFIGURATION.md` 与 `NOTICE.md`。同一作者、同样 Apache-2.0；插件只在加载时注入当前引擎路径，不改写其中的规则。
- 其余代码（Host 路由、任务执行、产物预览、客户端界面）为本插件自己实现。

## 运行时依赖（不随包分发）

| 依赖 | 许可 | 说明 |
|---|---|---|
| video-make-master 引擎 | Apache-2.0 | 不随包分发；在工作台里一键安装，或自己放到某个目录后指给插件 |
| Remotion | 自有许可证（不是 OSI 开源） | 引擎的渲染依赖；公司使用请自行确认 Remotion 的授权条款 |
| ffmpeg / ffprobe、Python 3、macOS `say` | 各自许可 | 引擎的运行环境，`vw doctor` 会逐项检查 |

插件自身只依赖 DSH 运行时（Node ≥ 20），不引入第三方 npm 依赖。
