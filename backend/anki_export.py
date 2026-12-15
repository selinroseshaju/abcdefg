import io
import json
import os
import sqlite3
import tempfile
import time
import zipfile
from models import FlashcardDeck


def build_apkg_bytes(deck: FlashcardDeck) -> bytes:
    """
    Build a genuine Anki-compatible .apkg archive (ZIP containing collection.anki2 SQLite DB and media JSON).
    """
    now_ms = int(time.time() * 1000)
    now_s = int(time.time())
    deck_id = 1700000000000 + deck.id
    model_id = 1700000001000 + deck.id

    with tempfile.TemporaryDirectory() as tmpdir:
        db_path = os.path.join(tmpdir, "collection.anki2")
        conn = sqlite3.connect(db_path)
        cur = conn.cursor()

        cur.executescript(
            """
            CREATE TABLE col (
                id integer primary key,
                crt integer not null,
                mod integer not null,
                scm integer not null,
                ver integer not null,
                dty integer not null,
                usn integer not null,
                ls integer not null,
                conf text not null,
                models text not null,
                decks text not null,
                dconf text not null,
                tags text not null
            );
            CREATE TABLE notes (
                id integer primary key,
                guid text not null,
                mid integer not null,
                mod integer not null,
                usn integer not null,
                tags text not null,
                flds text not null,
                sfld text not null,
                csum integer not null,
                flags integer not null,
                data text not null
            );
            CREATE TABLE cards (
                id integer primary key,
                nid integer not null,
                did integer not null,
                ord integer not null,
                mod integer not null,
                usn integer not null,
                type integer not null,
                queue integer not null,
                due integer not null,
                ivl integer not null,
                factor integer not null,
                reps integer not null,
                lapses integer not null,
                left integer not null,
                odue integer not null,
                odid integer not null,
                flags integer not null,
                data text not null
            );
            CREATE TABLE revlog (
                id integer primary key,
                cid integer not null,
                usn integer not null,
                ease integer not null,
                ivl integer not null,
                lastIvl integer not null,
                factor integer not null,
                time integer not null,
                type integer not null
            );
            CREATE TABLE graves (
                usn integer not null,
                oid integer not null,
                type integer not null
            );
            """
        )

        models = {
            str(model_id): {
                "id": model_id,
                "name": "Learn with ISA Card",
                "type": 0,
                "mod": now_s,
                "usn": -1,
                "sortf": 0,
                "did": deck_id,
                "tmpls": [
                    {
                        "name": "Card 1",
                        "ord": 0,
                        "qfmt": "<div style='font-size:28px;font-weight:bold;text-align:center'>{{Front}}</div>",
                        "afmt": "{{FrontSide}}<hr id=answer><div style='font-size:20px;text-align:center'>{{Back}}</div>",
                        "bqfmt": "",
                        "bafmt": "",
                        "did": None,
                    }
                ],
                "flds": [
                    {"name": "Front", "ord": 0, "sticky": False, "rtl": False, "font": "Arial", "size": 24, "media": []},
                    {"name": "Back", "ord": 1, "sticky": False, "rtl": False, "font": "Arial", "size": 20, "media": []},
                ],
                "css": ".card { font-family: Nunito, Arial; text-align: center; color: #1e293b; background-color: #f0f9ff; }",
            }
        }
        decks = {
            str(deck_id): {
                "id": deck_id,
                "name": f"Learn with ISA::{deck.title}",
                "mod": now_s,
                "usn": -1,
                "desc": deck.description,
                "dyn": 0,
                "collapsed": False,
                "extendNew": 10,
                "extendRev": 50,
                "conf": 1,
            }
        }
        dconf = {
            "1": {
                "id": 1,
                "name": "Default",
                "mod": now_s,
                "usn": 0,
                "maxTaken": 60,
                "autoplay": True,
                "timer": 0,
                "replayq": True,
                "new": {"bury": True, "delays": [1, 10], "initialFactor": 2500, "ints": [1, 4, 7], "order": 1, "perDay": 20},
                "rev": {"bury": True, "ease4": 1.3, "fuzz": 0.05, "ivlFct": 1, "maxIvl": 36500, "minSpace": 1, "perDay": 100},
                "lapse": {"delays": [10], "leechAction": 0, "leechFails": 8, "minInt": 1, "mult": 0},
            }
        }
        conf = {"nextPos": 1, "estTimes": True, "activeDecks": [deck_id], "sortType": "noteFld", "timeLim": 0, "sortBackwards": False, "addToCur": True, "curDeck": deck_id, "newBury": True, "newSpread": 0, "dueCounts": True, "curModel": str(model_id), "collapseTime": 1200}

        cur.execute(
            "INSERT INTO col VALUES (1, ?, ?, ?, 11, 0, 0, 0, ?, ?, ?, ?, '{}')",
            (now_s, now_ms, now_ms, json.dumps(conf), json.dumps(models), json.dumps(decks), json.dumps(dconf)),
        )

        for idx, card in enumerate(deck.cards):
            nid = now_ms + idx + 1
            cid = now_ms + 10000 + idx + 1
            flds = f"{card.front}\x1f{card.back}"
            guid = f"isa-{deck.id}-{card.id}"
            cur.execute(
                "INSERT INTO notes VALUES (?, ?, ?, ?, -1, ?, ?, ?, 0, 0, '')",
                (nid, guid, model_id, now_s, deck.topic.lower().replace(" ", "_"), flds, card.front),
            )
            cur.execute(
                "INSERT INTO cards VALUES (?, ?, ?, 0, ?, -1, 0, 0, ?, 0, 2500, 0, 0, 0, 0, 0, 0, '')",
                (cid, nid, deck_id, now_s, idx + 1),
            )

        conn.commit()
        conn.close()

        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
            zf.write(db_path, "collection.anki2")
            zf.writestr("media", "{}")
        return buf.getvalue()
