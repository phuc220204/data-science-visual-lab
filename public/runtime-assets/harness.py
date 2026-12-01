"""Browser-only harness. All exercise input is scoped to disposable fixtures."""
import ast
import json
import os
import re
import sqlite3
import tempfile
from pathlib import Path


def python_run(source, fixture, contract, package):
    syntax = ast.parse(source, filename="solution.py")
    functions = {node.name for node in syntax.body if isinstance(node, ast.FunctionDef)}
    structure = set(contract["functions"]).issubset(functions)
    if package != "standard":
        imports = set()
        for node in ast.walk(syntax):
            if isinstance(node, ast.Import):
                imports.update(alias.name.split(".")[0] for alias in node.names)
            elif isinstance(node, ast.ImportFrom) and node.module and node.level == 0:
                imports.add(node.module.split(".")[0])
        structure = structure and package in imports
    if contract["vectorized"]:
        loops = (ast.For, ast.While, ast.AsyncFor, ast.ListComp, ast.DictComp, ast.SetComp, ast.GeneratorExp)
        structure = structure and not any(isinstance(node, loops) or (
            isinstance(node, ast.Call) and isinstance(node.func, ast.Name)
            and node.func.id in {"map", "filter", "reduce"}
        ) for node in ast.walk(syntax))
    previous = os.getcwd()
    with tempfile.TemporaryDirectory() as workspace:
        try:
            os.chdir(workspace)
            for file in fixture["files"]:
                Path(file["name"]).write_text(file["text"], encoding="utf8")
            scope = {"__name__": "__main__", "__file__": "solution.py"}
            exec(compile(syntax, "solution.py", "exec"), scope)
            if contract["output"] == "file":
                output = Path(contract["filename"])
                if not output.is_file():
                    raise ValueError(f"Chưa tạo tệp {output.name}.")
                if output.stat().st_size > 64000:
                    raise ValueError("Tệp đầu ra vượt giới hạn.")
                value = json.loads(output.read_text(encoding="utf8"))
            elif "result" in scope:
                value = scope["result"]
            else:
                raise ValueError("Hãy gán đầu ra vào biến result.")
            return value, structure
        finally:
            os.chdir(previous)


def sql_run(source, fixture, contract):
    database = sqlite3.connect(":memory:")
    try:
        for table in fixture["tables"]:
            name, columns = table["name"], table["columns"]
            definition = ", ".join(f'"{column["name"]}" {column["type"]}' for column in columns)
            database.execute(f'CREATE TABLE "{name}" ({definition})')
            labels = ", ".join("?" for _ in columns)
            database.executemany(f'INSERT INTO "{name}" VALUES ({labels})', table["rows"])
        database.execute("PRAGMA query_only = ON")
        allowed_ops = (sqlite3.SQLITE_SELECT, sqlite3.SQLITE_READ, sqlite3.SQLITE_FUNCTION, sqlite3.SQLITE_RECURSIVE)
        database.set_authorizer(lambda op, _, name, _database, _source:
            sqlite3.SQLITE_OK if op in allowed_ops and
                (op != sqlite3.SQLITE_FUNCTION or name not in ("load_extension", "random", "randomblob"))
            else sqlite3.SQLITE_DENY)
        cursor = database.execute(source)
        if not cursor.description:
            raise ValueError("Truy vấn cần trả về bảng kết quả.")
        columns = [column[0] for column in cursor.description]
        if len(columns) > 16 or any(len(column) > 400 for column in columns):
            raise ValueError('Tên cột hoặc số cột vượt giới hạn.')
        rows = cursor.fetchmany(201)
        if len(rows) > 200:
            raise ValueError("Kết quả vượt 200 dòng.")
        tokens = re.sub(r"--[^\n]*|/\*.*?\*/|'(?:''|[^'])*'|\"(?:\"\"|[^\"])*\"|\[[^\]]*\]|`[^`]*`", " ", source, flags=re.S)
        structure = not contract["withWindow"] or (
            re.match(r"^\s*WITH\b", tokens, re.I) is not None and re.search(r"\bOVER\s*\(", tokens, re.I) is not None
        )
        return rows, structure, columns
    finally:
        database.close()


def grade(payload):
    job = json.loads(payload)
    lab, source = job["lab"], job["source"]
    outputs = []
    for fixture in (lab["fixtures"] if job["all"] else lab["fixtures"][:1]):
        if lab["language"] == "sql":
            value, structure, columns = sql_run(source, fixture, lab["contract"])
            outputs.append({"id": fixture["id"], "value": value, "structure": structure, "columns": columns})
        else:
            value, structure = python_run(source, fixture, lab["contract"], lab["packages"])
            outputs.append({"id": fixture["id"], "value": value, "structure": structure})
    encoded = json.dumps(outputs, ensure_ascii=False, allow_nan=False)
    if len(encoded.encode("utf8")) > 256000:
        raise ValueError("Kết quả vượt giới hạn.")
    return encoded


grade(payload)
