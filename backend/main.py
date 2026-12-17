from dotenv import load_dotenv
load_dotenv()  # must run before anything reads env vars

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from db import init_db
from routes import (auth, documents, compliance, dashboard,
                    memory, assistant, reports, policies)

app = FastAPI(title="Compliance & Audit Agent")
app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_methods=["*"], allow_headers=["*"])

init_db()
for r in (auth, documents, compliance, dashboard, memory, assistant, reports, policies):
    app.include_router(r.router)
