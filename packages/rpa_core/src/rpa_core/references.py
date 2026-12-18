"""組合場景的上游引用：下游入參取上游出參裡的一個值（路徑），或把幾個值拼成文字（模板）。

寫法（2026-12-17，見 ADR 0028）：

- **路徑**：``{"node": "lookup", "output": "rows", "path": [0, 0]}``。數字是清單的下標
  （從 0 開始），文字是物件自己的欄位；取出的值保留原型別（``rowCount`` 是整數就還是整數）。
  沒寫 ``path`` 是整個出參，也就是原有的出參綁定。
- **模板**：``{"template": "完成 AND {{lookup.rows[0][0]}}"}``。``{{ }}`` 裡寫「節點.出參」，後面
  可以接 ``[0]``、``.code`` 或 ``["欄位 名稱"]``；結果一律是文字，只能拼接文字、數字與布林。
  ``{{"{{"}}`` 寫出 ``{{`` 本身（和入參的動態值相同）。只有一個引用、前後沒有文字的模板，
  存檔時改成路徑的寫法（:func:`single_reference`），所以型別不會因為走過編輯器而改變。

安全上的限制：只取物件自己的欄位與非負整數下標，不求值、不呼叫函式、不讀屬性；
``__proto__``、``prototype``、``constructor`` 不能當欄位名稱（編輯器用 JavaScript 讀樣例）。
取出的值是資料，不再當成動態值或模板解析。錯誤只說位置與原因（缺哪個欄位、是什麼型別），
不帶值，也不帶拼好的文字。
"""

import json
import math
import re
from collections.abc import Sequence
from dataclasses import dataclass
from typing import Final

from rpa_core.dsl.fields import catalog

__all__ = [
    "FORBIDDEN_KEYS",
    "MAX_PATH",
    "MAX_REFERENCES",
    "MAX_TEMPLATE",
    "ExtractError",
    "PathSegment",
    "Reference",
    "TemplateError",
    "TemplatePart",
    "Text",
    "check_path",
    "check_segment",
    "extract",
    "format_reference",
    "loose_references",
    "parse_template",
    "path_problem",
    "scalar_text",
    "single_reference",
    "type_name",
]

MAX_PATH: Final = 16
"""路徑最多幾層。"""

MAX_REFERENCES: Final = 20
"""一個模板最多幾個引用。"""

MAX_TEMPLATE: Final = 4000
"""模板最長幾個字元。"""

FORBIDDEN_KEYS: Final = frozenset({"__proto__", "prototype", "constructor"})
"""不能當欄位名稱：在 JavaScript 裡會碰到原型鏈。"""

type PathSegment = int | str
"""路徑的一層：整數是清單的下標，文字是物件的欄位。"""

_NODE: Final = re.compile(r"[a-z0-9][a-z0-9_-]{0,63}")
"""節點代號，和 :data:`rpa_core.dsl.fields.Slug` 相同。"""
_NAME: Final = re.compile(r"[A-Za-z_][A-Za-z0-9_]{0,63}")
"""出參名稱，和 :data:`rpa_core.dsl.fields.Identifier` 相同。"""
_KEY: Final = re.compile(r"[A-Za-z_][A-Za-z0-9_]*")
"""可以寫成 ``.欄位`` 的名稱；其他名稱寫成 ``["欄位"]``。"""
_INDEX: Final = re.compile(r"\[\s*([^\]\"]*?)\s*\]")
_QUOTED_KEY: Final = re.compile(r"\[\s*(\"(?:[^\"\\]|\\.)*\")\s*\]")
_LOOSE: Final = re.compile(r"\{\{\s*([a-z0-9][a-z0-9_-]{0,63})\.([A-Za-z_][A-Za-z0-9_]{0,63})")
_QUOTES: Final = "\"'"
_DYNAMIC: Final = frozenset({"today", "now", "random"})
"""入參動態值的名稱：模板裡寫到時提示改用固定值。"""


class TemplateError(ValueError):
    """模板或路徑寫錯；code 對應訊息目錄的 ``dsl.reference.<code>``。"""

    def __init__(self, code: str, **params: object) -> None:
        self.code = code
        self.params = params
        super().__init__(self.message)

    @property
    def message(self) -> str:
        """目前語言的說明。"""
        return catalog(f"dsl.reference.{self.code}", **self.params)


class ExtractError(ValueError):
    """執行時取不到值；code 對應訊息目錄的 ``dsl.reference.reason.<code>``。

    ``at`` 是取到哪裡出錯（例如 ``lookup.rows[0]``），參數只有欄位名稱、下標與型別名稱，沒有值。
    """

    def __init__(self, code: str, at: str, **params: object) -> None:
        self.code = code
        self.at = at
        self.params = params
        super().__init__(self.message)

    @property
    def message(self) -> str:
        """目前語言的原因。"""
        params = dict(self.params)
        actual = params.get("actual")
        if isinstance(actual, str):
            params["actual"] = catalog(f"dsl.reference.type.{actual}")
        return catalog(f"dsl.reference.reason.{self.code}", at=self.at, **params)


@dataclass(frozen=True, slots=True)
class Reference:
    """一個引用：哪個節點的哪個出參，再往下取哪裡。"""

    node: str
    output: str
    path: tuple[PathSegment, ...] = ()

    def text(self) -> str:
        """寫法，例如 ``lookup.rows[0][0]``、``lookup.items[0].code``（錯誤訊息與編輯器用）。"""
        return format_reference(self.node, self.output, self.path)

    def binding(self) -> dict[str, object]:
        """存檔用的路徑寫法；沒有路徑時就是原有的出參綁定。"""
        data: dict[str, object] = {"node": self.node, "output": self.output}
        if self.path:
            data["path"] = list(self.path)
        return data


@dataclass(frozen=True, slots=True)
class Text:
    """模板裡原樣的文字。"""

    text: str


type TemplatePart = Text | Reference


def format_reference(node: str, output: str, path: Sequence[PathSegment] = ()) -> str:
    """引用的寫法：下標寫成 ``[0]``，一般的欄位寫成 ``.code``，其他欄位寫成 ``["欄位 名稱"]``。"""
    text = f"{node}.{output}"
    for segment in path:
        if isinstance(segment, int):
            text += f"[{segment}]"
        elif _KEY.fullmatch(segment):
            text += f".{segment}"
        else:
            text += "[" + json.dumps(segment, ensure_ascii=False) + "]"
    return text


def check_segment(segment: object) -> None:
    """路徑的一層寫得對不對：非負整數，或不是空字串、不是禁用名稱的欄位。"""
    if isinstance(segment, bool) or not isinstance(segment, int | str):
        raise TemplateError("segment_type")
    if isinstance(segment, int):
        if segment < 0:
            raise TemplateError("index", text=str(segment))
        return
    if not segment:
        raise TemplateError("key_empty")
    if segment in FORBIDDEN_KEYS:
        raise TemplateError("key_forbidden", key=segment)


def check_path(path: Sequence[object]) -> None:
    """整條路徑：層數上限與每一層。"""
    if len(path) > MAX_PATH:
        raise TemplateError("depth", limit=MAX_PATH)
    for segment in path:
        check_segment(segment)


def _excerpt(text: str, limit: int = 40) -> str:
    return text if len(text) <= limit else text[:limit] + "…"


def _reference(text: str, start: int) -> tuple[Reference, int]:
    """從 ``{{`` 後面（start）讀一個引用，回傳引用與 ``}}`` 之後的位置。"""
    position = start
    while position < len(text) and text[position].isspace():
        position += 1
    node = _NODE.match(text, position)
    dot = node.end() if node else -1
    output = _NAME.match(text, dot + 1) if node and text.startswith(".", dot) else None
    if node is None or output is None:
        closing = text.find("}}", start)
        source = text[start - 2 : closing + 2] if closing >= 0 else text[start - 2 :]
        word = text[position:].split("}}", 1)[0].strip().lower()
        name = re.match(r"[a-z]+", word)
        if name is not None and name.group(0) in _DYNAMIC and "." not in word:
            raise TemplateError("dynamic", text=_excerpt(source))
        raise TemplateError("syntax", text=_excerpt(source))
    path: list[PathSegment] = []
    position = output.end()
    while True:
        if text.startswith(".", position):
            key = _KEY.match(text, position + 1)
            if key is None:
                raise TemplateError("syntax", text=_excerpt(text[start - 2 : position + 2]))
            path.append(key.group(0))
            position = key.end()
        elif text.startswith("[", position):
            quoted = _QUOTED_KEY.match(text, position)
            if quoted is not None:
                path.append(json.loads(quoted.group(1)))
                position = quoted.end()
            else:
                index = _INDEX.match(text, position)
                if index is None:
                    raise TemplateError("syntax", text=_excerpt(text[start - 2 : position + 2]))
                digits = index.group(1)
                if not re.fullmatch(r"0|[1-9][0-9]{0,8}", digits):
                    raise TemplateError("index", text=_excerpt(digits))
                path.append(int(digits))
                position = index.end()
        else:
            break
        check_segment(path[-1])
        if len(path) > MAX_PATH:
            raise TemplateError("depth", limit=MAX_PATH)
    while position < len(text) and text[position].isspace():
        position += 1
    if not text.startswith("}}", position):
        if text.find("}}", position) < 0:
            raise TemplateError("unclosed", text=_excerpt(text[start - 2 :]))
        raise TemplateError(
            "syntax", text=_excerpt(text[start - 2 : text.find("}}", position) + 2])
        )
    return Reference(node.group(0), output.group(0), tuple(path)), position + 2


def parse_template(text: str) -> tuple[TemplatePart, ...]:
    """把模板拆成原樣的文字與引用；寫錯時拋出 :class:`TemplateError`。

    ``{{ }}`` 裡是引號時是原樣的文字（``{{"{{"}}`` 寫出 ``{{``）；相鄰的文字合併成一段。
    """
    if len(text) > MAX_TEMPLATE:
        raise TemplateError("too_long", limit=MAX_TEMPLATE)
    parts: list[TemplatePart] = []
    position = 0
    count = 0

    def add(piece: str) -> None:
        if not piece:
            return
        if parts and isinstance(parts[-1], Text):
            parts[-1] = Text(parts[-1].text + piece)
        else:
            parts.append(Text(piece))

    while True:
        start = text.find("{{", position)
        if start < 0:
            add(text[position:])
            return tuple(parts)
        add(text[position:start])
        inner = start + 2
        while inner < len(text) and text[inner].isspace():
            inner += 1
        if inner < len(text) and text[inner] in _QUOTES:
            quote_end = text.find(text[inner], inner + 1)
            if quote_end < 0:
                raise TemplateError("quote", text=_excerpt(text[start:]))
            after = quote_end + 1
            while after < len(text) and text[after].isspace():
                after += 1
            if not text.startswith("}}", after):
                raise TemplateError("quote", text=_excerpt(text[start:]))
            add(text[inner + 1 : quote_end])
            position = after + 2
            continue
        if text.startswith("}}", inner):
            raise TemplateError("empty")
        reference, position = _reference(text, start + 2)
        count += 1
        if count > MAX_REFERENCES:
            raise TemplateError("too_many", limit=MAX_REFERENCES)
        parts.append(reference)


def single_reference(text: str) -> Reference | None:
    """模板只有一個引用、前後沒有文字時就是那個引用（存成路徑的寫法）；其他情況是 None。"""
    try:
        parts = parse_template(text)
    except TemplateError:
        return None
    if len(parts) == 1 and isinstance(parts[0], Reference):
        return parts[0]
    return None


def loose_references(text: str) -> list[tuple[str, str]]:
    """模板用到的（節點, 出參），依出現順序；寫到一半讀不懂時也盡量找出來（畫依賴用）。"""
    try:
        parts = parse_template(text)
    except TemplateError:
        found = [(match.group(1), match.group(2)) for match in _LOOSE.finditer(text)]
    else:
        found = [(part.node, part.output) for part in parts if isinstance(part, Reference)]
    return list(dict.fromkeys(found))


def type_name(value: object) -> str:
    """值的 JSON 型別名稱（訊息目錄 ``dsl.reference.type.*`` 的鍵），不看值本身。"""
    if value is None:
        return "null"
    if isinstance(value, bool):
        return "boolean"
    if isinstance(value, int | float):
        return "number"
    if isinstance(value, str):
        return "string"
    if isinstance(value, list | tuple):
        return "array"
    if isinstance(value, dict):
        return "object"
    return "other"


def path_problem(output_type: str, path: Sequence[PathSegment]) -> str | None:
    """依出參宣告的型別檢查路徑的第一層；更深的結構沒有宣告，到執行時才知道。

    回傳訊息目錄 ``dsl.workflow.*`` 的問題代碼，或 None（看不出問題）。
    """
    if not path:
        return None
    if output_type == "array":
        return None if isinstance(path[0], int) else "path_first_index"
    if output_type == "object":
        return None if isinstance(path[0], str) else "path_first_key"
    return "path_not_container"


def extract(value: object, reference: Reference) -> object:
    """照引用的路徑從出參的值往下取；取不到時拋出 :class:`ExtractError`。

    只看清單的下標與物件自己的欄位（dict 的鍵），不讀屬性、不呼叫任何東西。
    """
    current = value
    for depth, segment in enumerate(reference.path):
        at = format_reference(reference.node, reference.output, reference.path[:depth])
        if isinstance(segment, int):
            if not isinstance(current, list):
                raise ExtractError("not_list", at, actual=type_name(current))
            items: list[object] = current  # pyright: ignore[reportUnknownVariableType]
            if not items:
                raise ExtractError("empty_list", at)
            if segment >= len(items):
                raise ExtractError("out_of_range", at, index=segment)
            current = items[segment]
        else:
            if not isinstance(current, dict):
                raise ExtractError("not_object", at, actual=type_name(current))
            fields: dict[object, object] = current  # pyright: ignore[reportUnknownVariableType]
            if segment not in fields:
                raise ExtractError("missing_key", at, key=segment)
            current = fields[segment]
    return current


def scalar_text(value: object, at: str) -> str:
    """拼進模板的文字：文字照原樣，布林寫成 true／false，數字寫成 JSON 的寫法。

    null、清單、物件與不是有限數字的值不能拼接，拋出 :class:`ExtractError`。
    """
    if isinstance(value, str):
        return value
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, int):
        return str(value)
    if isinstance(value, float) and math.isfinite(value):
        return repr(value)
    if value is None:
        raise ExtractError("null", at)
    raise ExtractError("not_scalar", at, actual=type_name(value))
