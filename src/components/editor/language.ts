"use client";

import { useSyncExternalStore } from "react";

const key = "mindholt-mock-language";
const sceneNames: Record<string, string> = {
  "Window light": "窗光笔记本",
  "Blue linen": "雾蓝亚麻手机",
  "Desk study": "书桌平板",
  "Oak study": "橡木桌平板",
  "Stone gallery": "石材展窗",
  "Soft daylight": "柔光手机",
  "Open workspace": "桌面窗口",
  Mineral: "岩灰手机",
  "Soft proof": "窗前画布",
  "Desk review": "木桌笔记本",
  Slate: "岩板平板",
  "Evening notes": "暮光木桌手机",
  "Linen reading": "亚麻阅读平板",
};
export function sceneName(name: string, zh: boolean) {
  return zh ? (sceneNames[name] ?? name) : name;
}
let chosen: boolean | undefined;
const listeners = new Set<() => void>();

function current() {
  if (chosen === undefined) {
    try {
      const saved = localStorage.getItem(key);
      chosen = saved ? saved === "zh" : navigator.language.startsWith("zh");
    } catch {
      chosen = navigator.language.startsWith("zh");
    }
  }
  return chosen;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useZh() {
  return useSyncExternalStore(subscribe, current, () => false);
}

export function toggleLanguage() {
  chosen = !current();
  try {
    localStorage.setItem(key, chosen ? "zh" : "en");
  } catch (error) {
    console.warn("Cannot persist Mock language", error);
  }
  listeners.forEach((listener) => listener());
}
