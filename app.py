from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import smtplib
from dotenv import load_dotenv
from email.message import EmailMessage

# Mongo is optional (won't crash if not installed / not running)
try:
    from pymongo import MongoClient
except Exception:
    MongoClient = None

load_dotenv()

# --- Config from .env ---
SENDER_EMAIL = os.getenv("SMTP_USER") or os.getenv("SENDER_EMAIL")
APP_PASSWORD = os.getenv("SMTP_PASS") or os.getenv("GMAIL_APP_PASSWORD")
RECEIVER_EMAIL = os.getenv("EMAIL_TO") or os.getenv("RECEIVER_EMAIL")

SMTP_HOST = os.getenv("SMTP_HOST") or "smtp.gmail.com"
SMTP_PORT = int(os.getenv("SMTP_PORT") or "465")

# Optional Mongo config
MONGO_URI = os.getenv("MONGO_URI") or "mongodb://localhost:27017/"
DB_NAME = os.getenv("DB_NAME") or "xavier_firma"
COLLECTION_NAME = os.getenv("COLLECTION_NAME") or "Kontaktformular"

app = Flask(__name__)
CORS(app)

# --- Optional Mongo setup (won't crash your app if it fails) ---
collection = None
if MongoClient is not None:
    try:
        client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=1500)
        # force a quick connection check
        client.server_info()
        db = client[DB_NAME]
        collection = db[COLLECTION_NAME]
        print("✅ MongoDB connected")
    except Exception as e:
        print("⚠ MongoDB not available (continuing without DB):", str(e))
        collection = None


def clean(s: str) -> str:
    # removes non-breaking spaces and trims
    return (s or "").replace("\xa0", " ").strip()


@app.route("/api/contact", methods=["POST"])
def contact():
    try:
        if not SENDER_EMAIL or not APP_PASSWORD or not RECEIVER_EMAIL:
            return jsonify({"error": "Missing email env vars. Check .env (SMTP_USER, SMTP_PASS, EMAIL_TO)."}), 500

        data = request.get_json() or {}

        salutation = clean(data.get("salutation"))
        first_name = clean(data.get("firstName"))
        last_name = clean(data.get("lastName"))
        sender_email = clean(data.get("email"))
        inquiry_type = clean(data.get("inquiryType"))
        subject = clean(data.get("subject"))
        message = clean(data.get("message"))

        # Save to Mongo if available (optional)
        if collection is not None:
            try:
                collection.insert_one(data)
            except Exception as e:
                print("⚠ Mongo insert failed (continuing):", str(e))

        email_subject = clean(f"Neue Nachricht von {first_name} {last_name} ({salutation})")

        html_body = f"""\
<html>
  <body style="font-family:Arial, sans-serif; line-height:1.5;">
    <h2 style="color:#2b5a2b;">Neue Kontaktanfrage über Ihre Website</h2>
    <p><b>Anrede:</b> {salutation}</p>
    <p><b>Vorname:</b> {first_name}</p>
    <p><b>Nachname:</b> {last_name}</p>
    <p><b>E-Mail:</b> {sender_email}</p>
    <p><b>Art der Anfrage:</b> {inquiry_type}</p>
    <p><b>Betreff:</b> {subject}</p>
    <p><b>Nachricht:</b><br>{message}</p>
  </body>
</html>
"""

        plain_body = (
            f"Neue Kontaktanfrage\n\n"
            f"Anrede: {salutation}\n"
            f"Vorname: {first_name}\n"
            f"Nachname: {last_name}\n"
            f"E-Mail: {sender_email}\n"
            f"Art der Anfrage: {inquiry_type}\n"
            f"Betreff: {subject}\n\n"
            f"Nachricht:\n{message}\n"
        )

        # ✅ EmailMessage avoids ASCII header/body issues + uses UTF-8 cleanly
        msg = EmailMessage()
        msg["Subject"] = email_subject
        msg["From"] = SENDER_EMAIL
        msg["To"] = RECEIVER_EMAIL
        if sender_email:
            msg["Reply-To"] = sender_email

        msg.set_content(plain_body, charset="utf-8")
        msg.add_alternative(html_body, subtype="html", charset="utf-8")

        with smtplib.SMTP_SSL(SMTP_HOST, SMTP_PORT) as server:
            server.login(SENDER_EMAIL, APP_PASSWORD)
            server.send_message(msg)

        print("✅ E-Mail erfolgreich gesendet")
        return jsonify({"message": "Nachricht erfolgreich gesendet!"}), 200

    except Exception as e:
        print("❌ Fehler:", str(e))
        return jsonify({"error": str(e)}), 500


@app.route("/api/health")
def health():
    return jsonify({"status": "Backend läuft erfolgreich 🚀"}), 200


if __name__ == "__main__":
    app.run(debug=True)