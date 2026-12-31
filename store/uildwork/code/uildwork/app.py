from __future__ import annotations

from datetime import datetime

from .alarm import run_alarm
from .clock import run_realtime_clock
from .console import clear_screen, read_key
from .countdown import run_countdown
from .pomodoro import run_pomodoro
from .stats import run_statistics
from .stopwatch import run_stopwatch


def _greeting(hour: int) -> str:
    if hour >= 18:
        return "晚上好，今天也要早睡哦，祝你身体健康！"
    if hour >= 12:
        return "下午好，快享受美妙的阳光吧，祝你开开心心！"
    if hour >= 6:
        return "上午好，今天又会有什么样的好运呢？祝你一帆风顺！"
    return "凌晨好，美好的一天又开始了，祝你事业有成！"


def main() -> None:
    print(_greeting(datetime.now().hour))

    while True:
        now = datetime.now()
        print("\n欢迎来到UildWork智能秒表！\n")
        print(f"您的时间：{now:%Y/%m/%d %H:%M}\n")
        print("【1】实时时钟")
        print("【2】正计时")
        print("【3】倒计时")
        print("【4】小闹钟")
        print("【5】番茄钟")
        print("【6】图表统计")
        print("【Q】退出")
        choice = read_key("请选择模式：").upper()

        if choice == "1":
            clear_screen()
            run_realtime_clock()
        elif choice == "2":
            clear_screen()
            run_stopwatch()
        elif choice == "3":
            clear_screen()
            run_countdown()
        elif choice == "4":
            clear_screen()
            run_alarm()
        elif choice == "5":
            clear_screen()
            run_pomodoro()
        elif choice == "6":
            clear_screen()
            run_statistics()
        elif choice == "Q":
            return

        clear_screen()
