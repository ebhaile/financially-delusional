# Financially Delusional

A hackathon MVP: a satirical personal-finance dashboard that imports CSV transactions, categorizes spending, calculates a playful "delusion score", forecasts spending, and generates humorous feedback.

## Run locally

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Open the local URL Vite prints.

### Optional AI backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Add your OpenAI API key to .env if you want AI-generated roasts.
uvicorn main:app --reload
```

The frontend works without the backend. It uses built-in roast templates when the API is unavailable.

## CSV format

Use a CSV with columns such as:
- `date`
- `description` (or `merchant`)
- `amount`

Amounts should be positive for spending and negative for income, or use a `type` column with `income` / `expense`. The importer never connects to a bank. Use sample or anonymized data for demos.

## Demo
Click **Load demo data** to populate fictional transactions. The score and dashboard are illustrative entertainment, not financial advice or a creditworthiness measure.
