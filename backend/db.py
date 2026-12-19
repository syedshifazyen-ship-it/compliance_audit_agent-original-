import os
import sqlite3

DB_PATH = os.path.join(os.path.dirname(__file__), "compliance.db")

def get_conn():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_conn()
    conn.executescript("""
    CREATE TABLE IF NOT EXISTS companies (
        id INTEGER PRIMARY KEY,
        name TEXT UNIQUE NOT NULL
    );
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY,
        company_id INTEGER NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS documents (
        id INTEGER PRIMARY KEY,
        company_id INTEGER NOT NULL,
        doc_type TEXT NOT NULL DEFAULT 'audit',
        filename TEXT NOT NULL,
        path TEXT NOT NULL,
        status TEXT NOT NULL,
        extracted_text TEXT,
        uploaded_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS findings (
        id INTEGER PRIMARY KEY,
        company_id INTEGER NOT NULL,
        document_id INTEGER NOT NULL,
        page INTEGER,
        title TEXT NOT NULL,
        description TEXT,
        severity TEXT NOT NULL,
        risk_score INTEGER NOT NULL,
        risk_level TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'open',
        due_date TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS reports (
        id INTEGER PRIMARY KEY,
        company_id INTEGER NOT NULL,
        path TEXT NOT NULL,
        created_at TEXT NOT NULL
    );
    

    """)

    # Migration: add seen_before to existing databases
    cols = [r[1] for r in conn.execute("PRAGMA table_info(findings)").fetchall()]
    if "seen_before" not in cols:
        conn.execute("ALTER TABLE findings ADD COLUMN seen_before INTEGER NOT NULL DEFAULT 0")
    
    conn.commit()
    conn.close()

def company_name(company_id: int) -> str:
    conn = get_conn()
    try:
        row = conn.execute("SELECT name FROM companies WHERE id = ?", (company_id,)).fetchone()
        return row["name"] if row else ""
    finally:
        conn.close()
