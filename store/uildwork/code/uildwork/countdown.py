from __future__ import annotations

from dataclasses import dataclass
from datetime import timedelta
import time

from .audio import beep_loop, open_media, resolve_ringtone
from .console import clear_screen, read_int, read_key


@dataclass
class Duration:
    hours: int
    minutes: int
    seconds: int

    def to_seconds(self) -> int:
        return self.hours * 3600 + self.minutes * 60 + self.seconds


def _pick_duration() -> Duration:
    print("目录")
    print("【1】1小时")
    print("【2】30分钟")
    print("【3】10分钟")
    print("【4】1分钟")
    print("【5】自定义")
    choice = read_key("请输入选项：")

    if choice == "5":
        clear_screen()
        return Duration(
            read_int("输入小时：", 0),
            read_int("输入分钟：", 0),
            read_int("输入秒：", 0),
        )
    if choice == "1":
        return Duration(1, 0, 0)
    if choice == "2":
        return Duration(0, 30, 0)
    if choice == "3":
        return Duration(0, 10, 0)
    return Duration(0, 1, 0)


def _pick_ringtone() -> str:
    print("UildWork铃声合集：")
    print("【1】经典铃声")
    print("【2】Walking the wire")
    print("【3】Battle symphony")
    return read_key("请选择铃声：")


def run_countdown() -> None:
    print("欢迎来到UildWork倒计时！\n")
    duration = _pick_duration()
    clear_screen()
    ringtone = _pick_ringtone()
    read_key("单击 s 键开始计时")
    clear_screen()

    remaining = duration.to_seconds()
    try:
        while remaining >= 0:
            hours, rem = divmod(remaining, 3600)
            minutes, seconds = divmod(rem, 60)
            print(f"\n{hours}时{minutes}分{seconds}秒\n")
            time.sleep(1)
            remaining -= 1
            clear_screen()
    except KeyboardInterrupt:
        return

    clear_screen()
    print("计时已结束！")
    if ringtone == "1":
        try:
            beep_loop()
        except KeyboardInterrupt:
            return

    media = resolve_ringtone(ringtone)
    if media is not None:
        open_media(media)
