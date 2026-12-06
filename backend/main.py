import os
from typing import List
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()
app = FastAPI(title="Financially Delusional API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Category(BaseModel):
    name: str
    value: float

class RoastRequest(BaseModel):
    income: float
    expenses: float
    categories: List[Category]

@app.get("/health")
def health():
    return {"status": "ok", "service": "financially-delusional"}

@app.post("/roast")
def roast(payload: RoastRequest):
    api_key = os.getenv("OPENAI_API_KEY")
    top = max(payload.categories, key=lambda x: x.value, default=None)
    if not api_key:
        if top:
            return {"roast": f"You spent ${top.value:,.2f} on {top.name}. Your budget has filed a missing-person report."}
        return {"roast": "No spending data yet. Even your money is keeping its secrets."}
    from openai import OpenAI
    client = OpenAI(api_key=api_key)
    summary = {
        "income": round(payload.income, 2),
        "expenses": round(payload.expenses, 2),
        "categories": [{"name": c.name, "spend": round(c.value, 2)} for c in payload.categories],
    }
    response = client.responses.create(
        model="gpt-4.1-mini",
        instructions=(
            "You are a witty but kind personal-finance comedian. Give a concise 2-3 sentence "
            "roast based only on the supplied aggregate data. Be funny, never cruel. "
            "Do not shame poverty, debt, medical spending, or essential expenses. "
            "Do not present yourself as a financial advisor or make unsupported claims."
        ),
        input=f"Write a playful spending reality check from this summary: {summary}",
    )
    return {"roast": response.output_text}
