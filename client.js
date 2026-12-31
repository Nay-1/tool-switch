window.__ModuleLoader__.load({
  id: '@local/tool-switch',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useMemo, useCallback, useRef, useSyncExternalStore } = React

    const PKG = '@local/tool-switch'
    const PANEL_ID = 'tool-switch'
    const NS = 'tool-switch'
    const API_BASE = './api/tool-switch'

    const zh = {
      panel: '工具开关',
      title: '工具开关',
      subtitle: '单独启用或禁用提供给模型的工具。关闭后，所有 Agent 预设的下一次模型请求即不再声明该工具并拦截执行。',
      searchPlaceholder: '搜索工具名、描述、分类或来源…',
      groupByCategory: '按功能分类',
      groupBySource: '按来源分组',
      presetSelectLabel: '选择预设',
      defaultPresetTag: '默认预设',
      presetViewHint: '切换预设查看该预设下可见的工具。开关按工具名全局生效。',
      ptcViewHint: '智能体模式（PTC）下模型只直接声明 run_code（单独展示，不计入下方可调用工具）；本列表展示的是 run_code 程序内可调用的工具。',
      ptcDirectScope: '模型直接声明 · 智能体模式',
      condTitle: '条件工具说明',
      condDocName: 'document_*',
      condDocDesc: '3 个工具需加载 office 技能后才可用（仅「智能体模式」「传统模式」预设）',
      condPlanName: 'exit_plan_mode',
      condPlanDesc: '需进入计划模式后才可用（仅「智能体模式」「传统模式」预设）',
      condTeamName: 'team_task_*',
      condTeamDesc: '4 个共享任务工具不在此面板列出',
      condFoot: '有条件才会激活的工具不计入当前视图和数量',
      teamGateOnHint: '智能体团队协作开启的会话可见',
      teamGateOffHint: '智能体团队协作未开启 · 模型当前不可见',
      teamGateOnDetail: '智能体团队协作开启的会话（及其团队子代理）可见',
      teamGateOffDetail: '智能体团队协作当前未开启，模型拿不到此工具；开关仅表示本插件是否禁用它',
      notVisibleNowHint: '条件工具 · 当前未下发到模型',
      teamGateLabel: '智能体团队协作状态',
      teamGateStatusText: '默认{mode} · 当前 {on}/{total} 个活跃会话已开启',
      teamModeOnWord: '开启',
      teamModeOffWord: '关闭',
      filterAllStatus: '全部状态',
      allChip: '全部',
      filterEnabledOnly: '仅已启用',
      filterDisabledOnly: '仅已禁用',
      kindMcp: 'MCP 服务器',
      kindPlugin: '第三方插件',
      kindBuiltin: '官方内置',
      kindRuntime: '运行时',
      catFile: '文件与代码',
      catShell: '终端与执行',
      catWeb: '网络与搜索',
      catMcp: 'MCP 工具',
      catAgent: '子代理与协作',
      catTask: '任务与计划',
      catSession: '会话与上下文',
      catSystem: '系统与扩展',
      catOther: '其他工具',
      catFileDesc: '读写文件、代码编辑、补丁与内容搜索',
      catShellDesc: 'Shell 命令、终端会话、代码沙箱与后台任务',
      catWebDesc: '网页搜索、网页抓取与网络读取',
      catMcpDesc: '通过 MCP 服务器接入的外部工具与资源',
      catAgentDesc: '子代理委派、消息传递与多智能体协作',
      catTaskDesc: '待办清单、目标追踪、计划模式与定时任务',
      catSessionDesc: '技能加载、会话检索、上下文与归档管理',
      catSystemDesc: '插件管理、运行时检查、交付与用户交互',
      catOtherDesc: '未归入以上分类的工具',
      statsTotal: '{count} 个工具',
      metaDisabledCount: '已禁用 {count} 个',
      metaDisabledTipAll: '当前视图内已禁用的工具数量（点击只看已禁用项）',
      enabledLabel: '已启用',
      disabledLabel: '已禁用',
      groupToolsCount: '共 {count} 个',
      groupShownCount: '显示 {shown} / {count}',
      groupDisabledCount: '{count} 已禁用',
      groupAllEnabled: '全部已启用',
      enableGroupTip: '开启「{name}」本组全部 {count} 个工具',
      disableGroupTip: '关闭「{name}」本组全部 {count} 个工具',
      enableAllInGroup: '全开',
      disableAllInGroup: '全关',
      loading: '正在读取工具列表…',
      loadError: '工具列表加载失败',
      retry: '重试',
      dismiss: '关闭',
      emptyTitle: '没有符合条件的工具',
      emptyDesc: '尝试调整搜索关键词或清除当前筛选条件。',
      emptyPresetTitle: '该预设下没有可见工具',
      emptyPresetDesc: '可以在顶部「预设」下拉切换到其他预设查看工具。',
      backToDefaultPreset: '回到默认预设',
      viewDisabledTools: '查看已禁用工具',
      clearFilters: '清除筛选',
      collapseAllGroups: '收起全部组',
      expandAllGroups: '展开全部组',
      filterSourcePrefix: '来源：{label}',
      globalScope: '全局未限定',
      agentDynamicScope: '按会话动态提供',
      agentDynamicShort: '动态',
      unloadedBadge: '当前未加载',
      detailsTitle: '查看详情',
      collapseDetails: '收起详情',
      sourceLabel: '来源',
      packageLabel: '提供包',
      entryIdLabel: '插件入口',
      mcpServerLabel: 'MCP 服务器',
      presetsLabel: '可见范围',
      categoryLabel: '所属分类',
      fullDescription: '完整描述',
      noDescription: '该工具未提供描述。',
      paramsSchema: '参数 Schema',
      schemaLoading: '正在读取定义…',
      schemaError: '参数定义读取失败',
      schemaUnloaded: '该工具当前未加载，无法读取参数定义。',
      tokenEstimateTip: '模型上下文中该工具声明的估算占用（约 {n} tokens）',
      filterCategoryTip: '筛选此分类',
      filterSourceTip: '按来源「{name}」查看全部工具',
      toggleAria: '{name} 开关',
      switchOnTooltip: '点击禁用此工具',
      switchOffTooltip: '点击启用此工具',
      actionFailed: '上次修改未能保存（已同步最新状态）：{reason}',
      loadFailedReason: '加载失败：{reason}',
      presetStandard: '传统模式',
      presetPtc: '智能体模式',
      presetMinimal: '极简模式',
      presetChat: '聊天模式',
      runtimeLabel: '宿主运行时',
      presetSourceLabel: '预设「{id}」内注册',
      savedLocallyHint: '开关状态按工具名称持久保存，重启后仍然保留；停用本插件即可恢复所有工具。',
      otherSourcesLabel: '其他来源',
    }

    const en = {
      panel: 'Tool Switch',
      title: 'Tool Switch',
      subtitle: 'Enable or disable individual tools offered to the model. Disabled tools disappear from tool declarations on the next model request across all agent presets, and execution is blocked.',
      searchPlaceholder: 'Search tool name, description, category, or source…',
      groupByCategory: 'By category',
      groupBySource: 'By source',
      presetSelectLabel: 'Select preset',
      defaultPresetTag: 'Default preset',
      presetViewHint: 'Switch presets to view tools visible in that preset. Switches apply globally.',
      ptcViewHint: 'In Agent Mode (PTC) the model directly declares only run_code (shown separately, not counted among callable tools); this list shows the tools callable inside run_code programs.',
      ptcDirectScope: 'Directly declared · Agent Mode',
      condTitle: 'Conditional tools',
      condDocName: 'document_*',
      condDocDesc: '3 tools require the office skill (Agent Mode / Legacy mode presets only)',
      condPlanName: 'exit_plan_mode',
      condPlanDesc: 'requires plan mode (Agent Mode / Legacy mode presets only)',
      condTeamName: 'team_task_*',
      condTeamDesc: '4 shared-task tools are not listed here',
      condFoot: 'Tools that only activate under conditions are not counted in the current view or total',
      teamGateOnHint: 'Visible in sessions with Agent teamwork on',
      teamGateOffHint: 'Agent teamwork off · not offered to model now',
      teamGateOnDetail: 'Offered to sessions with Agent teamwork enabled (and their team subagents)',
      teamGateOffDetail: 'Agent teamwork is currently off, so the model cannot call this tool; the switch only shows whether this plugin disables it',
      notVisibleNowHint: 'Conditional tool · not offered to model now',
      teamGateLabel: 'Agent teamwork status',
      teamGateStatusText: 'Default {mode} · enabled in {on}/{total} active sessions',
      teamModeOnWord: 'ON',
      teamModeOffWord: 'OFF',
      filterAllStatus: 'All states',
      allChip: 'All',
      filterEnabledOnly: 'Enabled only',
      filterDisabledOnly: 'Disabled only',
      kindMcp: 'MCP servers',
      kindPlugin: 'Third-party plugins',
      kindBuiltin: 'Built-in',
      kindRuntime: 'Runtime',
      catFile: 'Files & code',
      catShell: 'Shell & execution',
      catWeb: 'Web & search',
      catMcp: 'MCP tools',
      catAgent: 'Subagents & teams',
      catTask: 'Tasks & planning',
      catSession: 'Sessions & context',
      catSystem: 'System & plugins',
      catOther: 'Other tools',
      catFileDesc: 'File reads/writes, code editing, patches, and content search',
      catShellDesc: 'Shell commands, terminal sessions, code runtime, and background jobs',
      catWebDesc: 'Web search, page fetching, and network readers',
      catMcpDesc: 'External tools and resources exposed by MCP servers',
      catAgentDesc: 'Subagent delegation, messaging, and multi-agent collaboration',
      catTaskDesc: 'Todo lists, goals, plan mode, worktrees, and schedules',
      catSessionDesc: 'Skills, session search, context inspection, and archives',
      catSystemDesc: 'Plugin management, runtime inspection, deliverables, and user prompts',
      catOtherDesc: 'Tools not classified into the categories above',
      statsTotal: '{count} tools',
      metaDisabledCount: '{count} disabled',
      metaDisabledTipAll: 'Tools currently disabled in this view (click to show only disabled tools)',
      enabledLabel: 'Enabled',
      disabledLabel: 'Disabled',
      groupToolsCount: '{count} total',
      groupShownCount: '{shown} of {count}',
      groupDisabledCount: '{count} disabled',
      groupAllEnabled: 'All enabled',
      enableGroupTip: 'Enable all {count} tools in "{name}"',
      disableGroupTip: 'Disable all {count} tools in "{name}"',
      enableAllInGroup: 'All on',
      disableAllInGroup: 'All off',
      loading: 'Loading tools…',
      loadError: 'Failed to load tools',
      retry: 'Retry',
      dismiss: 'Dismiss',
      emptyTitle: 'No matching tools',
      emptyDesc: 'Try a different search term or clear the active filters.',
      emptyPresetTitle: 'No tools visible in this preset',
      emptyPresetDesc: 'Use the preset dropdown above to switch to another preset.',
      backToDefaultPreset: 'Back to default preset',
      viewDisabledTools: 'View disabled tools',
      clearFilters: 'Clear filters',
      collapseAllGroups: 'Collapse groups',
      expandAllGroups: 'Expand groups',
      filterSourcePrefix: 'Source: {label}',
      globalScope: 'Global',
      agentDynamicScope: 'Provided per session',
      agentDynamicShort: 'Dynamic',
      unloadedBadge: 'Not currently loaded',
      detailsTitle: 'View details',
      collapseDetails: 'Collapse details',
      sourceLabel: 'Source',
      packageLabel: 'Package',
      entryIdLabel: 'Plugin entry',
      mcpServerLabel: 'MCP server',
      presetsLabel: 'Availability',
      categoryLabel: 'Category',
      fullDescription: 'Description',
      noDescription: 'This tool has no description.',
      paramsSchema: 'Parameters schema',
      schemaLoading: 'Loading definition…',
      schemaError: 'Failed to load schema',
      schemaUnloaded: 'This tool is not currently loaded, so its schema is unavailable.',
      tokenEstimateTip: 'Estimated size of this tool declaration in the model context (≈{n} tokens)',
      filterCategoryTip: 'Filter to this category',
      filterSourceTip: 'View all tools from {name}',
      toggleAria: 'Toggle {name}',
      switchOnTooltip: 'Click to disable this tool',
      switchOffTooltip: 'Click to enable this tool',
      actionFailed: 'Last change was not saved (synced latest state): {reason}',
      loadFailedReason: 'Load failed: {reason}',
      presetStandard: 'Legacy mode',
      presetPtc: 'Agent Mode',
      presetMinimal: 'Minimal mode',
      presetChat: 'Chat mode',
      runtimeLabel: 'Host runtime',
      presetSourceLabel: 'Registered in preset "{id}"',
      savedLocallyHint: 'Toggle choices persist per tool name across restarts. Disable this plugin to restore every tool.',
      otherSourcesLabel: 'Other sources',
    }

    const STYLE = `
.ts-page {
box-sizing: border-box;
display: flex;
flex-direction: column;
height: 100%;
min-height: 0;
width: 100%;
background: var(--dsw-alias-bg-base);
color: var(--dsw-alias-label-primary);
font-size: 13px;
overflow: hidden;
}
.ts-head {
flex: none;
box-sizing: border-box;
border-bottom: 1px solid var(--dsw-alias-border-l1);
background: var(--dsw-alias-bg-base);
 padding: calc(14px + var(--dsh-frame-top-clearance, 0px)) clamp(20px, 4vw, 56px) 12px;
}
.ts-headInner {
max-width: 960px;
margin: 0 auto;
}
.ts-titleRow {
display: flex;
align-items: flex-start;
justify-content: space-between;
gap: 12px;
flex-wrap: wrap;
}
.ts-title {
margin: 0;
font-size: 20px;
font-weight: 600;
line-height: 28px;
color: var(--dsw-alias-label-primary);
}
.ts-subtitle {
margin: 3px 0 0;
font-size: 12.5px;
line-height: 1.5;
color: var(--dsw-alias-label-secondary);
max-width: 760px;
}
.ts-condNote {
display: flex;
align-items: flex-start;
gap: 8px;
margin: 0;
padding: 9px 12px;
border: 1px solid var(--dsw-alias-border-l3);
border-radius: 8px;
background: var(--dsw-alias-interactive-bg-hover);
font-size: 12px;
line-height: 1.65;
color: var(--dsw-alias-label-secondary);
}
.ts-condIcon {
flex: none;
display: inline-flex;
margin-top: 2px;
color: var(--dsw-alias-label-tertiary);
}
.ts-condBody {
flex: 1;
min-width: 0;
display: flex;
flex-direction: column;
gap: 2px;
}
.ts-condHead {
display: flex;
flex-wrap: wrap;
align-items: baseline;
justify-content: space-between;
gap: 2px 16px;
}
.ts-condTitle {
color: var(--dsw-alias-label-primary);
font-weight: 500;
}
.ts-condFoot {
color: var(--dsw-alias-label-tertiary);
font-size: 11.5px;
}
.ts-condList {
margin: 2px 0 0;
padding: 0;
list-style: none;
display: flex;
flex-direction: column;
gap: 3px;
}
.ts-condList li {
display: flex;
align-items: baseline;
gap: 8px;
}
.ts-condName {
flex: none;
font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
font-size: 11.5px;
line-height: 1.7;
padding: 0 5px;
border-radius: 4px;
border: 1px solid var(--dsw-alias-border-l1);
background: var(--dsw-alias-bg-layer-2);
color: var(--dsw-alias-label-primary);
}
.ts-stats {
display: flex;
flex-direction: column;
align-items: flex-end;
gap: 6px;
flex: none;
}
.ts-metaDisabledBtn {
display: inline-flex;
align-items: center;
height: 24px;
padding: 0 8px;
border-radius: 6px;
border: 1px solid var(--dsw-alias-border-l3);
background: transparent;
color: var(--dsw-alias-label-secondary);
font: inherit;
font-size: 12px;
cursor: pointer;
white-space: nowrap;
}
.ts-metaDisabledBtn b { color: var(--dsw-alias-label-primary); font-weight: 600; }
.ts-metaDisabledBtn:hover { border-color: var(--dsw-alias-state-business-primary); color: var(--dsw-alias-label-primary); }
.ts-metaDisabledBtn[aria-pressed="true"] {
border-color: var(--dsw-alias-state-business-primary);
color: var(--dsw-alias-state-business-primary);
background: var(--dsw-alias-interactive-bg-hover);
}
.ts-metaDisabledBtn[aria-pressed="true"] b { color: var(--dsw-alias-state-business-primary); }
.ts-controls {
display: flex;
align-items: center;
gap: 8px;
flex-wrap: wrap;
}
.ts-searchWrap {
position: relative;
flex: 1 1 210px;
min-width: 160px;
display: flex;
align-items: center;
}
.ts-searchIcon {
position: absolute;
left: 10px;
display: inline-flex;
color: var(--dsw-alias-label-secondary);
pointer-events: none;
}
.ts-search {
box-sizing: border-box;
width: 100%;
height: 32px;
padding: 0 28px 0 30px;
border-radius: 8px;
border: 1px solid var(--dsw-alias-border-l2);
background: var(--dsw-alias-bg-layer-1);
color: var(--dsw-alias-label-primary);
font: inherit;
font-size: 12.5px;
outline: none;
}
.ts-search::placeholder { color: var(--dsw-alias-label-secondary); }
.ts-search:focus { border-color: var(--dsw-alias-state-business-primary); }
.ts-searchClear {
position: absolute;
right: 5px;
display: inline-flex;
align-items: center;
justify-content: center;
width: 22px;
height: 22px;
border: 0;
border-radius: 50%;
background: transparent;
color: var(--dsw-alias-label-secondary);
font-size: 15px;
cursor: pointer;
}
.ts-seg {
display: inline-flex;
align-items: center;
padding: 2px;
border-radius: 8px;
background: var(--dsw-alias-bg-layer-2);
border: 1px solid var(--dsw-alias-border-l1);
flex: none;
}
.ts-segBtn {
height: 26px;
padding: 0 10px;
border: 0;
border-radius: 6px;
background: transparent;
color: var(--dsw-alias-label-secondary);
font: inherit;
font-size: 12px;
cursor: pointer;
white-space: nowrap;
}
.ts-segBtn[aria-pressed="true"] {
background: var(--dsw-alias-bg-base);
color: var(--dsw-alias-state-business-primary);
font-weight: 600;
box-shadow: 0 1px 3px rgba(0,0,0,0.14);
}
.ts-select {
box-sizing: border-box;
height: 32px;
max-width: 220px;
padding: 0 8px;
border-radius: 8px;
border: 1px solid var(--dsw-alias-border-l2);
background: var(--dsw-alias-bg-layer-1);
color: var(--dsw-alias-label-primary);
font: inherit;
font-size: 12px;
cursor: pointer;
outline: none;
}
.ts-select--preset { max-width: 280px; }
.ts-select:focus { border-color: var(--dsw-alias-state-business-primary); }
.ts-chipsRow {
display: flex;
align-items: center;
gap: 6px;
flex-wrap: wrap;
}
.ts-chip {
display: inline-flex;
align-items: center;
gap: 5px;
min-height: 26px;
padding: 0 10px;
border-radius: 999px;
border: 1px solid var(--dsw-alias-border-l1);
background: var(--dsw-alias-bg-layer-1);
color: var(--dsw-alias-label-secondary);
font: inherit;
font-size: 12px;
cursor: pointer;
white-space: nowrap;
}
.ts-chip[aria-pressed="true"] {
border-color: var(--dsw-alias-state-business-primary);
color: var(--dsw-alias-state-business-primary);
background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 10%, var(--dsw-alias-bg-layer-1));
font-weight: 500;
}
.ts-chipCount {
font-size: 11px;
opacity: 0.85;
font-variant-numeric: tabular-nums;
}
.ts-filterTag {
display: inline-flex;
align-items: center;
gap: 6px;
min-height: 24px;
padding: 0 9px;
border-radius: 999px;
border: 1px solid var(--dsw-alias-state-business-primary);
background: transparent;
color: var(--dsw-alias-state-business-primary);
font: inherit;
font-size: 11.5px;
cursor: pointer;
}
.ts-metaBar {
display: flex;
align-items: center;
justify-content: space-between;
gap: 8px;
flex-wrap: wrap;
font-size: 12px;
color: var(--dsw-alias-label-secondary);
}
.ts-metaLeft, .ts-metaActions {
display: flex;
align-items: center;
gap: 6px;
flex-wrap: wrap;
}
.ts-btn {
display: inline-flex;
align-items: center;
justify-content: center;
gap: 5px;
height: 28px;
padding: 0 10px;
border-radius: 7px;
border: 1px solid var(--dsw-alias-border-l2);
background: var(--dsw-alias-bg-layer-1);
color: var(--dsw-alias-label-primary);
font: inherit;
font-size: 12px;
cursor: pointer;
white-space: nowrap;
}
.ts-btn:disabled { opacity: 0.5; cursor: default; }
.ts-btn--ghost {
border-color: transparent;
background: transparent;
color: var(--dsw-alias-label-secondary);
}
.ts-btn--accent {
border-color: var(--dsw-alias-state-business-primary);
color: var(--dsw-alias-state-business-primary);
background: var(--dsw-alias-bg-layer-1);
}
.ts-iconBtn {
display: inline-flex;
align-items: center;
justify-content: center;
width: 28px;
height: 28px;
border-radius: 7px;
border: 1px solid var(--dsw-alias-border-l1);
background: var(--dsw-alias-bg-layer-1);
color: var(--dsw-alias-label-secondary);
cursor: pointer;
flex: none;
}
.ts-iconBtn:disabled { opacity: 0.6; cursor: default; }
.ts-page button:focus-visible, .ts-page select:focus-visible, .ts-page input:focus-visible {
outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
outline-offset: 2px;
}
@media (hover: hover) {
.ts-chip:hover, .ts-btn:hover, .ts-iconBtn:hover { border-color: var(--dsw-alias-state-business-primary); }
.ts-chip:hover { color: var(--dsw-alias-state-business-primary); }
.ts-btn--ghost:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-interactive-bg-hover); border-color: transparent; }
.ts-segBtn:hover { color: var(--dsw-alias-label-primary); }
.ts-openBtn:hover .ts-toolName { color: var(--dsw-alias-state-business-primary); }
.ts-searchClear:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.ts-sourceBadge--btn:hover { border-color: var(--dsw-alias-state-business-primary); }
.ts-catBadge--btn:hover { border-color: var(--dsw-alias-state-business-primary); color: var(--dsw-alias-state-business-primary); }
}
.ts-banner {
flex: none;
max-width: 960px;
margin: 12px auto 0;
width: calc(100% - 2 * clamp(20px, 4vw, 56px));
box-sizing: border-box;
display: flex;
align-items: center;
justify-content: space-between;
gap: 10px;
flex-wrap: wrap;
padding: 8px 12px;
border-radius: 8px;
border: 1px solid var(--dsw-alias-border-l2);
background: var(--dsw-alias-bg-layer-2);
color: var(--dsw-alias-state-error-primary);
font-size: 12px;
}
.ts-body {
flex: 1;
min-height: 0;
overflow-y: auto;
overflow-x: hidden;
box-sizing: border-box;
padding: 14px clamp(20px, 4vw, 56px) 48px;
scrollbar-width: thin;
}
.ts-bodyInner {
max-width: 960px;
margin: 0 auto;
display: flex;
flex-direction: column;
gap: 16px;
}
.ts-controlsBlock {
display: flex;
flex-direction: column;
gap: 10px;
}
.ts-group {
display: flex;
flex-direction: column;
gap: 8px;
}
.ts-groupHead {
display: flex;
align-items: center;
justify-content: space-between;
gap: 10px;
flex-wrap: wrap;
padding: 0 2px;
}
.ts-groupTitleBtn {
display: flex;
align-items: center;
gap: 8px;
min-width: 0;
flex: 1 1 200px;
flex-wrap: wrap;
padding: 4px 2px;
border: 0;
border-radius: 6px;
background: transparent;
color: var(--dsw-alias-label-primary);
font: inherit;
cursor: pointer;
text-align: left;
}
.ts-groupTitleText {
font-size: 14px;
font-weight: 600;
color: var(--dsw-alias-label-primary);
}
.ts-groupKindTag {
font-size: 10.5px;
padding: 1px 6px;
border-radius: 4px;
border: 1px solid var(--dsw-alias-border-l1);
color: var(--dsw-alias-label-secondary);
font-weight: 400;
}
.ts-subList {
display: flex;
flex-direction: column;
gap: 8px;
margin: 4px 0 10px 0;
padding: 8px 0 4px 14px;
border-left: 2px solid var(--dsw-alias-border-l3);
}
.ts-hintBox {
display: inline-flex;
align-items: center;
gap: 8px;
flex: 0 1 auto;
min-width: 0;
max-width: 100%;
box-sizing: border-box;
flex-wrap: wrap;
font-size: 12px;
line-height: 1.7;
color: var(--dsw-alias-label-secondary);
background: var(--dsw-alias-interactive-bg-hover);
border: 1px solid var(--dsw-alias-border-l3);
border-radius: 8px;
padding: 9px 12px;
margin: 0;
}
.ts-hintRow {
display: flex;
align-items: center;
justify-content: space-between;
gap: 8px;
flex-wrap: wrap;
}
.ts-hintText {
flex: 0 1 auto;
min-width: 0;
}
.ts-hintCount {
flex: none;
font-size: 11.5px;
color: var(--dsw-alias-label-tertiary);
font-variant-numeric: tabular-nums;
white-space: nowrap;
}
.ts-groupTitleStatic {
display: flex;
align-items: center;
gap: 8px;
min-width: 0;
flex: 1 1 200px;
flex-wrap: wrap;
padding: 4px 2px;
color: var(--dsw-alias-label-primary);
}
.ts-subBlock {
display: flex;
flex-direction: column;
gap: 6px;
}
.ts-subHead {
display: flex;
align-items: center;
justify-content: space-between;
gap: 8px;
flex-wrap: wrap;
}
.ts-subTitleBtn {
display: flex;
align-items: center;
gap: 6px;
min-width: 0;
flex: 1 1 160px;
flex-wrap: wrap;
padding: 3px 4px;
border: 0;
border-radius: 6px;
background: transparent;
color: var(--dsw-alias-label-primary);
font: inherit;
text-align: left;
cursor: pointer;
}
.ts-subTitleBtn:hover { background: var(--dsw-alias-interactive-bg-hover); }
.ts-subTitle {
font-size: 13px;
font-weight: 500;
}
.ts-btn--sm {
height: 24px;
padding: 0 8px;
font-size: 11.5px;
}
.ts-groupSub {
font-size: 12px;
color: var(--dsw-alias-label-secondary);
font-weight: 400;
}
.ts-groupActions {
display: flex;
align-items: center;
gap: 4px;
flex: none;
}
.ts-groupRows {
display: flex;
flex-direction: column;
gap: 6px;
}
.ts-row {
border: 1px solid var(--dsw-alias-border-l1);
border-radius: 10px;
background: var(--dsw-alias-bg-layer-1);
padding: 10px 12px;
}
.ts-row--off {
background: var(--dsw-alias-bg-layer-1);
border-style: dashed;
}
.ts-rowHead {
display: flex;
align-items: center;
justify-content: space-between;
gap: 10px;
}
.ts-openBtn {
display: flex;
align-items: center;
gap: 8px;
min-width: 0;
flex: 1 1 auto;
flex-wrap: wrap;
padding: 0;
border: 0;
border-radius: 6px;
background: transparent;
color: inherit;
font: inherit;
text-align: left;
cursor: pointer;
}
.ts-toolName {
font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
font-size: 13px;
font-weight: 600;
line-height: 1.4;
color: var(--dsw-alias-label-primary);
word-break: break-all;
transition: color 120ms ease;
}
.ts-row--off .ts-toolName { color: var(--dsw-alias-label-secondary); }
.ts-tokenEst {
font-size: 11px;
line-height: 1.4;
color: var(--dsw-alias-label-secondary);
font-variant-numeric: tabular-nums;
white-space: nowrap;
flex: none;
}
.ts-unloadedTag {
font-size: 11px;
padding: 1px 6px;
border-radius: 4px;
background: var(--dsw-alias-bg-layer-2);
color: var(--dsw-alias-label-secondary);
}
.ts-badges {
display: flex;
align-items: center;
gap: 6px;
flex-wrap: wrap;
margin-top: 6px;
padding-left: 22px;
}
.ts-sourceBadge {
display: inline-flex;
align-items: center;
gap: 5px;
max-width: 280px;
height: 22px;
padding: 0 8px;
border-radius: 5px;
border: 1px solid var(--dsw-alias-border-l1);
background: var(--dsw-alias-bg-layer-2);
color: var(--dsw-alias-label-primary);
font: inherit;
font-size: 11.5px;
box-sizing: border-box;
}
.ts-sourceBadge--btn { cursor: pointer; }
.ts-sourceBadge--static { cursor: default; }
.ts-sourceDot {
width: 6px;
height: 6px;
border-radius: 50%;
flex: none;
}
.ts-sourceText {
overflow: hidden;
text-overflow: ellipsis;
white-space: nowrap;
}
.ts-sourceKindTag {
font-size: 10px;
color: var(--dsw-alias-label-secondary);
flex: none;
}
.ts-catBadge {
display: inline-flex;
align-items: center;
height: 22px;
padding: 0 7px;
border-radius: 5px;
font: inherit;
font-size: 11px;
color: var(--dsw-alias-label-secondary);
background: transparent;
border: 1px solid var(--dsw-alias-border-l1);
box-sizing: border-box;
}
.ts-catBadge--btn { cursor: pointer; }
.ts-catBadge--static { cursor: default; }
.ts-scopeText {
font-size: 11px;
color: var(--dsw-alias-label-secondary);
}
.ts-summary {
margin: 6px 0 0;
padding-left: 22px;
font-size: 12px;
line-height: 1.45;
color: var(--dsw-alias-label-secondary);
overflow: hidden;
text-overflow: ellipsis;
white-space: nowrap;
}
.ts-rowControls {
flex: none;
display: flex;
align-items: center;
gap: 10px;
}
.ts-stateLabel {
font-size: 12px;
color: var(--dsw-alias-label-secondary);
min-width: 42px;
text-align: right;
}
.ts-switch {
box-sizing: border-box;
position: relative;
flex: 0 0 auto;
width: 36px;
height: 20px;
padding: 2px;
border: 0;
border-radius: 999px;
corner-shape: round;
background: var(--dsw-alias-border-l3);
cursor: pointer;
}
.ts-switch[aria-checked='true'] { background: var(--dsw-alias-brand-primary); }
.ts-switch:disabled { cursor: default; opacity: 0.5; }
.ts-switch:focus-visible {
outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
outline-offset: 2px;
}
.ts-switchThumb {
display: block;
width: 16px;
height: 16px;
border-radius: 50%;
corner-shape: round;
background: var(--dsw-alias-label-primary-foreground);
transition: transform 120ms ease;
}
.ts-switch[aria-checked='false'] .ts-switchThumb { background: var(--dsw-alias-switch-thumb); }
.ts-switch[aria-checked='true'] .ts-switchThumb { transform: translateX(16px); }
@media (prefers-reduced-motion: reduce) {
.ts-switch, .ts-switchThumb, .ts-toolName, .ts-chevron { transition: none !important; }
}
.ts-detail {
margin-top: 10px;
padding-top: 10px;
border-top: 1px solid var(--dsw-alias-border-l1);
display: flex;
flex-direction: column;
gap: 10px;
}
.ts-detailGrid {
display: grid;
grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
gap: 8px 20px;
font-size: 12px;
}
.ts-detailItem {
display: flex;
align-items: baseline;
gap: 8px;
min-width: 0;
flex-wrap: wrap;
}
.ts-detailKey { color: var(--dsw-alias-label-secondary); flex: none; }
.ts-detailVal {
color: var(--dsw-alias-label-primary);
font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
font-size: 11.5px;
word-break: break-all;
}
.ts-detailText {
margin: 0;
font-size: 12.5px;
line-height: 1.6;
color: var(--dsw-alias-label-primary);
white-space: pre-wrap;
word-break: break-word;
}
.ts-pre {
margin: 0;
max-height: 280px;
overflow: auto;
padding: 10px 12px;
border-radius: 8px;
background: var(--dsw-alias-bg-layer-2);
border: 1px solid var(--dsw-alias-border-l1);
font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
font-size: 11.5px;
line-height: 1.5;
color: var(--dsw-alias-label-primary);
}
.ts-subHead {
font-size: 11.5px;
font-weight: 600;
color: var(--dsw-alias-label-secondary);
margin-bottom: 5px;
}
.ts-stateBox {
padding: 48px 20px;
text-align: center;
color: var(--dsw-alias-label-secondary);
}
.ts-stateBox h3 {
margin: 0 0 8px;
font-size: 15px;
font-weight: 600;
color: var(--dsw-alias-label-primary);
}
.ts-stateBox p { margin: 0 0 16px; font-size: 12.5px; }
.ts-footHint {
margin: 8px 0 0;
text-align: center;
font-size: 11.5px;
line-height: 1.7;
color: var(--dsw-alias-label-secondary);
}
@media (max-width: 640px) {
.ts-chipsRow { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; padding-bottom: 2px; }
.ts-chip { flex: none; }
.ts-badges, .ts-summary { padding-left: 0; }
}
@media (max-width: 520px) {
.ts-stateLabel { display: none; }
.ts-sourceBadge { max-width: 170px; }
.ts-groupActions { margin-left: auto; }
}
@media (pointer: coarse) {
.ts-search { font-size: 16px; }
}
`

    const memoize = (fn) => (typeof React.memo === 'function' ? React.memo(fn) : fn)

    const CATEGORY_LABEL_KEY = {
      file: 'catFile', shell: 'catShell', web: 'catWeb', mcp: 'catMcp', agent: 'catAgent',
      task: 'catTask', session: 'catSession', system: 'catSystem', other: 'catOther',
    }
    const CATEGORY_DESC_KEY = {
      file: 'catFileDesc', shell: 'catShellDesc', web: 'catWebDesc', mcp: 'catMcpDesc', agent: 'catAgentDesc',
      task: 'catTaskDesc', session: 'catSessionDesc', system: 'catSystemDesc', other: 'catOtherDesc',
    }
    const KIND_ORDER = { plugin: 0, mcp: 1, builtin: 2, runtime: 3 }
    const KINDS = ['mcp', 'plugin', 'builtin', 'runtime']
    const KIND_LABEL_KEY = { mcp: 'kindMcp', plugin: 'kindPlugin', builtin: 'kindBuiltin' }
    const PRESET_I18N_KEY = { standard: 'presetStandard', ptc: 'presetPtc', minimal: 'presetMinimal', chat: 'presetChat' }
    const DEFAULT_STATUS_FILTER = 'enabled'
    const DOT_COLOR = { mcp: 'var(--dsw-alias-state-business-primary)', plugin: 'var(--dsw-alias-state-success-primary)' }
    const SR_ONLY_STYLE = { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: 0 }
    const FONT_INHERIT = { fontFamily: 'inherit' }
    const MUTED_12_STYLE = { fontSize: 12, color: 'var(--dsw-alias-label-secondary)' }
    const SCHEMA_ERR_STYLE = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 12, color: 'var(--dsw-alias-state-error-primary)' }
    const ACCENT_TEXT_STYLE = { color: 'var(--dsw-alias-state-business-primary)' }

    function interpolate(str, params) {
      return params ? String(str).replace(/\{(\w+)\}/g, (_, k) => (params[k] !== undefined ? String(params[k]) : '{' + k + '}')) : String(str)
    }

    function Svg({ size = 16, children, style }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, style: { display: 'block', flex: 'none', ...style } }, children)
    }

    function Chevron({ open }) {
      return h('svg', { className: 'ts-chevron', width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, style: { transform: open ? 'rotate(90deg)' : 'none', transition: 'transform 120ms ease', flex: 'none', color: 'var(--dsw-alias-label-secondary)' } }, h('path', { d: 'M9 6l6 6-6 6' }))
    }

    function PanelGlyph({ size = 18 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', 'aria-hidden': true, style: { display: 'block' } },
        h('line', { x1: 4, y1: 7, x2: 6.6, y2: 7 }), h('line', { x1: 11.4, y1: 7, x2: 20, y2: 7 }), h('circle', { cx: 9, cy: 7, r: 2.2 }),
        h('line', { x1: 4, y1: 12, x2: 12.6, y2: 12 }), h('line', { x1: 17.4, y1: 12, x2: 20, y2: 12 }), h('circle', { cx: 15, cy: 12, r: 2.2 }),
        h('line', { x1: 4, y1: 17, x2: 5.6, y2: 17 }), h('line', { x1: 10.4, y1: 17, x2: 20, y2: 17 }), h('circle', { cx: 8, cy: 17, r: 2.2 }))
    }

    function SwitchControl({ checked, onChange, label, disabled, title }) {
      return h('button', { type: 'button', role: 'switch', 'aria-checked': checked, 'aria-label': label, title: title || label, disabled: Boolean(disabled), className: 'ts-switch', onClick: () => onChange(!checked) }, h('span', { className: 'ts-switchThumb' }))
    }

    const detailDomId = (name) => 'ts-detail-' + name.replace(/[^A-Za-z0-9_-]/g, '_')

    const shared = { store: null, t: (key, params) => interpolate(zh[key] || key, params), subscribeLocale: () => () => {}, localeRevision: () => 0 }

    function sameTool(a, b) {
      return a === b || (a.enabled === b.enabled && a.summary === b.summary && a.tokenEstimate === b.tokenEstimate && a.category === b.category
        && a.modelVisibleNow === b.modelVisibleNow && a.featureGate === b.featureGate && a.globalVisible === b.globalVisible
        && a.agentDynamic === b.agentDynamic && a.agentCount === b.agentCount && a.unloaded === b.unloaded
        && (a.source === b.source || (a.source.key === b.source.key && a.source.shortLabel === b.source.shortLabel))
          && (a.altPackages || []).join(',') === (b.altPackages || []).join(',')
          && (a.presets || []).join(',') === (b.presets || []).join(','))
    }

    // Reuse previous tool objects when unchanged so React.memo skips re-rendering untouched rows after full refreshes.
    function reconcileData(prev, next) {
      if (!prev || !next || !Array.isArray(prev.tools) || !Array.isArray(next.tools)) return next
      const prevByName = new Map(prev.tools.map(t => [t.name, t]))
      const prevSrc = new Map((prev.sources || []).map(s => [s.key, s]))
      let changed = prev.tools.length !== next.tools.length || prev.stats !== next.stats
      const sources = (next.sources || []).map(s => {
        const p = prevSrc.get(s.key)
        return p && p.count === s.count && p.label === s.label && p.kind === s.kind ? p : s
      })
      const tools = next.tools.map((t, i) => {
        const p = prevByName.get(t.name)
        if (!p || prev.tools[i] !== p) changed = true
        return p && sameTool(p, t) ? p : t
      })
      if (!changed && prev.tools.every((t, i) => t === tools[i]) && prev.sources === next.sources) return prev
      const sameSources = (prev.sources || []).length === sources.length && sources.every((s, i) => s === prev.sources[i])
      return { ...next, tools, sources: sameSources ? prev.sources : sources }
    }

    function patchToolsEnabled(data, setEnabled) {
      if (!data) return data
      let changed = false, enabledCount = 0
      const tools = data.tools.map(t => {
        const next = setEnabled(t)
        if (next !== t) changed = true
        if (next.enabled) enabledCount++
        return next
      })
      if (!changed) return data
      return { ...data, tools, stats: { ...data.stats, enabled: enabledCount, disabled: tools.length - enabledCount } }
    }

    function createStore() {
      let state = { status: 'idle', data: null, revision: -1, actionError: null, loadError: null, busyBulk: false, pendingNames: new Set() }
      const listeners = new Set()
      const pendingCounts = new Map() // name -> in-flight count (handles rapid repeated clicks without flicker)
      const pendingDesired = new Map() // name -> latest desired enabled while count > 0
      let inflightRefresh = null
      let mutationQueue = Promise.resolve()
      let mutationSeq = 0

      const setState = (patch) => { state = { ...state, ...patch }; for (const fn of [...listeners]) { try { fn() } catch { /* ignore */ } } }
      const overlayPending = (data) => patchToolsEnabled(data, t => {
        const want = pendingDesired.get(t.name)
        return want !== undefined && t.enabled !== want ? { ...t, enabled: want } : t
      })
      const settleNames = (names) => {
        for (const n of names) {
          const c = (pendingCounts.get(n) || 1) - 1
          if (c <= 0) { pendingCounts.delete(n); pendingDesired.delete(n) }
          else pendingCounts.set(n, c)
        }
        return new Set(pendingCounts.keys())
      }

      async function refresh(opts = {}) {
        if (inflightRefresh) return opts.force ? inflightRefresh.then(() => refresh(opts)) : inflightRefresh
        const silent = opts.silent === true, force = opts.force === true
        if (!silent) setState({ status: state.data ? 'ready' : 'loading' })
        const startSeq = mutationSeq
        inflightRefresh = (async () => {
          try {
            const qs = !force && state.revision >= 0 ? '?rev=' + encodeURIComponent(state.revision) : '?refresh=1'
            const res = await fetch(API_BASE + '/state' + qs, { method: 'GET', cache: 'no-store', signal: AbortSignal.timeout(20000) })
            const body = await res.json().catch(() => null)
            if (!res.ok || body?.ok !== true) throw new Error(body?.error?.message || 'HTTP ' + res.status)
            if (mutationSeq !== startSeq) return
            if (body.unchanged) { if (state.status !== 'ready') setState({ status: 'ready' }); return }
            setState({ status: 'ready', data: overlayPending(reconcileData(state.data, body.data)), revision: typeof body.revision === 'number' ? body.revision : state.revision, loadError: null })
          } catch (err) {
            if (state.status !== 'ready' && !state.data) setState({ status: 'error', loadError: String(err?.message || err) })
          } finally {
            inflightRefresh = null
          }
        })()
        return inflightRefresh
      }

      function mutate(path, payload, snapshotNames, isBulk) {
        const names = snapshotNames()
        const desired = payload.enabled
        for (const n of names) { pendingCounts.set(n, (pendingCounts.get(n) || 0) + 1); pendingDesired.set(n, desired) }
        // Optimistic UI applies immediately on click, before earlier queued requests finish.
        setState({ pendingNames: new Set(pendingCounts.keys()), busyBulk: isBulk ? true : state.busyBulk, data: overlayPending(state.data) })

        const run = async () => {
          try {
            const res = await fetch(API_BASE + '/' + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload), signal: AbortSignal.timeout(20000) })
            const body = await res.json().catch(() => null)
            mutationSeq++
            if (!res.ok || body?.ok !== true) throw new Error(body?.error?.message || 'HTTP ' + res.status)
            setState({
              pendingNames: settleNames(names),
              busyBulk: false,
              data: body.data ? overlayPending(reconcileData(state.data, body.data)) : overlayPending(state.data),
              revision: typeof body.revision === 'number' ? Math.max(state.revision, body.revision) : state.revision,
              status: 'ready',
              actionError: null,
            })
          } catch (err) {
            mutationSeq++
            setState({ pendingNames: settleNames(names), busyBulk: false, actionError: String(err?.message || err) })
            refresh({ force: true, silent: true })
          }
        }
        const next = mutationQueue.then(run, run)
        mutationQueue = next.catch(() => {})
        return next
      }

      return {
        getSnapshot: () => state,
        subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn) },
        refresh,
        toggleTool: (name, enabled) => mutate('toggle', { name, enabled }, () => [name], false),
        toggleMany: (names, enabled) => mutate('bulk', { names, enabled }, () => names, true),
        clearActionError: () => setState({ actionError: null }),
      }
    }

    const haystackCache = new WeakMap()
    function searchHaystack(tool, catLabel, localeRev) {
      const hit = haystackCache.get(tool)
      if (hit && hit.rev === localeRev && hit.cat === catLabel) return hit.text
      const s = tool.source
      const text = [tool.name, tool.summary || '', catLabel, s.label || '', s.shortLabel || '', s.pluginTitle || '', s.packageName || '', s.mcpServer || '', s.entryId || '', ...(tool.altPackages || [])].join('\n').toLowerCase()
      haystackCache.set(tool, { rev: localeRev, cat: catLabel, text })
      return text
    }

    const kv = (key, label, value, mono = true) => h('div', { key, className: 'ts-detailItem' },
      h('span', { className: 'ts-detailKey' }, label),
      h('span', { className: 'ts-detailVal', style: mono ? undefined : FONT_INHERIT }, value))

    function ToolRow(props) {
      const { tool, pending, bulkBusy, expanded, schemaEntry, groupBy, categoryFilter, t, presetCount, sourceText, categoryLabel, agentTeamGate, readOnly, onToggleTool, onToggleDetail, onLoadSchema, onJumpSource, onJumpCategory, presetLabel } = props
      const s = tool.source
      const alt = tool.altPackages && tool.altPackages.length
      const scopeHint = tool.unloaded ? ''
        : tool.ptcDirect ? t('ptcDirectScope')
          : tool.featureGate === 'agent-team' ? (tool.modelVisibleNow ? t('teamGateOnHint') : t('teamGateOffHint'))
            : !tool.modelVisibleNow ? t('notVisibleNowHint')
              : tool.agentDynamic ? t('agentDynamicScope')
                : ''
      const scopeAccent = !tool.unloaded && (tool.featureGate === 'agent-team' ? !tool.modelVisibleNow : tool.modelVisibleNow === false)
      const srcTitle = [
        s.pluginTitle ? s.pluginTitle + ' (' + (s.packageName || s.label) + ')' : (s.packageName || s.label),
        alt ? t('otherSourcesLabel') + ': ' + tool.altPackages.join(', ') : null,
        s.entryId ? 'entry: ' + s.entryId : null,
      ].filter(Boolean).join(' · ')

      const sourceInner = [
        h('span', { key: 'dot', className: 'ts-sourceDot', style: { background: DOT_COLOR[s.kind] || 'var(--dsw-alias-label-tertiary)' } }),
        h('span', { key: 'txt', className: 'ts-sourceText' }, sourceText),
        s.kind === 'mcp' ? h('span', { key: 'mcp', className: 'ts-sourceKindTag' }, 'MCP') : null,
        alt ? h('span', { key: 'alt', className: 'ts-sourceKindTag' }, '+' + tool.altPackages.length) : null,
      ]
      const sourceInteractive = !readOnly && groupBy !== 'source'
      const sourceProps = {
        className: 'ts-sourceBadge ' + (sourceInteractive ? 'ts-sourceBadge--btn' : 'ts-sourceBadge--static'),
        title: sourceInteractive ? t('filterSourceTip', { name: sourceText }) + '\n' + srcTitle : srcTitle,
      }
      const categoryInteractive = !readOnly && !(groupBy === 'category' && categoryFilter === tool.category)

      let detail = null
      if (expanded) {
        const st = schemaEntry
        const descText = st?.data?.description || (st?.loading ? t('schemaLoading') : (tool.summary || t('noDescription')))
        let scopeVal
        if (tool.unloaded) scopeVal = t('unloadedBadge')
        else if (tool.ptcDirect) scopeVal = t('ptcDirectScope')
        else if (tool.featureGate === 'agent-team') scopeVal = t(tool.modelVisibleNow ? 'teamGateOnDetail' : 'teamGateOffDetail')
        else if (!tool.modelVisibleNow) scopeVal = t('notVisibleNowHint')
        else if (tool.globalVisible && (presetCount === 0 || tool.presets.length === presetCount)) scopeVal = t('globalScope')
        else if (tool.presets.length) scopeVal = (tool.agentDynamic ? t('agentDynamicShort') + ' · ' : '') + tool.presets.map(presetLabel).join(' · ')
        else scopeVal = t('agentDynamicScope')

        detail = h('div', { className: 'ts-detail', id: detailDomId(tool.name) },
          h('div', null, h('div', { className: 'ts-subHead' }, t('fullDescription')), h('p', { className: 'ts-detailText' }, descText)),
          h('div', { className: 'ts-detailGrid' },
            kv('cat', t('categoryLabel'), categoryLabel, false),
            s.packageName ? kv('pkg', t('packageLabel'), s.packageName) : null,
            alt ? kv('alt', t('otherSourcesLabel'), tool.altPackages.join(', ')) : null,
            s.mcpServer ? kv('mcp', t('mcpServerLabel'), s.mcpServer) : null,
            s.entryId ? kv('entry', t('entryIdLabel'), s.entryId) : null,
            kv('scope', t('presetsLabel'), scopeVal, false),
            agentTeamGate ? kv('tg', t('teamGateLabel'), t('teamGateStatusText', { mode: t(agentTeamGate.defaultEnabled ? 'teamModeOnWord' : 'teamModeOffWord'), on: agentTeamGate.enabledAgentCount, total: agentTeamGate.agentCount }), false) : null),
          h('div', null,
            h('div', { className: 'ts-subHead' }, t('paramsSchema')),
            tool.unloaded ? h('div', { style: MUTED_12_STYLE }, t('schemaUnloaded'))
              : st?.loading ? h('div', { style: MUTED_12_STYLE }, t('schemaLoading'))
                : st?.error ? h('div', { style: SCHEMA_ERR_STYLE }, h('span', null, t('schemaError') + ': ' + st.error), h('button', { type: 'button', className: 'ts-btn', onClick: () => onLoadSchema(tool.name, true) }, t('retry')))
                  : st?.data ? h('pre', { className: 'ts-pre' }, JSON.stringify(st.data.parameters, null, 2)) : null),
        )
      }

      return h('div', { className: 'ts-row' + (tool.enabled ? '' : ' ts-row--off'), 'data-tool-name': tool.name },
        h('div', { className: 'ts-rowHead' },
          h('button', { type: 'button', className: 'ts-openBtn', 'aria-expanded': expanded, 'aria-controls': detailDomId(tool.name), title: t(expanded ? 'collapseDetails' : 'detailsTitle'), onClick: () => onToggleDetail(tool.name, expanded, tool.unloaded) },
            h(Chevron, { open: expanded }),
            h('span', { className: 'ts-toolName' }, tool.name),
            tool.tokenEstimate ? h('span', { className: 'ts-tokenEst', title: t('tokenEstimateTip', { n: tool.tokenEstimate }) }, '≈' + tool.tokenEstimate) : null,
            tool.unloaded ? h('span', { className: 'ts-unloadedTag' }, t('unloadedBadge')) : null),
          readOnly ? null : h('div', { className: 'ts-rowControls' },
            h('span', { className: 'ts-stateLabel' }, t(tool.enabled ? 'enabledLabel' : 'disabledLabel')),
            h(SwitchControl, { checked: tool.enabled, disabled: pending || bulkBusy, label: t('toggleAria', { name: tool.name }), title: t(tool.enabled ? 'switchOnTooltip' : 'switchOffTooltip'), onChange: (next) => onToggleTool(tool.name, next) }))),
        h('div', { className: 'ts-badges' },
          sourceInteractive
            ? h('button', { type: 'button', ...sourceProps, onClick: () => onJumpSource(s.key) }, sourceInner)
            : h('span', sourceProps, sourceInner),
          categoryInteractive
            ? h('button', { type: 'button', className: 'ts-catBadge ts-catBadge--btn', title: t('filterCategoryTip'), onClick: () => onJumpCategory(tool.category) }, categoryLabel)
            : h('span', { className: 'ts-catBadge ts-catBadge--static' }, categoryLabel),
          scopeHint ? h('span', { className: 'ts-scopeText', style: scopeAccent ? ACCENT_TEXT_STYLE : undefined }, scopeHint) : null),
        tool.summary && !expanded ? h('p', { className: 'ts-summary' }, tool.summary) : null,
        detail)
    }
    const MemoToolRow = memoize(ToolRow)

    function ToolSwitchPanel() {
      const store = shared.store
      const snap = useSyncExternalStore(store.subscribe, store.getSnapshot)
      const localeTick = useSyncExternalStore(shared.subscribeLocale, shared.localeRevision)
      const t = useMemo(() => { void localeTick; return shared.t }, [localeTick])

      const [query, setQuery] = useState('')
      const [groupBy, setGroupBy] = useState('source')
      const [statusFilter, setStatusFilter] = useState(DEFAULT_STATUS_FILTER)
      const [sourceFilter, setSourceFilter] = useState('all')
      const [categoryFilter, setCategoryFilter] = useState('all')
      const [kindFilter, setKindFilter] = useState('all')
      const [presetFilter, setPresetFilter] = useState(null)
      const [keepVisible, setKeepVisible] = useState(() => new Set())
      const [groupFold, setGroupFold] = useState(() => ({ defaultCollapsed: true, searchExpanded: false, overrides: {} }))
      const [expandedTools, setExpandedTools] = useState(() => new Set())
      const [schemas, setSchemas] = useState({})
      const schemaCacheRef = useRef(new Map())

      useEffect(() => { setKeepVisible(new Set()) }, [statusFilter, query])
      useEffect(() => { if (snap.status === 'idle') store.refresh() }, [store, snap.status])
      // Poll for updates only while the panel is mounted; skip while the tab is hidden.
      useEffect(() => {
        store.refresh({ silent: true })
        const timer = setInterval(() => { if (typeof document === 'undefined' || document.visibilityState === 'hidden') return; store.refresh({ silent: true }) }, 5000)
        return () => clearInterval(timer)
      }, [store])
      useEffect(() => {
        if (sourceFilter !== 'all' && snap.data && !snap.data.sources.some(s => s.key === sourceFilter)) setSourceFilter('all')
      }, [snap.data, sourceFilter])

      const presetsList = snap.data?.presets
      const categoriesList = snap.data?.categories
      const sourcesList = snap.data?.sources
      const featureGates = snap.data?.featureGates
      const ptcDirect = snap.data?.ptcDirect

      const categoryLabel = useCallback((cat) => t(CATEGORY_LABEL_KEY[cat] || 'catOther'), [t])
      const presetLabel = useCallback((pid) => PRESET_I18N_KEY[pid] ? t(PRESET_I18N_KEY[pid]) : (presetsList?.find(p => p.id === pid)?.label || pid), [t, presetsList])
      const sourceLabel = useCallback((src) => {
        if (!src || src.kind === 'runtime') return src?.presetId ? t('presetSourceLabel', { id: presetLabel(src.presetId) }) : t('runtimeLabel')
        return src.shortLabel || src.label
      }, [t, presetLabel])
      const kindLabel = useCallback((kind) => t(KIND_LABEL_KEY[kind] || 'kindRuntime'), [t])

      const tools = snap.data?.tools || []
      const presetCount = presetsList?.length || 0
      const presetFilterOptions = useMemo(() => {
        const roster = presetsList || []
        const rosterIds = new Set(roster.map(p => p.id))
        const seen = new Set()
        const extra = []
        for (const tool of tools) {
          if (!tool.presets || tool.presets.length === 0) continue
          for (const pid of tool.presets) if (!rosterIds.has(pid) && !seen.has(pid)) { seen.add(pid); extra.push(pid) }
        }
        extra.sort()
        const formatPresetLabel = (id, isDefault = false) => {
          const name = presetLabel(id)
          const base = name && name.trim().toLowerCase() === String(id).toLowerCase() ? name : name + ' (' + id + ')'
          return base + (isDefault ? ' · ' + t('defaultPresetTag') : '')
        }
        const opts = [
          ...roster.map(p => ({ id: p.id, label: formatPresetLabel(p.id, p.isDefault) })),
          ...extra.map(id => ({ id, label: formatPresetLabel(id) })),
        ]
        return opts
      }, [presetsList, tools, presetLabel, t])
      const hasPresetRoster = (presetsList || []).length > 0
      const defaultPresetId = useMemo(() => {
        const roster = presetsList || []
        const def = roster.find(p => p.isDefault) || roster[0]
        return def ? def.id : null
      }, [presetsList])
      const activePreset = useMemo(() => {
        if (!hasPresetRoster) return null
        if (presetFilter !== null && presetFilterOptions.some(p => p.id === presetFilter)) return presetFilter
        if (defaultPresetId !== null && presetFilterOptions.some(p => p.id === defaultPresetId)) return defaultPresetId
        return presetFilterOptions[0]?.id ?? null
      }, [hasPresetRoster, presetFilter, presetFilterOptions, defaultPresetId])
      useEffect(() => {
        if (presetFilter === null) return
        if (!presetFilterOptions.some(p => p.id === presetFilter)) setPresetFilter(null)
      }, [presetFilter, presetFilterOptions])
      const trimmedQuery = query.trim().toLowerCase()
      const queryHasText = query.trim() !== ''
      const hasActiveFilters = queryHasText || statusFilter !== DEFAULT_STATUS_FILTER || sourceFilter !== 'all' || categoryFilter !== 'all' || kindFilter !== 'all'

      useEffect(() => {
        setGroupFold({ defaultCollapsed: true, searchExpanded: queryHasText, overrides: {} })
      }, [queryHasText, groupBy, categoryFilter, kindFilter, activePreset, statusFilter, sourceFilter])

      const isGroupCollapsed = useCallback((key) => {
        const ov = groupFold.overrides[key]
        return ov !== undefined ? ov : (groupFold.searchExpanded ? false : groupFold.defaultCollapsed)
      }, [groupFold])

      const clearFilters = useCallback(() => {
        setQuery(''); setStatusFilter(DEFAULT_STATUS_FILTER); setSourceFilter('all'); setCategoryFilter('all'); setKindFilter('all')
      }, [])

      // Single pass computes visible tools, facet counts, and in-view disabled count together.
      const { visibleTools, categoryFacets, kindCounts, disabledInScope } = useMemo(() => {
        const categories = categoriesList || []
        const catCounts = new Map(categories.map(c => [c, 0]))
        const kCounts = { mcp: 0, plugin: 0, builtin: 0, runtime: 0 }
        const vis = []
        let disabledInView = 0

        for (const tool of tools) {
          if (sourceFilter !== 'all' && tool.source.key !== sourceFilter) continue
          if (activePreset !== null) {
            const ps = tool.presets
            if (!Array.isArray(ps) || !ps.includes(activePreset)) continue
          }
          if (trimmedQuery && !searchHaystack(tool, categoryLabel(tool.category), localeTick).includes(trimmedQuery)) continue

          const kindOk = kindFilter === 'all' || tool.source.kind === kindFilter
          const catOk = categoryFilter === 'all' || tool.category === categoryFilter
          const statusOk = statusFilter === 'all' || keepVisible.has(tool.name) || (statusFilter === 'enabled' ? tool.enabled : !tool.enabled)

          if (!tool.enabled && kindOk && catOk) disabledInView++
          if (catOk && statusOk) kCounts[tool.source.kind] = (kCounts[tool.source.kind] || 0) + 1
          if (kindOk && statusOk) catCounts.set(tool.category, (catCounts.get(tool.category) || 0) + 1)
          if (kindOk && catOk && statusOk) vis.push(tool)
        }
        const catFacets = categories.map(id => ({ id, count: catCounts.get(id) || 0 })).filter(x => x.count > 0 || categoryFilter === x.id)
        return { visibleTools: vis, categoryFacets: catFacets, kindCounts: kCounts, disabledInScope: disabledInView }
      }, [tools, trimmedQuery, sourceFilter, activePreset, kindFilter, categoryFilter, statusFilter, keepVisible, categoriesList, categoryLabel, localeTick])

      // Pre-index preset-scoped full group lists in O(N) instead of re-filtering all tools per row.
      const groups = useMemo(() => {
        const inPreset = (item) => activePreset === null
          ? true
          : Array.isArray(item.presets) && item.presets.includes(activePreset)
        const isSource = groupBy === 'source'
        const fullByGroup = new Map()
        for (const tool of tools) {
          if (!inPreset(tool)) continue
          const fk = isSource ? tool.source.key : tool.category
          let arr = fullByGroup.get(fk)
          if (!arr) fullByGroup.set(fk, (arr = []))
          arr.push(tool)
        }

        const map = new Map()
        for (const tool of visibleTools) {
          const groupId = isSource ? tool.source.key : tool.category
          const key = isSource ? 'l1:s:' + groupId : 'l1:c:' + groupId
          let g = map.get(key)
          if (!g) {
            const title = isSource ? sourceLabel(tool.source) : categoryLabel(tool.category)
            g = {
              key, groupKind: isSource ? 'source' : 'category', groupId, title,
              kindTag: isSource ? kindLabel(tool.source.kind) : null,
              subtitle: isSource
                ? (tool.source.kind === 'mcp' ? null : (tool.source.pluginTitle || (tool.source.packageName && tool.source.packageName !== title ? tool.source.packageName : null)))
                : t(CATEGORY_DESC_KEY[tool.category] || 'catOtherDesc'),
              groupFull: fullByGroup.get(groupId) || [],
              items: [],
            }
            map.set(key, g)
          }
          g.items.push(tool)
        }

        const list = [...map.values()]
        for (const g of list) {
          const kMap = new Map()
          for (const tool of g.items) {
            const kind = tool.source.kind
            let k = kMap.get(kind)
            if (!k) kMap.set(kind, (k = { key: g.key + '|k:' + kind, groupId: kind, title: kindLabel(kind), groupFull: [], items: [] }))
            k.items.push(tool)
          }
          for (const item of g.groupFull) { const k = kMap.get(item.source.kind); if (k) k.groupFull.push(item) }
          g.kinds = [...kMap.values()].sort((a, b) => (KIND_ORDER[a.groupId] ?? 4) - (KIND_ORDER[b.groupId] ?? 4))
          g.showKinds = g.kinds.length > 1
        }

        if (groupBy === 'category') {
          const catOrder = categoriesList || []
          list.sort((a, b) => catOrder.indexOf(a.groupId) - catOrder.indexOf(b.groupId))
        } else {
          list.sort((a, b) => (KIND_ORDER[a.items[0].source.kind] ?? 4) - (KIND_ORDER[b.items[0].source.kind] ?? 4) || a.title.localeCompare(b.title))
        }
        return list
      }, [tools, visibleTools, groupBy, activePreset, categoryLabel, sourceLabel, kindLabel, t, categoriesList])

      const allVisibleCollapseKeys = useMemo(() => {
        const keys = []
        for (const g of groups) { keys.push(g.key); if (g.showKinds) for (const k of g.kinds) keys.push(k.key) }
        return keys
      }, [groups])

      const toggleGroupCollapse = (key) => {
        setGroupFold(prev => {
          const cur = prev.overrides[key] !== undefined ? prev.overrides[key] : (prev.searchExpanded ? false : prev.defaultCollapsed)
          return { ...prev, overrides: { ...prev.overrides, [key]: !cur } }
        })
      }

      const loadSchema = useCallback(async (name, force = false) => {
        if (!force && schemaCacheRef.current.has(name)) {
          setSchemas(prev => ({ ...prev, [name]: { loading: false, data: schemaCacheRef.current.get(name) } }))
          return
        }
        setSchemas(prev => ({ ...prev, [name]: { loading: true } }))
        try {
          const res = await fetch(API_BASE + '/schema?name=' + encodeURIComponent(name), { signal: AbortSignal.timeout(15000) })
          const body = await res.json().catch(() => null)
          if (!res.ok || !body?.ok) throw new Error(body?.error?.message || 'HTTP ' + res.status)
          schemaCacheRef.current.set(name, body.data)
          setSchemas(prev => ({ ...prev, [name]: { loading: false, data: body.data } }))
        } catch (err) {
          setSchemas(prev => ({ ...prev, [name]: { loading: false, error: String(err?.message || err) } }))
        }
      }, [])

      const onToggleDetail = useCallback((name, wasExpanded, unloaded) => {
        setExpandedTools(prev => { const next = new Set(prev); if (next.has(name)) next.delete(name); else next.add(name); return next })
        if (!wasExpanded && !unloaded) loadSchema(name)
      }, [loadSchema])
      const onLoadSchema = useCallback((name, force) => { loadSchema(name, force) }, [loadSchema])
      const onToggleTool = useCallback((name, enabled) => {
        setKeepVisible(prev => { const n = new Set(prev); n.add(name); return n })
        store.toggleTool(name, enabled)
      }, [store])
      const onJumpSource = useCallback((key) => {
        setGroupBy('source'); setQuery(''); setStatusFilter('all'); setCategoryFilter('all'); setKindFilter('all'); setSourceFilter(key)
      }, [])
      const onJumpCategory = useCallback((cat) => {
        setGroupBy('category'); setCategoryFilter(cat); setQuery(''); setStatusFilter('all'); setSourceFilter('all'); setKindFilter('all')
      }, [])

      const groupCountText = (shownCount, fullItems) => {
        const fullCount = fullItems.length
        let disabled = 0
        for (const x of fullItems) if (!x.enabled) disabled++
        const lead = fullCount === shownCount ? t('groupToolsCount', { count: fullCount }) : t('groupShownCount', { shown: shownCount, count: fullCount })
        return lead + ' · ' + (disabled > 0 ? t('groupDisabledCount', { count: disabled }) : t('groupAllEnabled'))
      }

      const renderGroupBulk = (groupFull, titleName, small = false) => {
        const fullCount = groupFull.length
        if (fullCount === 0) return null
        let disabled = 0
        for (const x of groupFull) if (!x.enabled) disabled++
        const cls = 'ts-btn ts-btn--ghost' + (small ? ' ts-btn--sm' : '')
        return h('div', { className: 'ts-groupActions' },
          disabled === 0 ? null : h('button', { type: 'button', className: cls, disabled: snap.busyBulk, title: t('enableGroupTip', { name: titleName, count: fullCount }), onClick: () => store.toggleMany(groupFull.map(x => x.name), true) }, t('enableAllInGroup')),
          disabled === fullCount ? null : h('button', { type: 'button', className: cls, disabled: snap.busyBulk, title: t('disableGroupTip', { name: titleName, count: fullCount }), onClick: () => store.toggleMany(groupFull.map(x => x.name), false) }, t('disableAllInGroup')))
      }

      const renderRows = (items) => h('div', { className: 'ts-groupRows' }, items.map(tool => h(MemoToolRow, {
        key: tool.name,
        tool,
        pending: snap.pendingNames.has(tool.name),
        bulkBusy: snap.busyBulk,
        expanded: expandedTools.has(tool.name),
        schemaEntry: expandedTools.has(tool.name) ? schemas[tool.name] : undefined,
        groupBy,
        categoryFilter,
        t,
        presetCount,
        sourceText: sourceLabel(tool.source),
        categoryLabel: categoryLabel(tool.category),
        agentTeamGate: tool.featureGate === 'agent-team' ? featureGates?.agentTeam : null,
        onToggleTool,
        onToggleDetail,
        onLoadSchema,
        onJumpSource,
        onJumpCategory,
        presetLabel,
      })))

      const renderKindSubBlock = (k) => {
        const collapsed = isGroupCollapsed(k.key)
        return h('div', { key: k.key, className: 'ts-subBlock' },
          h('div', { className: 'ts-subHead' },
            h('button', { type: 'button', className: 'ts-subTitleBtn', 'aria-expanded': !collapsed, onClick: () => toggleGroupCollapse(k.key) },
              h(Chevron, { open: !collapsed }), h('span', { className: 'ts-subTitle' }, k.title), h('span', { className: 'ts-groupSub' }, groupCountText(k.items.length, k.groupFull))),
            renderGroupBulk(k.groupFull, k.title, true)),
          collapsed ? null : renderRows(k.items))
      }

      const isInitialError = snap.status === 'error' && !snap.data
      const anyVisibleCollapsed = allVisibleCollapseKeys.some(k => isGroupCollapsed(k))
      const anyVisibleExpanded = allVisibleCollapseKeys.some(k => !isGroupCollapsed(k))
      const filterTag = (key, label, onClick) => h('button', { key, type: 'button', className: 'ts-filterTag', onClick, title: t('clearFilters'), 'aria-label': label + ' — ' + t('clearFilters') }, label + ' ×')
      const setGroupFoldAll = (collapsed) => setGroupFold({ defaultCollapsed: collapsed, searchExpanded: false, overrides: {} })
      const metaLeftNode = h('div', { className: 'ts-metaLeft' },
        activePreset === 'ptc' ? null : h('span', { role: 'status', 'aria-live': 'polite' }, t('statsTotal', { count: visibleTools.length })),
        sourceFilter !== 'all' && sourcesList ? (() => {
          const sf = sourcesList.find(s => s.key === sourceFilter)
          return sf ? filterTag('src', t('filterSourcePrefix', { label: sourceLabel(sf) }), () => setSourceFilter('all')) : null
        })() : null,
        hasActiveFilters ? h('button', { type: 'button', className: 'ts-btn ts-btn--ghost', style: { height: 24, padding: '0 6px' }, onClick: clearFilters }, t('clearFilters')) : null)
      const metaLeftHasContent = activePreset !== 'ptc' || hasActiveFilters
      const groupFoldActions = anyVisibleExpanded || anyVisibleCollapsed ? h('div', { className: 'ts-metaActions' },
        anyVisibleExpanded ? h('button', { type: 'button', className: 'ts-btn ts-btn--ghost', onClick: () => setGroupFoldAll(true) }, t('collapseAllGroups')) : null,
        anyVisibleCollapsed ? h('button', { type: 'button', className: 'ts-btn ts-btn--ghost', onClick: () => setGroupFoldAll(false) }, t('expandAllGroups')) : null) : null

      return h('div', { className: 'ts-page', 'data-tool-switch-panel': '1' },
        h('style', { 'data-plugin': PKG }, STYLE),
        h('div', { className: 'ts-head' },
          h('div', { className: 'ts-headInner' },
            h('div', { className: 'ts-titleRow' },
              h('div', null, h('h1', { className: 'ts-title' }, t('title')), h('p', { className: 'ts-subtitle' }, t('subtitle'))),
              h('div', { className: 'ts-stats' },
                h('button', {
                  type: 'button', className: 'ts-iconBtn', title: t('retry'), 'aria-label': t('retry'),
                  disabled: snap.status === 'loading' || snap.busyBulk, onClick: () => store.refresh({ force: true }),
                }, h(Svg, { size: 14 }, h('path', { d: 'M20 11a8 8 0 1 0-2.34 5.66M20 4v7h-7' }))),
                disabledInScope > 0 || statusFilter === 'disabled' ? h('button', {
                  type: 'button', className: 'ts-metaDisabledBtn', 'aria-pressed': statusFilter === 'disabled',
                  title: t('metaDisabledTipAll'),
                  onClick: () => setStatusFilter(prev => (prev === 'disabled' ? DEFAULT_STATUS_FILTER : 'disabled')),
                }, t('metaDisabledCount', { count: disabledInScope })) : null)))),
        !isInitialError && snap.actionError ? h('div', { className: 'ts-banner', role: 'status' },
          h('span', null, t('actionFailed', { reason: snap.actionError })),
          h('button', { type: 'button', className: 'ts-btn ts-btn--ghost', style: { height: 22, padding: '0 6px' }, 'aria-label': t('dismiss'), title: t('dismiss'), onClick: () => store.clearActionError() }, '×')) : null,
        h('div', { className: 'ts-body' }, h('div', { className: 'ts-bodyInner' },
          h('div', { className: 'ts-condNote', role: 'note' },
            h('span', { className: 'ts-condIcon' }, h(Svg, { size: 14 }, h('circle', { cx: 12, cy: 12, r: 9 }), h('path', { d: 'M12 11v5' }), h('path', { d: 'M12 7.5v.5' }))),
            h('div', { className: 'ts-condBody' },
              h('div', { className: 'ts-condHead' },
                h('span', { className: 'ts-condTitle' }, t('condTitle')),
                h('span', { className: 'ts-condFoot' }, t('condFoot'))),
              h('ul', { className: 'ts-condList' },
                h('li', null, h('code', { className: 'ts-condName' }, t('condDocName')), h('span', null, t('condDocDesc'))),
                h('li', null, h('code', { className: 'ts-condName' }, t('condPlanName')), h('span', null, t('condPlanDesc'))),
                h('li', null, h('code', { className: 'ts-condName' }, t('condTeamName')), h('span', null, t('condTeamDesc')))))),
          !isInitialError ? h('div', { className: 'ts-controlsBlock' },
            h('div', { className: 'ts-controls' },
              h('div', { className: 'ts-searchWrap' },
                h('span', { className: 'ts-searchIcon' }, h(Svg, { size: 14 }, h('circle', { cx: 11, cy: 11, r: 7 }), h('path', { d: 'M20 20l-3.5-3.5' }))),
                h('input', {
                  type: 'text', className: 'ts-search', value: query, placeholder: t('searchPlaceholder'),
                  onChange: (e) => setQuery(e.target.value),
                  onKeyDown: (e) => { if (e.key === 'Escape' && query) { e.stopPropagation(); setQuery('') } },
                  autoComplete: 'off', spellCheck: false, 'data-lpignore': 'true', 'aria-label': t('searchPlaceholder'),
                }),
                query ? h('button', { type: 'button', className: 'ts-searchClear', onClick: () => setQuery(''), 'aria-label': t('clearFilters'), title: t('clearFilters') }, '×') : null),
              h('div', { className: 'ts-seg', role: 'group' },
                h('button', { type: 'button', className: 'ts-segBtn', 'aria-pressed': groupBy === 'source', onClick: () => { setGroupBy('source'); setCategoryFilter('all') } }, t('groupBySource')),
                h('button', { type: 'button', className: 'ts-segBtn', 'aria-pressed': groupBy === 'category', onClick: () => { setGroupBy('category'); setKindFilter('all') } }, t('groupByCategory'))),
              h('select', { className: 'ts-select', value: statusFilter, onChange: (e) => setStatusFilter(e.target.value), 'aria-label': t('filterAllStatus') },
                h('option', { value: 'all' }, t('filterAllStatus')), h('option', { value: 'enabled' }, t('filterEnabledOnly')), h('option', { value: 'disabled' }, t('filterDisabledOnly'))),
              hasPresetRoster && presetFilterOptions.length > 0 ? h('select', { className: 'ts-select ts-select--preset', value: activePreset ?? '', onChange: (e) => setPresetFilter(e.target.value), 'aria-label': t('presetSelectLabel'), title: t('presetViewHint') },
                presetFilterOptions.map(p => h('option', { key: p.id, value: p.id }, p.label))) : null),
            groupBy === 'category'
              ? (categoryFacets.length > 0 ? h('div', { className: 'ts-chipsRow' },
                  h('button', { type: 'button', className: 'ts-chip', 'aria-pressed': categoryFilter === 'all', onClick: () => setCategoryFilter('all') }, t('allChip')),
                  categoryFacets.map(f => h('button', { key: f.id, type: 'button', className: 'ts-chip', 'aria-pressed': categoryFilter === f.id, onClick: () => setCategoryFilter(prev => (prev === f.id ? 'all' : f.id)) },
                    categoryLabel(f.id), h('span', { className: 'ts-chipCount' }, f.count)))) : null)
              : h('div', { className: 'ts-chipsRow' },
                  h('button', { type: 'button', className: 'ts-chip', 'aria-pressed': kindFilter === 'all', onClick: () => setKindFilter('all') }, t('allChip')),
                  KINDS.map(k => {
                    const count = kindCounts[k] || 0
                    return count === 0 && kindFilter !== k ? null : h('button', { key: k, type: 'button', className: 'ts-chip', 'aria-pressed': kindFilter === k, onClick: () => setKindFilter(prev => (prev === k ? 'all' : k)) }, kindLabel(k), h('span', { className: 'ts-chipCount' }, count))
                  })),
            (metaLeftHasContent || (activePreset !== 'ptc' && groupFoldActions)) ? h('div', { className: 'ts-metaBar' },
              metaLeftHasContent ? metaLeftNode : null,
              activePreset !== 'ptc' ? groupFoldActions : null) : null) : null,
          activePreset === 'ptc' && ptcDirect ? h('section', { className: 'ts-group ts-group--direct' },
            h('div', { className: 'ts-groupRows' },
              h(MemoToolRow, {
                  key: 'ptc-direct-' + ptcDirect.name,
                  tool: ptcDirect,
                  readOnly: true,
                  pending: false,
                  bulkBusy: false,
                  expanded: expandedTools.has(ptcDirect.name),
                  schemaEntry: expandedTools.has(ptcDirect.name) ? schemas[ptcDirect.name] : undefined,
                  groupBy,
                  categoryFilter,
                  t,
                  presetCount,
                  sourceText: sourceLabel(ptcDirect.source),
                  categoryLabel: categoryLabel(ptcDirect.category),
                  agentTeamGate: null,
                  onToggleTool,
                  onToggleDetail,
                  onLoadSchema,
                  onJumpSource: () => {},
                  onJumpCategory: () => {},
                presetLabel,
              }))) : null,
          activePreset === 'ptc' ? h('div', { className: 'ts-hintRow' },
            h('div', { className: 'ts-hintBox', role: 'note' },
              h('span', { className: 'ts-hintText' }, t('ptcViewHint')),
              h('span', { className: 'ts-hintCount' }, t('statsTotal', { count: visibleTools.length }))),
            groupFoldActions) : null,
          snap.status === 'loading' || (snap.status === 'idle' && !snap.data)
            ? h('div', { className: 'ts-stateBox', role: 'status' }, h('p', null, t('loading')))
            : isInitialError
              ? h('div', { className: 'ts-stateBox', role: 'alert' }, h('h3', null, t('loadError')), h('p', null, t('loadFailedReason', { reason: snap.loadError || '' })), h('button', { type: 'button', className: 'ts-btn', onClick: () => store.refresh({ force: true }) }, t('retry')))
              : groups.length === 0
                ? (() => {
                    const presetEmpty = !hasActiveFilters && activePreset !== null
                    return h('div', { className: 'ts-stateBox', role: 'status' },
                      h('h3', null, t(presetEmpty ? 'emptyPresetTitle' : 'emptyTitle')),
                      h('p', null, t(presetEmpty ? 'emptyPresetDesc' : 'emptyDesc')),
                      hasActiveFilters
                        ? h('button', { type: 'button', className: 'ts-btn', onClick: clearFilters }, t('clearFilters'))
                        : (presetEmpty && disabledInScope > 0
                            ? h('button', { type: 'button', className: 'ts-btn', onClick: () => setStatusFilter('disabled') }, t('viewDisabledTools'))
                            : (presetEmpty && defaultPresetId !== null && activePreset !== defaultPresetId
                                ? h('button', { type: 'button', className: 'ts-btn', onClick: () => setPresetFilter(defaultPresetId) }, t('backToDefaultPreset'))
                                : null)))
                  })()
                : groups.map(g => {
                    const collapsed = isGroupCollapsed(g.key)
                    return h('section', { key: g.key, className: 'ts-group', 'data-group-key': g.key },
                      h('div', { className: 'ts-groupHead' },
                        h('button', { type: 'button', className: 'ts-groupTitleBtn', 'aria-expanded': !collapsed, onClick: () => toggleGroupCollapse(g.key) },
                          h(Chevron, { open: !collapsed }), h('span', { className: 'ts-groupTitleText' }, g.title),
                          g.kindTag ? h('span', { className: 'ts-groupKindTag' }, g.kindTag) : null,
                          h('span', { className: 'ts-groupSub' }, groupCountText(g.items.length, g.groupFull)),
                          g.subtitle ? h('span', { className: 'ts-groupSub' }, '— ' + g.subtitle) : null),
                        renderGroupBulk(g.groupFull, g.title, false)),
                      collapsed ? null : h('div', { className: 'ts-subList' },
                        g.showKinds ? g.kinds.map(renderKindSubBlock) : renderRows(g.items)))
                  }),
          h('p', { className: 'ts-footHint' }, t('savedLocallyHint')))))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        const store = createStore()
        shared.store = store
        const baseT = ctx.locale.bind(NS)
        shared.t = (key, params) => {
          const v = baseT(key)
          return interpolate(v === undefined || v === null || v === key ? (zh[key] || en[key] || key) : String(v), params)
        }

        ctx.effect(function* () {
          yield ctx.locale.register(NS, { zh, en })
          shared.subscribeLocale = (cb) => ctx.locale.subscribe(cb)
          shared.localeRevision = () => ctx.locale.getSnapshot?.().revision ?? 0

          yield ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: PANEL_ID, locale: NS }, ToolSwitchPanel))
          yield ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({ name: 'sidebar.panellist', id: PANEL_ID, order: 15, locale: NS, label: () => ctx.locale.bind(NS)('panel') }, PanelGlyph))
        }, 'tool-switch: client registrations')
      },
    }
  },
})
