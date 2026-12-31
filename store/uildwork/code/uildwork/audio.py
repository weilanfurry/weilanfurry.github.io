from __future__ import annotations

import os
import subprocess
from pathlib import Path
from typing import Optional


ROOT = Path(__file__).resolve().parents[2]
DEFAULT_RINGTONES = {
    "2": ROOT / "Walking The Wire.mp3",
    "3": ROOT / "Battle Symphony.mp3",
}


def beep_loop() -> None:
    try:
        import winsound
    except ImportError:
        while True:
            print("\a", end="", flush=True)
            import time

            time.sleep(0.5)

    while True:
        winsound.Beep(880, 500)


def open_media(path: Path) -> None:
    if not path.exists():
        print(f"未找到铃声文件：{path}")
        return

    if os.name == "nt":
        os.startfile(str(path))
    else:
        subprocess.Popen([str(path)], shell=True)


def resolve_ringtone(choice: str) -> Optional[Path]:
    return DEFAULT_RINGTONES.get(choice)
