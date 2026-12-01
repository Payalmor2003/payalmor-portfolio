"""Pytest fixtures: ensures no LLM provider is configured for deterministic tests
and provides a shared TestClient."""
import os
import sys
from pathlib import Path

import pytest

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

# Force degraded (unconfigured) mode for tests regardless of local .env.
os.environ["LLM_PROVIDER"] = "none"
os.environ.pop("AZURE_OPENAI_API_KEY", None)
os.environ.pop("OPENAI_API_KEY", None)


@pytest.fixture(scope="session")
def client():
    from fastapi.testclient import TestClient

    from app.main import app

    with TestClient(app) as test_client:
        yield test_client
