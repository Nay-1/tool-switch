<div align="center">

<img src="icon.svg" width="72" height="72" alt="Tool Switch" />

# Tool Switch · 工具开关

**在 DSH 侧边栏里，单独开关模型可调用的每一个工具。**

看清每个工具来自哪个包或 MCP 服务器、属于什么分类、占多少 token、在哪些会话模式可见；
关闭后，下一次模型请求起不再声明它，执行也会被拦截。

[![版本](https://img.shields.io/github/package-json/v/Nay-1/tool-switch?label=version&color=3D6FE5)](https://github.com/Nay-1/tool-switch)
[![DSH](https://img.shields.io/badge/DSH-%E2%89%A5%200.4.0--rc.1-69C1FF)](https://github.com/deepseek-ai/deepseek-harness)
[![平台](https://img.shields.io/badge/platform-web%20%2F%20desktop-4F46E5)](#)

<img src="docs/screenshot.png" alt="工具开关面板实机截图" width="940" />

</div>

---

## 功能

### 看清每个工具

- **来源标注**：每个工具都标明来源类型与名称——
  - `MCP`：从 `mcp__<server>__<tool>` 精确解析服务器名称，并结合注册来源包；
  - `官方内置` / `第三方插件`：具体 npm 包名与 Loader 插件入口 id（`entryId`）。插件加载后新注册的工具通过 `ToolsService#register` 的调用方 Context 精确追踪到所属 fiber 的 Loader Entry 与 Agent Preset；安装前已注册的工具通过作用域内模块源码匹配回填来源。
- **功能分类**：自动归入 9 个分类——文件与代码、终端与执行、网络与搜索、MCP 工具、子代理与协作、任务与计划、会话与上下文、系统与扩展、其他工具。
- **估算 token 占用**：工具名右侧显示 `≈N`，悬停有说明。与 DSH 内置 token 估算同口径：`ceil(JSON.stringify({ name, description, parameters }).length / 4) + 4`（约 4 字符 ≈ 1 token，再加 4 个结构 token）。
- **对齐模型真实声明**：预设下的工具与模型实际声明的工具集对齐——涵盖预设静态工具集、全局工具与当前运行 Agent 实际声明的门控工具（如 web 搜索）。

### 分组、筛选与预设视图

- 顶部一级页签切换 **按来源**（默认）或 **按功能分类** 分组；分组为一级分组（来源或分类）→ 来源类型子分组（`第三方插件` / `MCP 服务器` / `官方内置`，单一类型时自动省略子分组标题直接列工具）。
- **预设下拉**只列出当前启用、真正可选的会话模式（如智能体模式 / 聊天模式 / 传统模式），默认选中默认预设（当前为智能体模式）；隐藏或未启用的预设不显示，也不提供「全部预设」选项。切换预设查看该预设下可见的工具，开关本身按工具名全局生效。
- 支持关键词搜索（名称 / 描述 / 来源）、按启用状态筛选（默认「仅已启用」）与顶部 chip 筛选（按来源类型或分类）。分组默认全部收起；切换页签、chip、预设或状态筛选都会重置为收起。
- 点击工具行的来源徽标可跳转到当前预设视图内该来源的完整分组；点击分类徽标同理。

### 状态、标注与条件工具

- 右上角显示当前视图内的「已禁用 N 个」按钮（与刷新按钮同一行）：点击只看已禁用工具，再点一次回到默认的「仅已启用」。
- 智能体模式下工具计数显示在提示框右侧；其他预设保留在计数栏。
- 智能体模式（PTC）下模型只直接声明 `run_code`：它单独显示在提示框上方（名称、来源、分类徽标、描述摘要、估算 token，可展开完整描述与参数 Schema），不计入下方可调用工具数量，也不提供开关；下方列表展示的是 `run_code` 程序内可调用的工具。
- **条件工具说明**卡片展示在可滚动内容区顶部（随列表一起滚动）：`document_*`（需加载 office 技能）、`exit_plan_mode`（需进入计划模式）、`team_task_*`（智能体团队协作共享任务工具）这些有条件才会激活的工具不列入面板，也不计入任何数量，只在卡片中说明条件。

### 批量与持久化

- 每个分组提供 **全开 / 全关**，始终作用于当前预设视图内该分组/来源的全部工具，不受当前搜索词或状态筛选缩小范围的影响——适合一键关闭某个第三方插件或某个 MCP 服务器的全部工具。
- 状态原子写入 `~/.dsh/tool-switch/state.json`（尊重 `DSH_HOME`），重启后保留；同时监听该文件的外部修改，手工编辑或外部同步也会自动生效。
- 已禁用但暂时未加载的工具，只要仍归属某个预设，就会保留在列表中并标记「当前未加载」，可随时重新开启。

---

## 工作原理

![Tool Switch 工作原理](docs/architecture.svg)

开关有三层一致的禁用：

1. **声明过滤**：`visible` / `getAll` / `get` / `getRegistration` 不再返回被禁用工具——工具 schema 与参数声明不再发给模型（下一次模型请求生效），工具自带的系统提示词指引（`guidance`）也随之隐藏。
2. **执行拦截**：通过官方 `ctx.tools.guard()` 同步拦截执行，覆盖在途请求与 PTC `run_code` 内部子调用。
3. **安全边界**：不会把 `run_code` 传给 `tools.restrict`（避开 DSH 保留名限制），因此 PTC 预设也能安全开关；开关通过 Connection 的 `/api/tool-switch/*` 精确 Fetch 路由暴露，由 DSH Connection 保证仅 owner Peer 可访问；刻意不注册修改开关的 Agent 工具，防止模型自行重新开启你关闭的工具。

> **提示**：停用或卸载本插件会立即恢复全部工具。

---

## 安装

在 DSH 中通过 **插件 → 添加插件** 选择本目录，或使用 `plugin_manager` 的 `install_bundle` 安装本目录路径。

## 兼容性

- 需要 DSH `^0.4.0-rc.1`（见 `package.json` 的 `engines.dsh`），当前在 DSH `0.4.1-alpha.1` 下开发与验证。
- 面向 Web / 桌面端（`dsh.client.platform: web`）。

## 文件结构

| 文件 | 作用 |
| --- | --- |
| `index.js` | 宿主侧：ToolsService 补丁、快照计算、`/api/tool-switch/{state,schema,toggle,bulk}` 路由 |
| `client.js` | 浏览器侧：侧边栏面板（纯 `h()` React 组件）与中英文文案 |
| `cordis.patch.yml` | 插件入口声明 |
| `icon.svg` | 两行拨动开关图标 |
| `locale/` | 插件详情页文案 |
| `docs/` | 实机截图与工作原理图 |