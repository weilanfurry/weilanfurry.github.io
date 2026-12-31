from __future__ import annotations

from datetime import datetime
import time

from .audio import beep_loop, open_media, resolve_ringtone
from .console import clear_screen, read_int, read_key


def run_alarm() -> None:
    print("欢迎来到UildWork小闹钟！\n")
    alarm_hour = read_int("输入小时：")
    alarm_minute = read_int("输入分钟：")
    alarm_second = read_int("输入秒：")

    clear_screen()
    print("UildWork铃声合集：")
    print("【1】经典铃声")
    print("【2】Walking the wire")
    print("【3】Battle symphony")
    ringtone = read_key("请选择铃声：")
    read_key("单击 s 键开启闹钟")
    clear_screen()

    try:
        while True:
            now = datetime.now()
            print(f"时钟时间：{now:%H时%M分%S秒}\n")
            print(f"您的闹钟：{alarm_hour}时{alarm_minute}分{alarm_second}秒")
            if (
                now.hour == alarm_hour
                and now.minute == alarm_minute
                and now.second == alarm_second
            ):
                break
            time.sleep(1)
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
