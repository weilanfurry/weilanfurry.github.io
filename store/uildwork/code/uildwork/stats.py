from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path

from .console import clear_screen, pause, read_float, read_int, read_key


@dataclass
class StatisticsSession:
    objects: list[str]
    categories: list[str]
    data: list[list[float]] = field(default_factory=list)

    @classmethod
    def create(cls, objects: list[str], categories: list[str]) -> "StatisticsSession":
        data = [[0.0 for _ in categories] for _ in objects]
        return cls(objects=objects, categories=categories, data=data)

    def render(self) -> str:
        lines = []
        for i, obj in enumerate(self.objects):
            parts = [obj]
            for j, cat in enumerate(self.categories):
                parts.append(f"{cat}: {self.data[i][j]}")
            lines.append(" ".join(parts))
        return "\n".join(lines)

    def edit_cell(self, row: int, column: int, value: float) -> None:
        self.data[row][column] = value

    def clear(self) -> None:
        for row in self.data:
            for i in range(len(row)):
                row[i] = 0.0

    def row_summary(self, index: int) -> tuple[float, float]:
        total = sum(self.data[index])
        return total, total / len(self.categories) if self.categories else 0.0

    def column_summary(self, index: int) -> tuple[float, float]:
        total = sum(row[index] for row in self.data)
        return total, total / len(self.objects) if self.objects else 0.0

    def export(self, path: Path) -> None:
        path.write_text(self.render() + "\n", encoding="utf-8")


def _read_names(kind: str, count: int) -> list[str]:
    names: list[str] = []
    for i in range(count):
        names.append(input(f"请输入第{i + 1}个{kind}名称: ").strip())
    return names


def _choose_template() -> None:
    print("表格模板")
    print("【1】绚丽背景")
    print("【2】多彩字体")
    print("【3】空白文档")
    print("【4】蓝底白字")
    print("【5】黑底绿字")
    choice = read_key("请选择你的模板: ")

    if choice in {"1", "2"}:
        print("0=黑色, 1=蓝色, 2=绿色, 3=湖蓝, 4=红色, 5=紫色, 6=黄色, 7=白色, 8=灰色, 9=浅蓝")
        print("A=浅绿, B=青色, C=浅红, D=浅紫, E=浅黄, F=亮白\n")
        if choice == "1":
            read_key("请选择背景颜色: ")
        else:
            read_key("请选择字体颜色: ")
    elif choice == "4":
        print("已选择蓝底白字主题。\n")
    elif choice == "5":
        print("已选择黑底绿字主题。\n")
    else:
        print("已选择空白文档主题。\n")


def run_statistics() -> None:
    print("欢迎来到UildWork图表统计！\n")
    _choose_template()
    clear_screen()

    object_count = read_int("请输入要统计的物体数量：")
    objects = _read_names("物体", object_count)

    print()
    category_count = read_int("请输入统计的项目数量：")
    categories = _read_names("项目", category_count)

    session = StatisticsSession.create(objects, categories)
    clear_screen()

    while True:
        print(session.render())
        print()
        print("目录")
        print("【1】编辑")
        print("【2】清空")
        print("【3】计算")
        print("【4】导出")
        print("【5】退出")
        option = read_key("请输入选项：")

        if option == "1":
            row = read_int("请输入编辑数据的行数：") - 1
            column = read_int("请输入编辑数据的列数：") - 1
            value = read_float("请输入数据：")
            if 0 <= row < len(session.objects) and 0 <= column < len(session.categories):
                session.edit_cell(row, column, value)
        elif option == "2":
            session.clear()
        elif option == "3":
            print("\n计算行请按1，计算列请按2")
            calc_type = read_key("")
            if calc_type == "1":
                index = read_int("请输入要计算的行数：") - 1
                if 0 <= index < len(session.objects):
                    total, average = session.row_summary(index)
                    clear_screen()
                    print("计算结果：")
                    print(f"总数：{total}")
                    print(f"平均：{average}")
                    pause()
            elif calc_type == "2":
                index = read_int("请输入要计算的列数：") - 1
                if 0 <= index < len(session.categories):
                    total, average = session.column_summary(index)
                    clear_screen()
                    print("计算结果：")
                    print(f"总数：{total}")
                    print(f"平均：{average}")
                    pause()
        elif option == "4":
            session.export(Path("Statistics.txt"))
            print("导出完成！请至软件安装目录查看Statistics.txt")
            pause()
        elif option == "5":
            return

        clear_screen()
