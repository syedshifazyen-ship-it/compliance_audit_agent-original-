import sqlite3
from fastapi import APIRouter, HTTPException
from db import get_conn
from models.schemas import SignupIn, LoginIn
from models.user import TokenOut
from utils.security import hash_password, check_password, make_token

router = APIRouter(tags=["auth"])

@router.post("/auth/signup", response_model=TokenOut)
def signup(body: SignupIn):
    conn = get_conn()
    try:
        try:
            cur = conn.execute("INSERT INTO companies (name) VALUES (?)", (body.company,))
            company_id = cur.lastrowid
            cur = conn.execute(
                "INSERT INTO users (company_id, email, password_hash) VALUES (?, ?, ?)",
                (company_id, body.email, hash_password(body.password)),
            )
        except sqlite3.IntegrityError:
            raise HTTPException(400, "Company or email already registered")
        conn.commit()
        return TokenOut(token=make_token(cur.lastrowid, company_id), company=body.company)
    finally:
        conn.close()

@router.post("/auth/login", response_model=TokenOut)
def login(body: LoginIn):
    conn = get_conn()
    try:
        row = conn.execute(
            "SELECT u.id, u.company_id, u.password_hash, c.name "
            "FROM users u JOIN companies c ON c.id = u.company_id WHERE u.email = ?",
            (body.email,),
        ).fetchone()
    finally:
        conn.close()
    if not row or not check_password(body.password, row["password_hash"]):
        raise HTTPException(401, "Wrong email or password")
    return TokenOut(token=make_token(row["id"], row["company_id"]), company=row["name"])
