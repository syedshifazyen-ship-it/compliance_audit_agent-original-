from dotenv import load_dotenv
load_dotenv()  # must run before anything reads env vars

import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from db import init_db
from routes import (auth, documents, compliance, dashboard,
                    memory, assistant, reports, policies)
from services import memory_service


@asynccontextmanager
async def lifespan(app: FastAPI):
    await asyncio.to_thread(memory_service.health_check)  # run outside the event loop
    yield


app = FastAPI(title="Compliance & Audit Agent", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "https://compliance-audit-agent-original-1.onrender.com"],
    allow_methods=["*"],
    allow_headers=["*"],
)

init_db()
for r in (auth, documents, compliance, dashboard, memory, assistant, reports, policies):
    app.include_router(r.router)
