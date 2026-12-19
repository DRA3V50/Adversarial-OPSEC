from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
REGISTRY = ROOT / "web" / "src" / "data" / "toolRegistry.ts"
APP = ROOT / "web" / "src" / "App.tsx"
GUIDES = ROOT / "web" / "src" / "data" / "toolGuides.ts"


def test_registry_keeps_fourteen_categories_and_forty_two_tools():
    text = REGISTRY.read_text(encoding="utf-8")
    categories = re.findall(r"^    id: '[^']+',\n    name:", text, re.MULTILINE)
    tools = re.findall(r"\{ id: '[^']+', name:", text)
    assert len(categories) == 14
    assert len(tools) == 42


def test_registry_has_no_external_documentation_urls():
    text = REGISTRY.read_text(encoding="utf-8")
    assert "documentationUrl" not in text
    assert not re.search(r"https?://", text)


def test_tool_profiles_show_original_aopsec_guides():
    app = APP.read_text(encoding="utf-8")
    guides = GUIDES.read_text(encoding="utf-8")
    assert "Open official documentation" not in app
    assert "Open Adversarial-OPSEC guide" in app
    assert "Original Adversarial-OPSEC learning guidance" in guides
