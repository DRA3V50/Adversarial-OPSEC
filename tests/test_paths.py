from __future__ import annotations

from pathlib import Path

import pytest

from adversarial_opsec.paths import UnsafePathError, resolve_package_path


def test_safe_relative_path_resolves(tmp_path: Path) -> None:
    (tmp_path / "evidence").mkdir()
    target = tmp_path / "evidence" / "sample.log"
    target.write_text("fixture", encoding="utf-8")
    assert resolve_package_path(tmp_path, "evidence/sample.log", must_exist=True) == target.resolve()


@pytest.mark.parametrize("value", ["../secret.txt", "/etc/passwd", "C:/secret.txt", "evidence\\..\\secret.txt", "./meta.json"])
def test_unsafe_paths_are_rejected(tmp_path: Path, value: str) -> None:
    with pytest.raises(UnsafePathError):
        resolve_package_path(tmp_path, value)


def test_symlink_escape_is_rejected(tmp_path: Path) -> None:
    root = tmp_path / "package"
    root.mkdir()
    outside = tmp_path / "outside.txt"
    outside.write_text("outside", encoding="utf-8")
    link = root / "escape.txt"
    try:
        link.symlink_to(outside)
    except (OSError, NotImplementedError):
        pytest.skip("Symlink creation is not permitted in this environment.")
    with pytest.raises(UnsafePathError):
        resolve_package_path(root, "escape.txt", must_exist=True)
