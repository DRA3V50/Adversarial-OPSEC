from __future__ import annotations

from adversarial_opsec.environment import check_environment
from adversarial_opsec.results import ValidationReport


def test_environment_check_is_non_installing(example_metadata: dict) -> None:
    report = ValidationReport("check-environment", "0.1.0")
    check_environment(example_metadata, report)
    assert any(check.check_id == "environment-probe-boundary" for check in report.checks)
    assert not any(check.check_id == "software-install" for check in report.checks)
