"use client";
import { useSyncExternalStore } from "react";
import { initial, type Data } from "./data";
const key = "portfolio-preview-v2";
let cache: Data | undefined;
function snapshot() {
  if (!cache) {
    try {
      cache = JSON.parse(sessionStorage.getItem(key) ?? "null") ?? initial;
    } catch {
      cache = initial;
    }
  }
  return cache ?? initial;
}
function subscribe(listener: () => void) {
  window.addEventListener(key, listener);
  return () => window.removeEventListener(key, listener);
}
export function usePreview() {
  return useSyncExternalStore(subscribe, snapshot, () => initial);
}
export function save(data: Data) {
  sessionStorage.setItem(key, JSON.stringify(data));
  cache = data;
  window.dispatchEvent(new Event(key));
}
