---
name: saas-scaffolder
description: Scaffolds a production-ready SaaS Monorepo (Turborepo + Next.js + FastAPI + Supabase). Use when the user wants to start a new SaaS project or setup the architecture.
---

# SaaS Scaffolder Skill

## Goal

To automatically generate the folder structure and configuration files for a high-performance "Agent-Native" SaaS architecture.

## Instructions

1. **Analyze Request:** Confirm if the user wants a full stack setup (Frontend + AI Backend).
2. **Run Scaffolder:** Execute the python script to create the directory tree.
`python scripts/scaffold_structure.py`
3. **Config Generation:** After scaffolding, read `resources/turbo.json` and ask if the user wants to apply it.

## Constraints

* Do NOT overwrite existing folders without asking.
* Ensure `apps/agent-api` is set up for Python (FastAPI).
