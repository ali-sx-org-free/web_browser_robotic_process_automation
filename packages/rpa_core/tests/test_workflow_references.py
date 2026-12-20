"""組合場景引用上游出參（2026-12-17）：路徑與模板的寫法、存檔前的檢查、執行時取值與錯誤。

範例都是合成資料：上游 lookup 發布 rows、items、rowCount 等出參，下游 search 用路徑或模板取值。
"""

import json
from collections.abc import Iterator, Mapping

import pytest

from rpa_core.dsl import Scenario, validate_data
from rpa_core.dsl.dynamic import evaluate
from rpa_core.i18n import use_locale
from rpa_core.pack import workflow_text
from rpa_core.references import (
    MAX_PATH,
    MAX_REFERENCES,
    Reference,
    TemplateError,
    Text,
    format_reference,
    loose_references,
    parse_template,
    single_reference,
)
from rpa_core.workflow import (
    InputSource,
    OutputBinding,
    TemplateBinding,
    Workflow,
    check_workflow,
    input_sources,
    parse_workflow,
    resolve_input,
    resolve_inputs,
)

SAMPLE_A: dict[str, object] = {
    "rows": [["DEMO_A"]],
    "items": [{"code": "TAG_A"}],
    "rowCount": 1,
    "meta": {"done": False, "zero": 0, "blank": "", "nothing": None},
    "label": "樣例 A",
}
SAMPLE_B: dict[str, object] = {
    "rows": [["DEMO_B"]],
    "items": [{"code": "TAG_B"}],
    "rowCount": 2,
    "meta": {"done": True, "zero": 0, "blank": "", "nothing": None},
    "label": "樣例 B",
}
SECRET = "S3CR3T-ROW-VALUE"
"""出現在上游出參裡的「敏感」值：任何錯誤訊息都不能帶出它。"""


def scene(data: dict[str, object]) -> Scenario:
    result = validate_data(
        {
            "schemaVersion": 1,
            "name": "合成場景",
            "script": {"runtime": "1", "automation": "automation.py", "assertion": "a.py"},
            **data,
        }
    )
    assert result.scenario is not None, result.issues
    return result.scenario


LOOKUP = scene(
    {
        "id": "lookup",
        "outputs": {
            "rows": {"type": "array"},
            "items": {"type": "array"},
            "rowCount": {"type": "integer"},
            "meta": {"type": "object"},
            "label": {"type": "string"},
            "report": {"type": "file"},
        },
    }
)
SEARCH = scene(
    {
        "id": "search",
        "inputs": {
            "query": {"type": "string", "default": "完成"},
            "count": {"type": "integer", "default": 0},
            "flag": {"type": "boolean", "default": False},
            "code": {"type": "string", "default": "TAG_X"},
            "data": {"type": "array", "default": []},
            "attachment": {"type": "file", "default": "files/a.txt"},
        },
        "outputs": {"hits": {"type": "integer"}},
    }
)
SCENES: dict[str, Scenario | None] = {"lookup": LOOKUP, "other": LOOKUP, "search": SEARCH}


@pytest.fixture(autouse=True)
def _zh_hant() -> Iterator[None]:
    with use_locale("zh-Hant"):
        yield


def definition(inputs: dict[str, object], *, serial: bool = False) -> dict[str, object]:
    nodes: list[dict[str, object]] = [
        {"id": "lookup", "sceneId": "lookup", "revision": 1},
        {"id": "other", "sceneId": "lookup", "revision": 1},
        {"id": "search", "sceneId": "search", "revision": 1, "inputs": inputs},
    ]
    if serial:
        return {"nodes": nodes}
    return {"version": 2, "mode": "dag", "nodes": nodes}


def parsed(data: object) -> Workflow:
    workflow, problems = parse_workflow(data)
    assert problems == [], problems
    assert workflow is not None
    return workflow


def codes(workflow: Workflow) -> list[tuple[str, str | None]]:
    return [(problem.code, problem.input) for problem in check_workflow(workflow, SCENES)]


def search(workflow: Workflow) -> Mapping[str, object]:
    node = workflow.node("search")
    assert node is not None
    return node.inputs


# ---------------------------------------------------------------- 寫法


def test_template_parts_and_canonical_text() -> None:
    assert parse_template("完成 AND {{lookup.rows[0][0]}}") == (
        Text("完成 AND "),
        Reference("lookup", "rows", (0, 0)),
    )
    assert parse_template('{{ lookup.items[0].code }}-{{"{{"}}-{{lookup.meta["a b"]}}') == (
        Reference("lookup", "items", (0, "code")),
        Text("-{{-"),
        Reference("lookup", "meta", ("a b",)),
    )
    assert format_reference("lookup", "items", [0, "code", "a b", "編碼", 12]) == (
        'lookup.items[0].code["a b"]["編碼"][12]'
    )
    # 寫法 → 拆開 → 寫回去，得到同一段文字
    for text in ("lookup.rows[0][0]", "lookup.items[0].code", 'n-2.meta["x.y"][3].z'):
        parts = parse_template("{{" + text + "}}")
        assert len(parts) == 1
        assert isinstance(parts[0], Reference)
        assert parts[0].text() == text


@pytest.mark.parametrize(
    ("text", "code"),
    [
        ("{{lookup}}", "syntax"),
        ("{{Lookup.rows}}", "syntax"),
        ("{{lookup.rows [0]}}", "syntax"),
        ("{{lookup.rows[0]()}}", "syntax"),
        ("{{lookup.rows.length + 1}}", "syntax"),
        ("{{lookup.rows[-1]}}", "index"),
        ("{{lookup.rows[1.5]}}", "index"),
        ("{{lookup.rows[01]}}", "index"),
        ("{{lookup.rows[a]}}", "index"),
        ("{{lookup.meta.__proto__}}", "key_forbidden"),
        ('{{lookup.meta["constructor"]}}', "key_forbidden"),
        ("{{lookup.meta.prototype.x}}", "key_forbidden"),
        ('{{lookup.meta[""]}}', "key_empty"),
        ("{{today}}", "dynamic"),
        ("{{ random:1:3 }}", "dynamic"),
        ("完成 {{lookup.rows", "unclosed"),
        ('{{"abc}}', "quote"),
        ("{{ }}", "empty"),
    ],
)
def test_template_syntax_errors(text: str, code: str) -> None:
    with pytest.raises(TemplateError) as raised:
        parse_template(text)
    assert raised.value.code == code


def test_template_limits() -> None:
    deep = "{{lookup.meta" + "[0]" * (MAX_PATH + 1) + "}}"
    with pytest.raises(TemplateError) as raised:
        parse_template(deep)
    assert raised.value.code == "depth"
    many = "{{lookup.label}}" * (MAX_REFERENCES + 1)
    with pytest.raises(TemplateError) as raised:
        parse_template(many)
    assert raised.value.code == "too_many"


def test_single_reference_and_loose_sources() -> None:
    assert single_reference("{{ lookup.rowCount }}") == Reference("lookup", "rowCount")
    assert single_reference("{{lookup.items[0].code}}") == Reference("lookup", "items", (0, "code"))
    assert single_reference(" {{lookup.rowCount}}") is None
    assert single_reference("{{lookup.rowCount}}{{other.rowCount}}") is None
    assert single_reference("{{lookup.rowCount") is None
    # 寫到一半也找得出引用的節點（畫依賴用）
    assert loose_references("{{lookup.rows[0][0]}} {{other.items[") == [
        ("lookup", "rows"),
        ("other", "items"),
    ]


# ---------------------------------------------------------------- 存檔的格式


def test_save_formats_round_trip_and_single_reference_becomes_a_path() -> None:
    raw: dict[str, object] = {
        "query": {"template": "完成 AND {{lookup.rows[0][0]}}"},
        "count": {"template": "{{lookup.rowCount}}"},
        "code": {"node": "lookup", "output": "items", "path": [0, "code"]},
        "data": {"node": "lookup", "output": "rows"},
        "flag": {"value": True},
    }
    workflow = parsed(definition(raw))
    inputs = search(workflow)
    assert isinstance(inputs["query"], TemplateBinding)
    assert inputs["count"] == OutputBinding(node="lookup", output="rowCount")
    saved = workflow.to_json()
    assert saved["nodes"][2]["inputs"] == {  # type: ignore[index]
        "query": {"template": "完成 AND {{lookup.rows[0][0]}}"},
        "count": {"node": "lookup", "output": "rowCount"},
        "code": {"node": "lookup", "output": "items", "path": [0, "code"]},
        "data": {"node": "lookup", "output": "rows"},
        "flag": {"value": True},
    }
    # 存出來的內容再讀一次、再存一次完全相同（API 與編輯器往返）；不含任何樣例的值
    again = parsed(json.loads(workflow_text(workflow)))
    assert workflow_text(again) == workflow_text(workflow)
    for value in ("DEMO_A", "DEMO_B", "TAG_A", "TAG_B"):
        assert value not in workflow_text(workflow)


def test_old_definitions_are_written_exactly_as_before() -> None:
    old = definition(
        {
            "query": {"value": "試驗 {{today}}"},
            "data": {"node": "lookup", "output": "rows"},
            "count": {"auto": True},
        }
    )
    saved = json.loads(workflow_text(parsed(old)))
    assert saved["nodes"][2]["inputs"] == old["nodes"][2]["inputs"]  # type: ignore[index]
    assert "path" not in json.dumps(saved)
    assert "template" not in json.dumps(saved)


@pytest.mark.parametrize(
    ("binding", "message"),
    [
        ({"node": "lookup", "output": "rows", "path": [-1]}, "下標 -1"),
        ({"node": "lookup", "output": "rows", "path": [True]}, "0 以上的整數"),
        ({"node": "lookup", "output": "rows", "path": [1.5]}, "0 以上的整數"),
        ({"node": "lookup", "output": "meta", "path": ["__proto__"]}, "__proto__ 不能用"),
        ({"node": "lookup", "output": "meta", "path": [""]}, "不能是空的"),
        ({"node": "lookup", "output": "rows", "path": []}, "path"),
        ({"node": "lookup", "output": "rows", "path": [0] * (MAX_PATH + 1)}, "path"),
        ({"node": "lookup", "output": "rows", "template": "{{lookup.rows}}"}, "Extra"),
        ({"value": "x", "template": "{{lookup.rows}}"}, "Extra"),
        ({"template": ""}, "at least 1"),
    ],
)
def test_bad_formats_are_rejected(binding: dict[str, object], message: str) -> None:
    workflow, problems = parse_workflow(definition({"query": binding}))
    assert workflow is None
    assert any(message in problem.message for problem in problems), problems


# ---------------------------------------------------------------- 存檔前的檢查


def test_references_create_dependencies_on_every_upstream() -> None:
    workflow = parsed(
        definition(
            {
                "query": {"template": "{{lookup.label}} / {{other.rows[0][0]}}"},
                "code": {"node": "other", "output": "items", "path": [0, "code"]},
            }
        )
    )
    assert workflow.dependencies()["search"] == {"lookup", "other"}
    assert [node.id for node in workflow.execution_nodes()] == ["lookup", "other", "search"]
    assert codes(workflow) == []


def test_static_checks_cover_paths_targets_and_types() -> None:
    workflow = parsed(
        definition(
            {
                "query": {"template": "完成 AND {{lookup.rows[0][0]}} {{lookup.meta.deep[3].x}}"},
                "count": {"node": "lookup", "output": "items", "path": [0, "count"]},
                "code": {"node": "lookup", "output": "rows", "path": ["first"]},
                "flag": {"node": "lookup", "output": "meta", "path": [0]},
                "data": {"node": "lookup", "output": "rowCount", "path": [0]},
                "attachment": {"node": "lookup", "output": "report", "path": ["name"]},
            }
        )
    )
    problems = check_workflow(workflow, SCENES)
    assert [(problem.code, problem.input) for problem in problems] == [
        ("workflow.path_first_key", "flag"),
        ("workflow.path_first_index", "code"),
        ("workflow.path_not_container", "data"),
        ("workflow.reference_file_input", "attachment"),
    ]
    assert problems[1].message == (
        "節點 search：入參 code 引用 lookup.rows.first；"
        "出參是清單（array），第一層要寫下標，例如 [0]"
    )


def test_template_checks() -> None:
    def check(binding: object, name: str = "query") -> list[tuple[str, str | None]]:
        return codes(parsed(definition({name: binding})))

    assert check({"template": "{{lookup.rows[0][0]}} AND {{lookup.rowCount}}"}) == []
    assert check({"template": "完成 {{lookup.rows"}) == [("workflow.template_invalid", "query")]
    assert check({"template": "完成 {{today}}"}) == [("workflow.template_invalid", "query")]
    assert check({"template": "只有文字"}) == [("workflow.template_empty", "query")]
    assert check({"template": "共 {{lookup.rowCount}} 筆"}, "count") == [
        ("workflow.template_target", "count")
    ]
    assert check({"template": "{{lookup.rows}} 筆"}) == [("workflow.template_output_type", "query")]
    assert check({"template": "{{lookup.missing}} 筆"}) == [("workflow.output_unknown", "query")]
    assert check({"template": "{{nobody.rows[0]}} 筆"}) == [("workflow.source_unknown", "query")]
    assert check({"template": "{{search.hits}} 筆"}) == [("workflow.cycle", None)]
    assert check({"template": "{{lookup.rowCount}}"}, "attachment") == [
        ("workflow.type_mismatch", "attachment")
    ]


def test_serial_definitions_only_reference_earlier_nodes() -> None:
    later = parsed(
        {
            "nodes": [
                {
                    "id": "search",
                    "sceneId": "search",
                    "revision": 1,
                    "inputs": {"query": {"template": "完成 {{lookup.label}}"}},
                },
                {"id": "lookup", "sceneId": "lookup", "revision": 1},
            ]
        }
    )
    assert codes(later) == [("workflow.source_order", "query")]
    earlier = parsed(definition({"query": {"template": "完成 {{lookup.label}}"}}, serial=True))
    assert codes(earlier) == []


def test_unknown_structures_wait_for_the_run() -> None:
    # 宣告只到出參的型別；更深的欄位與取出的型別由執行時的入參校驗負責
    workflow = parsed(
        definition(
            {
                "query": {"node": "lookup", "output": "items", "path": [0, "code"]},
                "count": {"node": "lookup", "output": "meta", "path": ["anything", 3]},
            }
        )
    )
    assert codes(workflow) == []


# ---------------------------------------------------------------- 執行時


BINDINGS: dict[str, object] = {
    "query": {"template": "完成 AND {{lookup.rows[0][0]}}"},
    "code": {"node": "lookup", "output": "items", "path": [0, "code"]},
    "count": {"template": "{{lookup.rowCount}}"},
    "flag": {"node": "lookup", "output": "meta", "path": ["done"]},
}


def test_same_definition_follows_each_run_outputs() -> None:
    workflow = parsed(definition(BINDINGS))
    node = workflow.node("search")
    assert node is not None
    first, problems = resolve_inputs(node, {"lookup": SAMPLE_A})
    assert problems == []
    assert first == {"query": "完成 AND DEMO_A", "code": "TAG_A", "count": 1, "flag": False}
    second, problems = resolve_inputs(node, {"lookup": SAMPLE_B})
    assert problems == []
    assert second == {"query": "完成 AND DEMO_B", "code": "TAG_B", "count": 2, "flag": True}
    # 單一引用保留型別
    assert isinstance(first["count"], int)
    assert not isinstance(first["count"], bool)
    assert "DEMO_A" not in workflow_text(workflow)


def test_zero_false_and_empty_text_are_kept_but_null_is_not() -> None:
    workflow = parsed(
        definition(
            {
                "count": {"node": "lookup", "output": "meta", "path": ["zero"]},
                "flag": {"node": "lookup", "output": "meta", "path": ["done"]},
                "code": {"node": "lookup", "output": "meta", "path": ["blank"]},
                "query": {"template": "[{{lookup.meta.blank}}|{{lookup.meta.zero}}]"},
            }
        )
    )
    node = workflow.node("search")
    assert node is not None
    values, problems = resolve_inputs(node, {"lookup": SAMPLE_A})
    assert problems == []
    assert values == {"count": 0, "flag": False, "code": "", "query": "[|0]"}

    nulls = parsed(
        definition(
            {
                "code": {"node": "lookup", "output": "meta", "path": ["nothing"]},
                "query": {"template": "完成 {{lookup.meta.nothing}}"},
            }
        )
    )
    node = nulls.node("search")
    assert node is not None
    values, problems = resolve_inputs(node, {"lookup": SAMPLE_A})
    assert values == {}
    assert [problem.message for problem in problems] == [
        "節點 search：入參 code 引用 lookup.meta.nothing 取不到值："
        "lookup.meta.nothing 的值是空值（null）",
        "節點 search：入參 query 引用 lookup.meta.nothing 取不到值："
        "lookup.meta.nothing 的值是空值（null）",
    ]


BAD_VALUES: list[tuple[dict[str, object], str]] = [
    (
        {**SAMPLE_A, "rows": []},
        "節點 search：入參 query 引用 lookup.rows[0][0] 取不到值：lookup.rows 是空清單",
    ),
    (
        {**SAMPLE_A, "rows": [[]]},
        "節點 search：入參 query 引用 lookup.rows[0][0] 取不到值：lookup.rows[0] 是空清單",
    ),
    (
        {**SAMPLE_A, "rows": [["A"]], "items": []},
        "節點 search：入參 code 引用 lookup.items[0].code 取不到值：lookup.items 是空清單",
    ),
    (
        {**SAMPLE_A, "items": [{"name": SECRET}]},
        "節點 search：入參 code 引用 lookup.items[0].code 取不到值：lookup.items[0] 沒有欄位 code",
    ),
    (
        {**SAMPLE_A, "rows": [SECRET]},
        "節點 search：入參 query 引用 lookup.rows[0][0] 取不到值："
        "lookup.rows[0] 是文字，不是清單，不能用下標",
    ),
    (
        {**SAMPLE_A, "items": [[SECRET]]},
        "節點 search：入參 code 引用 lookup.items[0].code 取不到值："
        "lookup.items[0] 是清單，不是物件，不能取欄位",
    ),
    (
        {**SAMPLE_A, "rows": [[{"value": SECRET}]]},
        "節點 search：入參 query 引用 lookup.rows[0][0] 取不到值："
        "lookup.rows[0][0] 是物件，模板只能拼接文字、數字與布林",
    ),
    (
        {key: value for key, value in SAMPLE_A.items() if key != "items"},
        "節點 search：lookup 通過了，但沒有發布出參 items",
    ),
]


@pytest.mark.parametrize(("published", "message"), BAD_VALUES)
def test_bad_values_block_the_node_without_leaking_values(
    published: dict[str, object], message: str
) -> None:
    workflow = parsed(definition(BINDINGS))
    node = workflow.node("search")
    assert node is not None
    values, problems = resolve_inputs(node, {"lookup": published})
    assert message in [problem.message for problem in problems]
    for problem in problems:
        assert SECRET not in problem.message
        assert problem.input not in values  # 有問題的入參沒有值，節點不會用錯的值執行


def test_out_of_range_and_skipped_upstreams() -> None:
    workflow = parsed(
        definition({"code": {"node": "lookup", "output": "items", "path": [3, "code"]}})
    )
    node = workflow.node("search")
    assert node is not None
    _, problems = resolve_inputs(node, {"lookup": SAMPLE_A})
    assert [problem.message for problem in problems] == [
        "節點 search：入參 code 引用 lookup.items[3].code 取不到值："
        "lookup.items 沒有下標 [3]（下標從 0 開始）"
    ]
    # 上游略過或沒有通過：沒有出參
    _, problems = resolve_inputs(node, {"lookup": None})
    assert [problem.code for problem in problems] == ["workflow.source_not_passed"]
    _, problems = resolve_inputs(node, {})
    assert [problem.code for problem in problems] == ["workflow.source_not_passed"]


def test_values_taken_out_are_data_not_templates_or_dynamic_values() -> None:
    workflow = parsed(definition(BINDINGS))
    node = workflow.node("search")
    assert node is not None
    tricky = {**SAMPLE_A, "rows": [["{{today}} {{lookup.label}}"]], "items": [{"code": "{{x"}]}
    values, problems = resolve_inputs(node, {"lookup": tricky})
    assert problems == []
    assert evaluate(values["query"]) == "完成 AND {{today}} {{lookup.label}}"
    assert evaluate(values["code"]) == "{{x"
    # 預覽拿到的是沒跳脫的原值
    assert resolve_input(node, "code", {"lookup": tricky}) == ("{{x", [])


def test_messages_follow_the_language() -> None:
    workflow = parsed(definition(BINDINGS))
    node = workflow.node("search")
    assert node is not None
    with use_locale("en"):
        _, problems = resolve_inputs(node, {"lookup": {**SAMPLE_A, "rows": []}})
    assert problems[0].message == (
        "Node search: input query could not read lookup.rows[0][0]: lookup.rows is an empty array"
    )


def test_input_sources_show_the_reference_not_the_value() -> None:
    workflow = parsed(definition(BINDINGS))
    node = workflow.node("search")
    assert node is not None
    sources = input_sources(node, SEARCH)
    assert sources["query"] == InputSource("template", reference="完成 AND {{lookup.rows[0][0]}}")
    assert sources["code"] == InputSource(
        "output", node="lookup", output="items", reference="lookup.items[0].code"
    )
    assert sources["count"].to_json() == {
        "kind": "output",
        "node": "lookup",
        "output": "rowCount",
        "value": None,
    }
