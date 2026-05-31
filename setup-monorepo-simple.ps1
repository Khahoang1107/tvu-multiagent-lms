#!/usr/bin/env pwsh
# Setup Script for TVU Multi-Agent LMS Monorepo
# Usage: .\setup-monorepo-simple.ps1

Write-Host "========================================"
Write-Host "  TVU Multi-Agent LMS - Setup Script"
Write-Host "========================================"

# ============ VARIABLES ============
$REPO_URL = "https://github.com/Khahoang1107/tvu-multiagent-lms.git"
$WORKSPACE = "D:\Multi-Agent"
$REPO_NAME = "tvu-multiagent-lms"
$REPO_PATH = Join-Path $WORKSPACE $REPO_NAME

# ============ STEP 1: CLONE REPO ============
Write-Host ""
Write-Host "[1] Cloning repository..."

if (Test-Path $REPO_PATH) {
    Write-Host "[OK] Repository already exists"
}
else {
    git clone $REPO_URL $REPO_PATH
    Write-Host "[OK] Repository cloned"
}

cd $REPO_PATH

# ============ STEP 2: CREATE FOLDER STRUCTURE ============
Write-Host ""
Write-Host "[2] Creating folder structure..."

$folders = @(
    "agents/orchestrator/tests",
    "agents/orchestrator/docs",
    "agents/student_model/models",
    "agents/student_model/trainer",
    "agents/student_model/tests",
    "agents/student_model/docs",
    "agents/content/nlp",
    "agents/content/indexing",
    "agents/content/rag",
    "agents/content/parsers",
    "agents/content/tests",
    "agents/content/docs",
    "agents/assessment/tests",
    "agents/assessment/docs",
    "agents/recommendation/algorithms",
    "agents/recommendation/rankers",
    "agents/recommendation/tests",
    "agents/recommendation/docs",
    "agents/monitoring/tests",
    "agents/monitoring/docs",
    "core/tests",
    "domain/models",
    "domain/repositories",
    "domain/services",
    "domain/tests",
    "infrastructure/database",
    "infrastructure/lms",
    "infrastructure/vector_store",
    "infrastructure/tests",
    "api/routers",
    "api/schemas",
    "api/middleware",
    "api/tests",
    "tests/unit",
    "tests/integration",
    "tests/e2e",
    "tests/fixtures",
    "docker",
    "scripts",
    "docs",
    "notebooks",
    "data/raw",
    "data/processed",
    "data/benchmarks"
)

foreach ($folder in $folders) {
    $path = Join-Path $REPO_PATH $folder
    New-Item -ItemType Directory -Path $path -Force | Out-Null
}

Write-Host "[OK] Created $($folders.Count) folders"

# ============ STEP 3: CREATE __init__.py FILES ============
Write-Host ""
Write-Host "[3] Creating Python package files..."

$packages = @(
    "agents",
    "agents/orchestrator",
    "agents/student_model",
    "agents/student_model/models",
    "agents/student_model/trainer",
    "agents/content",
    "agents/content/nlp",
    "agents/content/indexing",
    "agents/content/rag",
    "agents/content/parsers",
    "agents/assessment",
    "agents/recommendation",
    "agents/recommendation/algorithms",
    "agents/recommendation/rankers",
    "agents/monitoring",
    "core",
    "domain",
    "domain/models",
    "domain/repositories",
    "domain/services",
    "infrastructure",
    "infrastructure/database",
    "infrastructure/lms",
    "infrastructure/vector_store",
    "api",
    "api/routers",
    "api/schemas",
    "api/middleware",
    "tests",
    "tests/unit",
    "tests/integration",
    "tests/e2e"
)

foreach ($pkg in $packages) {
    $init_file = Join-Path $REPO_PATH $pkg "__init__.py"
    New-Item -Path $init_file -Force | Out-Null
}

Write-Host "[OK] Created Python package files"

# ============ STEP 4: CREATE CONFIG FILES ============
Write-Host ""
Write-Host "[4] Creating configuration files..."

# pyproject.toml
$pyproject_content = @"
[project]
name = "mas-lms"
version = "0.1.0"
description = "Multi-Agent Adaptive Learning System for TVU"
requires-python = ">=3.11"
authors = [{name = "TVU Team"}]

dependencies = [
    "fastapi>=0.100.0",
    "uvicorn>=0.23.0",
    "pydantic>=2.0",
    "sqlalchemy>=2.0",
    "redis>=5.0",
    "httpx>=0.24.0",
    "torch>=2.0",
    "transformers>=4.30",
    "scikit-learn>=1.3.0",
    "numpy>=1.24.0",
    "pandas>=2.0.0",
]

[project.optional-dependencies]
dev = [
    "pytest>=7.4.0",
    "pytest-cov>=4.1.0",
    "pytest-asyncio>=0.21.0",
    "black>=23.0",
    "flake8>=6.0",
    "mypy>=1.4",
    "isort>=5.12",
]

[tool.pytest.ini_options]
testpaths = ["tests", "agents/*/tests"]
python_files = "test_*.py"
addopts = "-v --cov=agents --cov=core --cov=domain"

[tool.black]
line-length = 100

[tool.mypy]
python_version = "3.11"
strict = true

[build-system]
requires = ["setuptools>=65.0"]
build-backend = "setuptools.build_meta"
"@

Set-Content -Path (Join-Path $REPO_PATH "pyproject.toml") -Value $pyproject_content -Encoding UTF8
Write-Host "[OK] Created pyproject.toml"

# .env.example
$env_content = @"
# Environment Configuration
ENVIRONMENT=development
DEBUG=true

# Database
DB_URL=postgresql://mas_user:mas_password@localhost:5432/mas_db
DB_ECHO=true

# Redis
REDIS_URL=redis://localhost:6379

# LMS Integration
MOODLE_URL=http://localhost:8080
MOODLE_TOKEN=

# LLM
OPENAI_API_KEY=

# Vector Store
CHROMA_HOST=localhost
CHROMA_PORT=8000

# Logging
LOG_LEVEL=INFO
"@

Set-Content -Path (Join-Path $REPO_PATH ".env.example") -Value $env_content -Encoding UTF8
Write-Host "[OK] Created .env.example"

# pytest.ini
$pytest_content = @"
[pytest]
testpaths = tests agents
python_files = test_*.py
python_classes = Test*
python_functions = test_*
addopts = -v --tb=short --strict-markers

markers =
    unit: Unit tests
    integration: Integration tests
    e2e: End-to-end tests
    slow: Slow tests
"@

Set-Content -Path (Join-Path $REPO_PATH "pytest.ini") -Value $pytest_content -Encoding UTF8
Write-Host "[OK] Created pytest.ini"

# requirements.txt
$req_content = @"
# Core
fastapi==0.100.1
uvicorn==0.23.2
pydantic==2.3.0
sqlalchemy==2.0.20
redis==5.0.0
httpx==0.24.1

# ML/Data
torch==2.0.1
transformers==4.33.0
scikit-learn==1.3.1
numpy==1.24.3
pandas==2.0.3

# Testing
pytest==7.4.2
pytest-cov==4.1.0
pytest-asyncio==0.21.1

# Linting
black==23.9.1
flake8==6.1.0
mypy==1.5.1
isort==5.12.0
"@

Set-Content -Path (Join-Path $REPO_PATH "requirements.txt") -Value $req_content -Encoding UTF8
Write-Host "[OK] Created requirements.txt"

# ============ STEP 5: CREATE INITIAL CODE TEMPLATES ============
Write-Host ""
Write-Host "[5] Creating code templates..."

# core/base_agent.py
$base_agent_content = @"
from abc import ABC, abstractmethod
from typing import Any, Dict, List
from dataclasses import dataclass
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

@dataclass
class AgentMessage:
    """Standard message format between agents"""
    sender: str
    receiver: str
    intent: str
    content: Dict[str, Any]
    correlation_id: str
    timestamp: str

class BaseAgent(ABC):
    """Abstract BDI Agent - all agents must inherit this"""
    
    def __init__(self, agent_id: str, config: dict):
        self.agent_id = agent_id
        self.config = config
        self._beliefs = {}
        self._message_bus = None
        logger.info(f"Agent [{self.agent_id}] initialized")
    
    @abstractmethod
    async def perceive(self, event: dict) -> None:
        """Receive event from environment"""
        pass
    
    @abstractmethod
    async def reason(self) -> List[str]:
        """Decide which intentions to execute"""
        pass
    
    @abstractmethod
    async def act(self, intentions: List[str]) -> List[AgentMessage]:
        """Execute intentions"""
        pass
    
    async def run(self):
        """BDI cycle"""
        while True:
            # Perceive
            event = await self._message_bus.get_next_event(self.agent_id)
            await self.perceive(event)
            
            # Reason
            intentions = await self.reason()
            
            # Act
            messages = await self.act(intentions)
            
            # Send messages
            for msg in messages:
                await self._message_bus.send_message(msg)
"@

Set-Content -Path (Join-Path $REPO_PATH "core/base_agent.py") -Value $base_agent_content -Encoding UTF8
Write-Host "[OK] Created core/base_agent.py"

# core/message_bus.py
$message_bus_content = @"
from typing import Any, Dict, Callable
from dataclasses import dataclass
from datetime import datetime
import json

class MessageBus:
    """Inter-agent communication bus"""
    
    def __init__(self):
        self.api_endpoints = {}
        self.handlers = {}
    
    def register_service(self, service_name: str, host: str, port: int):
        """Register service endpoint"""
        self.api_endpoints[service_name] = f"http://{host}:{port}"
    
    async def send_message(self, message: dict):
        """Send message between agents"""
        pass
    
    async def get_next_event(self, agent_id: str):
        """Get next event for agent"""
        pass

message_bus = MessageBus()
"@

Set-Content -Path (Join-Path $REPO_PATH "core/message_bus.py") -Value $message_bus_content -Encoding UTF8
Write-Host "[OK] Created core/message_bus.py"

# Create agent templates
$agents = @("orchestrator", "student_model", "content", "assessment", "recommendation", "monitoring")

foreach ($agent in $agents) {
    $agent_name = $agent -replace '_', ' '
    $agent_template = @"
from core.base_agent import BaseAgent
from typing import List, Dict, Any

class ${agent}Agent(BaseAgent):
    """$agent_name Agent implementation"""
    
    async def perceive(self, event: dict) -> None:
        """Perceive environment events"""
        pass
    
    async def reason(self) -> List[str]:
        """Reason about beliefs and decide intentions"""
        pass
    
    async def act(self, intentions: List[str]) -> list:
        """Execute intentions"""
        pass
"@
    
    Set-Content -Path (Join-Path $REPO_PATH "agents/$agent/agent.py") -Value $agent_template -Encoding UTF8
}

Write-Host "[OK] Created agent templates for 6 agents"

# ============ STEP 6: GIT INITIAL COMMIT ============
Write-Host ""
Write-Host "[6] Git initial commit..."

git add .

$commit_msg = @"
chore: initialize monorepo structure

Create 6 agent folders, core kernel, domain/infrastructure/API layers
Setup pytest, black, mypy configuration
Add pyproject.toml and requirements.txt
"@

git commit -m $commit_msg -q

if ($LASTEXITCODE -eq 0) {
    Write-Host "[OK] Initial commit created"
}
else {
    Write-Host "[INFO] Nothing to commit"
}

# ============ STEP 7: CREATE BRANCHES ============
Write-Host ""
Write-Host "[7] Creating Git branches..."

# Create develop branch
git checkout -b develop 2>$null
git push -u origin develop -q 2>$null

# Create feature branches
$agents_for_branches = @(
    "orchestrator",
    "student-model",
    "content",
    "assessment",
    "recommendation",
    "monitoring"
)

foreach ($agent in $agents_for_branches) {
    git checkout develop -q
    git checkout -b "feature/$agent-agent" 2>$null
    git push -u origin "feature/$agent-agent" -q 2>$null
    Write-Host "    [OK] Created feature/$agent-agent"
}

# ============ VERIFICATION ============
Write-Host ""
Write-Host "[8] Verification..."

$branches = git branch -a
Write-Host ""
Write-Host "Git Branches:"
$branches | ForEach-Object { Write-Host "    $_" }

# Check folder structure
$folder_count = (Get-ChildItem -Path $REPO_PATH -Recurse -Directory).Count
Write-Host ""
Write-Host "Total Folders: $folder_count"

# List key files
Write-Host ""
Write-Host "Key Files Created:"
@("pyproject.toml", "requirements.txt", ".env.example", "pytest.ini", "core/base_agent.py", "core/message_bus.py") | ForEach-Object {
    if (Test-Path (Join-Path $REPO_PATH $_)) {
        Write-Host "    [OK] $_"
    }
}

# ============ FINAL SUMMARY ============
Write-Host ""
Write-Host "========================================"
Write-Host "  [SUCCESS] SETUP COMPLETE!"
Write-Host "========================================"

Write-Host ""
Write-Host "Repository Location: $REPO_PATH"
Write-Host ""
Write-Host "Next Steps:"
Write-Host "  1. cd $REPO_PATH"
Write-Host "  2. python -m venv venv"
Write-Host "  3. .\venv\Scripts\Activate.ps1"
Write-Host "  4. pip install -e '.[dev]'"
Write-Host "  5. pytest tests/ -v"
Write-Host ""
Write-Host "Repository URL:"
Write-Host "  $REPO_URL"
Write-Host ""
