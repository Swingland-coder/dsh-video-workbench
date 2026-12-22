# dsh-video-workbench（视频工作台）

[English](README.en.md) | 简体中文

把 [video-make-master](https://github.com/Swingland-coder/video-make-master) 接进 DeepSeek Harness（DSH）：

- **给人用的工作台**：掬月纸风的侧栏面板，列出工作区里的视频工程，用步骤条按顺序跑流水线（校验 → 配音编译 → 看帧 → 出片），实时看日志，直接预览成片。
- **给 Agent 用的技能**：插件把随包附带的 `SKILL.md` 注册成 DSH 技能，模型用 `skill` 工具按名加载，正文里自动带上当前引擎路径。

插件不打包渲染引擎本身（Remotion 那一套有几百 MB），只负责**发现工程、跑命令、给人和模型一个入口**。

## 安装

```bash
dsh plugin --profile web add dsh-video-workbench
```

也可以在 DSH 的「插件 → 发现」里搜 `dsh-video-workbench` 安装。装完**重启 DSH**。

要求：DSH `>=0.2.1-rc.2 <0.3.0`、Node ≥ 20。

## 快速开始

1. **装引擎**。打开侧栏的「视频工作台」。引擎会自动探测（DSH 工作区里的 `video-make-master` 也算）；找不到时点左下角齿轮进「设置」→「安装引擎」——它会从 GitHub 克隆到 `$DSH_HOME/video-workbench/engine`，再跑 `npm install` 和素材下载（几百 MB，需要 `git` 和 `npm`）。已经自己装过引擎的话，在「设置」里把引擎目录指过去即可；如果那个目录缺依赖（`node_modules`），设置里会出现「安装依赖」按钮补装。
2. **选工程**。左侧列出扫描目录里所有含 `script.json` / `cut.json` / `talk.json` / `demo.json` 的目录，按最后修改时间排序；每行带拼图缩略图和模式标签。新工程默认建在当前 DSH 工作区下的 `<生成位置>/<工程名>`，不用自己找目录。
3. **跑流程**。「流程」页把该模式的步骤排成一条步骤条，完成的打勾、失败标红，点任意一步就能单独重跑，或者直接点「下一步：…」按顺序推进：

   | 模式 | 标记文件 | 步骤 |
   |---|---|---|
   | 讲解 | `script.json` | 校验台本 → 配音 + 编译 → 渲染落定帧 → 视觉审查 → 出片 |
   | 剪辑 | `cut.json` | 校验 + 编译 → 渲染落定帧 → 出片 |
   | 评述 | `talk.json` | 打印原话 → 校验 + 编译 → 渲染落定帧 → 出片 |
   | 演示 | `demo.json` | 校验 + 编译 → 渲染落定帧 → 出片 |

4. **看成片**。「产物」页直接播放 `out/final.mp4`（支持拖进度）、看 `contact.jpg` 拼图、时间线摘要和 `review.json` 的审查结果。

「设置」里的「环境体检」跑的是 `vw doctor`，缺 ffmpeg / Python / 配音引擎时会逐项告诉你怎么补。

## 工作台能做什么

- **工程列表**：拼图缩略图、模式、单元数（拍 / 要点 / 场景）；有成片会打绿勾，台本解析失败会标红。选中的工程和当前页签会记住。
- **步骤条**：按产物判断每一步是否完成（时间线 / 拼图 / 审查 / 成片），失败和运行中的步骤单独标色；「下一步」自动找到第一个没完成的步骤。启动前顶部有**环境检查**：缺 Remotion 依赖时必须先点「立即安装」（不能跳过）；缺视觉模型密钥时可以「去配置」或「跳过视觉审查」（跳过会标记为已跳过，流程里自动隐藏该步）。
- **日志**：实时滚动、可复制、可取消（连同 ffmpeg / Remotion 子进程一起结束）；同一工程同时只跑一个任务。
- **台本**：直接编辑标记文件并保存；JSON 写坏了会在保存前提示。
- **产物**：视频预览走 HTTP Range；拼图带时间戳防缓存；审查结果按拍列出问题。
- **设置**：引擎状态、指定引擎目录、**生成位置**（新工程默认建在哪里）、增删扫描目录、环境体检、一键安装引擎 / **补装引擎依赖**（已有引擎目录缺 `node_modules` 时）、可选 npm 源、**视觉模型**（接口地址 / 模型 / API Key，给 annotate / see 用；**留空即跟随当前 DSH 的模型配置**——取 DSH 默认 provider 的接口地址与凭据，并自动挑一个支持看图的模型；填了则用你填的覆盖）。
- **新建工程**：只填源文件（PDF / Markdown / 文本，`~/Downloads/...` 这样任意目录都行），工程目录按「生成位置 / 工程名」自动生成并预填，想改再改；生成位置默认是插件自己的固定文件夹 `$DSH_HOME/video-workbench/视频制作大师`（不会写进你的代码仓，除非你在设置里改），可以在设置里改成别的目录。初始化完的工程会立刻出现在左侧（标「待写台本」），写出台本后再跑流程。

## 每个工程一个对话会话

工作台会在 DSH 里建一个工作区 `视频制作大师`（就是插件生成位置那个文件夹），每个工程对应它下面的一个**独立会话**：

- 新建工程完成后，会自动创建一个以工程名命名的会话（不打扰你）。
- 工程页右上角的 **「新建会话 / 打开会话」**：第一次点会在 `视频制作大师` 下建会话，并把开工提示词发给 Agent；以后点就是打开已有会话。
- 「流程」页里「待写台本」的工程有 **「在会话里让 Agent 写台本」** 按钮：创建/打开会话并发出提示词，Agent 用 video-make-master 技能读原文、写 `script.json`、跑 `vw` 流程，过程在对话里可见。
- 会话用的是你在 DSH 里配置的模型，不需要另外填 API Key。

> 说明：Agent 在自己的会话里跑 vw 时需要能写引擎目录的缓存文件；如果会话权限是「Workspace Write」，而引擎不在 `视频制作大师` 目录下，可能需要改成「完全访问」，或者直接用工作台里的流程按钮出片（宿主进程执行，不受会话沙箱限制）。

## Agent 技能

插件通过 `ctx.skills` 注册一个技能 provider，名字就是 `video-make-master`。加载时正文会被渲染成当前环境：

- 把「工具位于本 skill 目录」那一行换成 `node "<引擎目录>/bin/vw.mjs"`；
- 还没找到引擎时，正文第一行会说明先装引擎；
- `references/`、`docs/CONFIGURATION.md`、`NOTICE.md` 随包附带，模型可以按相对路径读取。

也就是说，装了插件之后，Agent 可以自己走完「理解文档 → 写台本 → 生成视频」三阶段，人在工作台里看进度和成片。

## 安全边界

- **命令白名单**：只接受 `doctor / catalog / check / build / snap / see / render / cut / transcript / talk / demo / annotate / init / footage / screens`，以及 `vw` 自己的 `--mute / --draft / --beat / --force / --no-llm / --intent / --shot / --images`。没有任意命令执行口。
- **路径限制**：所有路径参数都必须落在授权根目录内（DSH 工作区 + 你在设置里加的目录），解析后做真实路径比对，越界一律 400。
- **只写几个文件**：工作台只允许写回 `script.json` / `cut.json` / `talk.json` / `demo.json` / `keyinfo.md`，其余文件只读。
- **路由鉴权**：插件的每个 HTTP 请求都先过 DSH `connection` 的 Host/Origin 与浏览器凭证检查。
- **子进程**：优先走 DSH 的 `ctx.subprocess`（受管进程组、插件卸载时自动清理、父环境已脱敏），并只显式放行 `PATH / HOME / TMPDIR / LANG`、`VW_*` 覆盖项和引擎配置里指定的密钥环境变量；拿不到该服务时才退回 `node:child_process`。
- **一键安装要确认**：点「安装引擎」后还要在面板里再确认一次才会克隆并安装。

## 配置

默认自动探测引擎，顺序是：插件配置 → 界面设置 → 环境变量 → 插件托管目录 → `PATH` 里的 `vw` → 工作区根目录下的 `video-make-master`。

```yaml
# profile 的 cordis.patch.yml 里覆盖
- id: video-workbench
  config:
    engine: /absolute/path/to/video-make-master
    roots:
      - /absolute/path/to/your/video-projects
```

环境变量：`VW_WORKBENCH_ENGINE`（或 `VW_ROOT`）指定引擎目录。引擎自己的模型端点、密钥、配音配置见 [skill/docs/CONFIGURATION.md](skill/docs/CONFIGURATION.md)。

## 与 video-make-master 的关系

引擎仓库是唯一的事实来源；插件只做封装，不改它的规则，也不随包分发它。素材与许可（CC BY 4.0 音乐、OFL 字体、Remotion 授权）见 [NOTICE.md](NOTICE.md)。

## 开发

```bash
npm run build   # client/*.js → dist/client.js
npm test        # 单元测试
npm run check   # 构建 + 发布前自检
```

本地试装：

```bash
dsh plugin --profile web add link:/absolute/path/to/dsh-video-workbench
```

## 许可

Apache-2.0，允许商业使用。
