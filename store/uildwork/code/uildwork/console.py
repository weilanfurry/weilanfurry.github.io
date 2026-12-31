from __future__ import annotations

import os
import sys
from typing import Iterable


def _interactive() -> bool:
    return bool(getattr(sys.stdin, "isatty", lambda: False)()) and bool(getattr(sys.stdout, "isatty", lambda: False)())


def clear_screen() -> None:
    if _interactive():
        os.system("cls" if os.name == "nt" else "clear")
    else:
        print("\n")



def pause(message: str = "按回车继续...") -> None:
    input(message)


def read_key(prompt: str = "") -> str:
    if prompt:
        print(prompt, end="", flush=True)

    if os.name == "nt" and _interactive():
        import msvcrt

        ch = msvcrt.getwch()
        print(ch)
        return ch

    line = sys.stdin.readline().strip()
    ch = line[:1] if line else ""
    print(ch)
    return ch


def read_int(prompt: str, default: int | None = None) -> int:
    while True:
        raw = input(prompt).strip()
        if not raw and default is not None:
            return default
        try:
            return int(raw)
        except ValueError:
            print("请输入整数。")


def read_float(prompt: str, default: float | None = None) -> float:
    while True:
        raw = input(prompt).strip()
        if not raw and default is not None:
            return default
        try:
            return float(raw)
        except ValueError:
            print("请输入数字。")


def choose_from_menu(title: str, options: Iterable[str], prompt: str = "请选择：") -> str:
    print(title)
    for line in options:
        print(line)
    return read_key(prompt)
