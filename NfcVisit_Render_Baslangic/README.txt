NfcVisit AI - Render backend

Render Web Service settings:
- Runtime: Node
- Root Directory: NfcVisit_AI_Backend
- Build Command: npm install
- Start Command: npm start

Render Environment Variables:
- OPENAI_API_KEY = your secret API key (never commit it to GitHub)
- OPENAI_MODEL = gpt-4.1-mini (optional)

Health check: /health
Chat endpoint: POST /api/chat
JSON body: {"message":"Merhaba"}
Response: {"answer":"..."}
