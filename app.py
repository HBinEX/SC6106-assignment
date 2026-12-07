"""Blockchain demo app: a Flask shell around four Sepolia smart contracts.

Flask only serves the pages and keeps a log of who signed in. All contract
calls happen in the browser, through the visitor's own wallet.
"""

import json
import sqlite3
from contextlib import closing
from datetime import datetime
from pathlib import Path

from flask import Flask, redirect, render_template, request, url_for

BASE_DIR = Path(__file__).parent
DB_PATH = BASE_DIR / "user.db"
CONFIG_PATH = BASE_DIR / "contracts.json"

app = Flask(__name__)


def connect():
    return sqlite3.connect(DB_PATH)


def init_db():
    with closing(connect()) as conn, conn:
        conn.execute(
            "CREATE TABLE IF NOT EXISTS user (name TEXT NOT NULL, timestamp TEXT NOT NULL)"
        )


def contract_page(template, contract_name):
    # Read on every request so an address pasted into contracts.json takes
    # effect on the next page load, without restarting the server.
    config = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    return render_template(
        template,
        contract_address=config["contracts"].get(contract_name, "").strip(),
        chain_id=config["chain_id"],
    )


@app.get("/")
def index():
    return render_template("index.html")


@app.route("/main", methods=["GET", "POST"])
def main():
    if request.method == "POST":
        name = request.form.get("q", "").strip()
        if not name:
            return redirect(url_for("index"))
        timestamp = datetime.now().isoformat(sep=" ", timespec="seconds")
        with closing(connect()) as conn, conn:
            conn.execute(
                "INSERT INTO user (name, timestamp) VALUES (?, ?)", (name, timestamp)
            )
        # Redirect so refreshing the menu does not log the same sign-in twice.
        return redirect(url_for("main"), code=303)
    return render_template("main.html", logs_cleared=request.args.get("logs_cleared") == "1")


@app.get("/transferMoney")
def transfer_money():
    return contract_page("transferMoney.html", "TransferMoney")


@app.get("/storeMoney")
def store_money():
    return contract_page("storeMoney.html", "StoreMoney")


@app.get("/trackInvoice")
def track_invoice():
    return contract_page("trackInvoice.html", "InvoiceTracker")


@app.get("/simpleVote")
def simple_vote():
    return contract_page("simpleVote.html", "SimpleVote")


@app.get("/log")
def log():
    with closing(connect()) as conn:
        rows = conn.execute("SELECT name, timestamp FROM user ORDER BY rowid").fetchall()
    return render_template("log.html", rows=rows)


@app.post("/log/clear")
def clear_logs():
    with closing(connect()) as conn, conn:
        conn.execute("DELETE FROM user")
    return redirect(url_for("main", logs_cleared=1), code=303)


init_db()

if __name__ == "__main__":
    app.run(debug=True)
