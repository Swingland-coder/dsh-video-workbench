# dsh-video-workbench (Video Workbench)

English | [简体中文](README.md)

Brings [video-make-master](https://github.com/Swingland-coder/video-make-master) into DeepSeek Harness (DSH):

- **A workbench for people** — a paper-toned sidebar panel that lists the video projects in your workspaces, runs the per-mode pipeline as a step strip (validate → voice + compile → frames → render) with live logs, and previews the finished video.
- **A skill for the agent** — the plugin registers the bundled `SKILL.md` as a DSH skill. The model loads it by name through the `skill` tool, and the body already contains the resolved engine path.

The plugin does not ship the render engine itself (Remotion and friends are a few hundred MB). It **discovers projects, runs commands, and gives humans and models one entry point**.

## Install

```bash
dsh plugin --profile web add dsh-video-workbench
```

Or find `dsh-video-workbench` under Plugins → Discover. **Restart DSH** afterwards.

Requires DSH `>=0.2.1-rc.2 <0.3.0` and Node ≥ 20.

## Quick start

1. **Install the engine.** Open the Video Workbench panel. The engine is auto-detected (a `video-make-master` inside a DSH workspace counts too); when none is found, open *Settings* (gear at the bottom left) → *Install engine*: it clones into `$DSH_HOME/video-workbench/engine`, then runs `npm install` and the asset download (a few hundred MB; needs `git` and `npm`). If you already have an engine, point the plugin at it under *Settings*; when that directory lacks `node_modules`, an *Install dependencies* button appears there.
2. **Pick a project.** The left column lists every directory under the scan roots that contains `script.json` / `cut.json` / `talk.json` / `demo.json`, newest first, each with a contact-sheet thumbnail and a mode badge. New projects default to `<projects location>/<name>` under the current DSH workspace — no manual folder picking needed.
3. **Run the flow.** The Flow tab lays the mode's steps out as a step strip — done ones get a check, failures turn red; click any step to rerun it, or press *Next: …* to advance in order:

   | Mode | Marker | Steps |
   |---|---|---|
   | Explainer | `script.json` | validate → voice + compile → settled frames → visual review → render |
   | Cut | `cut.json` | validate + compile → settled frames → render |
   | Commentary | `talk.json` | transcript → validate + compile → settled frames → render |
   | Demo | `demo.json` | validate + compile → settled frames → render |

4. **Watch the result.** The Output tab plays `out/final.mp4` (seekable), shows the `contact.jpg` sheet, a timeline summary and the `review.json` findings.

*Check environment* under *Settings* runs `vw doctor`, which tells you exactly what to install when ffmpeg, Python or the TTS engine is missing.

## What the workbench does

- **Project list** — contact-sheet thumbnail, mode, unit count (beats / points / scenes); a green check when a final video exists, a red mark when the script does not parse. Selection and the active tab are remembered.
- **Step strip** — each step's state is derived from artifacts (timeline / contact sheet / review / final); failed and running steps are coloured separately, and *Next* finds the first unfinished step. Before you start, an **environment check** appears on top: missing Remotion dependencies must be installed (cannot be skipped); a missing vision model can be configured or the visual review skipped (the check then shows it as skipped and the step disappears).
- **Log** — live, copyable, cancellable (the whole process group, including ffmpeg / Remotion children, goes away); one job per project at a time.
- **Script** — edit the marker file and save; invalid JSON is reported before saving.
- **Output** — video preview over HTTP Range, cache-busted contact sheet, timeline summary, per-beat review issues.
- **Settings** — engine status, engine directory, **projects location** (where new projects go by default), scan roots, environment check, one-click engine install and an **install engine dependencies** action (when an existing engine directory has no `node_modules`), an optional npm registry, and an optional **vision model** (base URL / model / API key, used by annotate / see). **Leave the vision fields empty to follow the current DSH model config** — the plugin takes the default provider's base URL and credentials and picks an image-capable model; anything you fill in overrides it.
- **New project** — just give a source file (PDF / Markdown / text, from any directory including `~/Downloads/...`); the project directory is auto-filled as `<projects location>/<project name>` and can be edited; the default projects location is the plugin's own folder `$DSH_HOME/video-workbench/视频制作大师` (never your code repo, unless you change it in Settings), configurable in Settings. A freshly initialised project shows up in the left rail right away as "needs script".

## One conversation per project

The workbench registers a DSH workspace called `视频制作大师` (the plugin's projects folder); each project gets its own **session** under it:

- Finishing a new project silently creates a session named after the project.
- The **"New session / Open session"** button at the top right of a project: the first click creates the session under `视频制作大师` and sends a kickoff prompt; later clicks just open the existing session.
- The Flow tab offers **"Let the agent write the script in a session"** for projects that need a script: it creates/opens the session and prompts the agent to use the video-make-master skill (read the source, write `script.json`, run the `vw` flow) — the process is visible in the conversation.
- The session uses the model you configured in DSH — no extra API key needed.

> Note: when the agent runs vw inside its own session it must be able to write the engine's cache files. If the session permission is "Workspace Write" and the engine is outside the `视频制作大师` folder, switch to full access, or just use the workbench's Flow buttons (they run on the host, outside the session sandbox).

## Agent skill

The plugin registers a skill provider through `ctx.skills` under the name `video-make-master`. When loaded, the body is rendered for the current environment:

- the "tools live in this skill directory" line becomes `node "<engine dir>/bin/vw.mjs"`;
- when no engine is found, the first line explains how to install one;
- `references/`, `docs/CONFIGURATION.md` and `NOTICE.md` ship with the package so the model can read them by relative path.

With the plugin installed, the agent can walk the whole "understand → script → render" loop on its own while you watch progress and the result in the workbench.

## Safety boundaries

- **Command allowlist** — only `doctor / catalog / check / build / snap / see / render / cut / transcript / talk / demo / annotate / init / footage / screens`, plus `vw`'s own `--mute / --draft / --beat / --force / --no-llm / --intent / --shot / --images`. There is no arbitrary-command escape hatch.
- **Path confinement** — every path argument must resolve inside an authorized root (DSH workspaces plus the roots you add in Settings); real paths are compared after resolution and anything outside is rejected with 400.
- **Few writable files** — the workbench can only write `script.json` / `cut.json` / `talk.json` / `demo.json` / `keyinfo.md`; everything else is read-only.
- **Route authentication** — every plugin HTTP request goes through DSH `connection` Host/Origin and browser-credential checks first.
- **Subprocesses** — DSH's `ctx.subprocess` is used when available (managed process group, cleaned up on plugin unload, scrubbed parent environment) and only `PATH / HOME / TMPDIR / LANG`, the `VW_*` overrides and the key environment variable named in the engine config are passed explicitly; `node:child_process` is the fallback.
- **Install needs confirmation** — *Install engine* asks once more in the panel before cloning and installing.

## Configuration

The engine is auto-detected in this order: plugin config → UI setting → environment → managed directory → `vw` on `PATH` → `video-make-master` in a workspace root.

```yaml
# override in your profile's cordis.patch.yml
- id: video-workbench
  config:
    engine: /absolute/path/to/video-make-master
    roots:
      - /absolute/path/to/your/video-projects
```

Environment: `VW_WORKBENCH_ENGINE` (or `VW_ROOT`) points at an engine directory. The engine's own model endpoint, key and TTS settings are documented in [skill/docs/CONFIGURATION.md](skill/docs/CONFIGURATION.md).

## Relationship to video-make-master

The engine repository stays the single source of truth. The plugin wraps it; it does not change its rules and does not redistribute it. Assets and licences (CC BY 4.0 music, OFL font, Remotion terms) are listed in [NOTICE.md](NOTICE.md).

## Development

```bash
npm run build   # client/*.js → dist/client.js
npm test        # unit tests
npm run check   # build + pre-publish self-check
```

Try it locally:

```bash
dsh plugin --profile web add link:/absolute/path/to/dsh-video-workbench
```

## License

Apache-2.0, commercial use allowed.
