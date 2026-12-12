import { Command as ClassicCommand } from "lucide-react";
import * as Classic from "./icons";
import { Activity, ArrowLeftRight, BarChart3, Cpu, Folder, GitBranch } from "./homeIcons";
import { createStyleIcon } from "./refinedSymbols";

export const NewTerminalIcon = createStyleIcon("New", Classic.Plus, "new", "toolbar");
export const TemplatesIcon = createStyleIcon("Templates", ClassicCommand, "template", "toolbar");
export const EnterFullscreenIcon = createStyleIcon("EnterFullscreen", Classic.Maximize2, "full", "toolbar");
export const ExitFullscreenIcon = createStyleIcon("ExitFullscreen", Classic.Minimize2, "exit", "toolbar");
export const SessionHistoryIcon = createStyleIcon("SessionHistory", Classic.ListClockIcon, "history", "toolbar");
export const BackgroundTasksIcon = createStyleIcon("BackgroundTasks", Classic.Layers, "layers", "toolbar");

// 面板类：与合并面板 Tab（TerminalSidePanel）共用同一组件。
export const StatsIcon = BarChart3;
export const SystemResourcesIcon = Cpu;
export const ReplayIcon = Activity;
export const GitIcon = GitBranch;
export const FilesIcon = Folder;
export const ProvidersIcon = ArrowLeftRight;
