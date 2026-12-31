from __future__ import annotations

from datetime import timedelta
import time

from .console import clear_screen, read_key


def run_stopwatch() -> None:
    print("欢迎来到UildWork正计时器！\n")
    read_key("按 s 键开始计时")
    clear_screen()

    elapsed = timedelta()
    try:
        while True:
            total_seconds = int(elapsed.total_seconds())
            hours, rem = divmod(total_seconds, 3600)
            minutes, seconds = divmod(rem, 60)
            print(f"\n{hours}时{minutes}分{seconds}秒\n")
            time.sleep(1)
            elapsed += timedelta(seconds=1)
            clear_screen()
    except KeyboardInterrupt:
        return
