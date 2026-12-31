from __future__ import annotations

from datetime import datetime
import time

from .console import clear_screen


def run_realtime_clock() -> None:
    try:
        while True:
            now = datetime.now()
            print(
                f"Time: {now:%Y/%m/%d %H:%M:%S}\n"
                "按 Ctrl+C 返回菜单。"
            )
            time.sleep(1)
            clear_screen()
    except KeyboardInterrupt:
        return
