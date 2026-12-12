import * as Classic from "./icons";
import {
  Command as ClassicCommand,
  Puzzle as ClassicPuzzle, Square as ClassicSquare, Ellipsis as ClassicEllipsis,
  PanelBottom as ClassicPanelBottom, PanelLeft as ClassicPanelLeft,
  PanelLeftClose as ClassicPanelLeftClose, PanelLeftOpen as ClassicPanelLeftOpen,
  PanelRight as ClassicPanelRight, PanelRightClose as ClassicPanelRightClose,
  PanelRightOpen as ClassicPanelRightOpen, PanelTop as ClassicPanelTop,
  PanelTopClose as ClassicPanelTopClose, PanelTopOpen as ClassicPanelTopOpen,
  RotateCcw as ClassicRotateCcw,
} from "lucide-react";
import { createStyleIcon } from "./refinedSymbols";

// 状态与窗口按钮继承外层颜色，保留筛选、连接、危险操作和悬停反馈。
export const Activity = createStyleIcon("Activity", Classic.Activity, "replay");
export const ArrowLeftRight = createStyleIcon("ArrowLeftRight", Classic.ArrowLeftRight, "providers");
export const BarChart3 = createStyleIcon("BarChart3", Classic.BarChart3, "stats");
export const Check = createStyleIcon("Check", Classic.Check, "check", "status");
export const ChevronDown = createStyleIcon("ChevronDown", Classic.ChevronDown, "down");
export const ChevronRight = createStyleIcon("ChevronRight", Classic.ChevronRight, "rightArrow");
export const CircleStop = createStyleIcon("CircleStop", Classic.CircleStop, "stop", "status");
export const Cloud = createStyleIcon("Cloud", Classic.Cloud, "cloud", "status");
export const Copy = createStyleIcon("Copy", Classic.Copy, "copy");
export const Restore = createStyleIcon("Restore", Classic.Copy, "restore", "status");
export const Crosshair = createStyleIcon("Crosshair", Classic.Crosshair, "locate");
export const Cpu = createStyleIcon("Cpu", Classic.Cpu, "cpu");
export const Filter = createStyleIcon("Filter", Classic.Filter, "filter", "status");
export const Folder = createStyleIcon("Folder", Classic.Folder, "files");
export const Terminal = createStyleIcon("Terminal", Classic.Terminal, "terminal");
export const TerminalSquare = createStyleIcon("TerminalSquare", Classic.TerminalSquare, "launch");
export const FileCode = createStyleIcon("FileCode", Classic.FileCode, "codeFile");
export const FolderOpen = createStyleIcon("FolderOpen", Classic.FolderOpen, "openFolder");
export const FolderPlus = createStyleIcon("FolderPlus", Classic.FolderPlus, "addFolder");
export const GitBranch = createStyleIcon("GitBranch", Classic.GitBranch, "git");
export const Handshake = createStyleIcon("Handshake", Classic.Handshake, "partners");
export const Link2 = createStyleIcon("Link2", Classic.Link2, "link", "status");
export const ListClockIcon = createStyleIcon("ListClockIcon", Classic.ListClockIcon, "history");
export const Maximize2 = createStyleIcon("Maximize2", Classic.Maximize2, "expand");
export const Minimize2 = createStyleIcon("Minimize2", Classic.Minimize2, "shrink");
export const Minus = createStyleIcon("Minus", Classic.Minus, "minus", "status");
export const Palette = createStyleIcon("Palette", Classic.Palette, "palette");
export const Pencil = createStyleIcon("Pencil", Classic.Pencil, "edit");
export const Pin = createStyleIcon("Pin", Classic.Pin, "pin");
export const Play = createStyleIcon("Play", Classic.Play, "play");
export const Plus = createStyleIcon("Plus", Classic.Plus, "add");
export const Puzzle = createStyleIcon("Puzzle", ClassicPuzzle, "puzzle");
export const Settings = createStyleIcon("Settings", Classic.Settings, "settings");
export const Square = createStyleIcon("Square", ClassicSquare, "square", "status");
export const SquareSplitHorizontal = createStyleIcon("SquareSplitHorizontal", Classic.SquareSplitHorizontal, "splitX");
export const SquareSplitVertical = createStyleIcon("SquareSplitVertical", Classic.SquareSplitVertical, "splitY");
export const Trash2 = createStyleIcon("Trash2", Classic.Trash2, "delete");
export const Undo2 = createStyleIcon("Undo2", Classic.Undo2, "undo");
export const X = createStyleIcon("X", Classic.X, "x", "status");
export const Layers = createStyleIcon("Layers", Classic.Layers, "layers");
export const PanelLeft = createStyleIcon("PanelLeft", ClassicPanelLeft, "left");
export const PanelRight = createStyleIcon("PanelRight", ClassicPanelRight, "right");
export const PanelTop = createStyleIcon("PanelTop", ClassicPanelTop, "top");
export const PanelBottom = createStyleIcon("PanelBottom", ClassicPanelBottom, "bottom");
export const PanelLeftClose = createStyleIcon("PanelLeftClose", ClassicPanelLeftClose, "leftClose");
export const PanelLeftOpen = createStyleIcon("PanelLeftOpen", ClassicPanelLeftOpen, "leftOpen");
export const PanelRightClose = createStyleIcon("PanelRightClose", ClassicPanelRightClose, "rightClose");
export const PanelRightOpen = createStyleIcon("PanelRightOpen", ClassicPanelRightOpen, "rightOpen");
export const PanelTopClose = createStyleIcon("PanelTopClose", ClassicPanelTopClose, "topClose");
export const PanelTopOpen = createStyleIcon("PanelTopOpen", ClassicPanelTopOpen, "topOpen");
export const Ellipsis = createStyleIcon("Ellipsis", ClassicEllipsis, "more");
export const RotateCcw = createStyleIcon("RotateCcw", ClassicRotateCcw, "reset");
export const Command = createStyleIcon("Command", ClassicCommand, "command");
export const Search = createStyleIcon("Search", Classic.Search, "search");
