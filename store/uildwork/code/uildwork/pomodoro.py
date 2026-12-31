from __future__ import annotations

from datetime import timedelta
import time

from .console import clear_screen, read_key


def _format_duration(seconds_left: int) -> str:
    hours, rem = divmod(seconds_left, 3600)
    minutes, seconds = divmod(rem, 60)
    return f"{hours}时{minutes}分{seconds}秒"


def run_pomodoro() -> None:
    print("欢迎来到UildWork番茄钟！\n")
    read_key("按 s 键开始番茄钟")
    clear_screen()

    work_mode = True
    remaining = 25 * 60

    try:
        while True:
            print(f"\n{_format_duration(remaining)}\n")
            time.sleep(1)
            remaining -= 1
            if remaining >= 0:
                clear_screen()
                continue

            clear_screen()
            print("工作时间结束！开始休息！" if work_mode else "休息时间结束！开始工作！")
            for _ in range(10):
                try:
                    import winsound

                    winsound.Beep(880, 500)
                except ImportError:
                    print("\a", end="", flush=True)
                time.sleep(0.1)

            work_mode = not work_mode
            remaining = 5 * 60 if not work_mode else 25 * 60
            clear_screen()
    except KeyboardInterrupt:
        return
