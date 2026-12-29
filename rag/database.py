import json
import logging
import os
import sqlite3
from contextlib import contextmanager
from typing import Any, Dict, List, Optional

logger = logging.getLogger("novashop.database")

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(SCRIPT_DIR, "data", "Product.json")
_DEFAULT_DB_PATH = (
    "/tmp/novashop.db"
    if os.getenv("VERCEL")
    else os.path.join(SCRIPT_DIR, "data", "novashop.db")
)
DB_PATH = os.getenv("DATABASE_PATH", _DEFAULT_DB_PATH)


@contextmanager
def get_connection(db_path: str = DB_PATH):
    os.makedirs(os.path.dirname(db_path), exist_ok=True)
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db(db_path: str = DB_PATH) -> None:
    """Create SQLite tables and seed products from Product.json if empty."""
    with get_connection(db_path) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY,
                name TEXT NOT NULL,
                brand TEXT DEFAULT 'NovaShop',
                category TEXT NOT NULL,
                price REAL NOT NULL,
                description TEXT NOT NULL,
                image TEXT DEFAULT '',
                rating REAL DEFAULT 4.5,
                reviews INTEGER DEFAULT 0,
                in_stock INTEGER DEFAULT 1,
                stock_count INTEGER DEFAULT 25,
                badge TEXT DEFAULT '',
                features_json TEXT DEFAULT '[]',
                specifications_json TEXT DEFAULT '{}',
                is_custom INTEGER DEFAULT 0
            )
            """
        )

        count = conn.execute("SELECT COUNT(*) FROM products").fetchone()[0]
        if count == 0 and os.path.exists(DATA_PATH):
            seed_from_json(conn, DATA_PATH)


def _infer_brand(name: str) -> str:
    if not name:
        return "NovaShop"
    first = name.split()[0].strip("—-")
    return first if len(first) > 1 else "NovaShop"


def _row_to_product(row: sqlite3.Row) -> Dict[str, Any]:
    return {
        "id": row["id"],
        "name": row["name"],
        "brand": row["brand"] or _infer_brand(row["name"]),
        "category": row["category"],
        "price": float(row["price"]),
        "description": row["description"],
        "image": row["image"] or "",
        "rating": float(row["rating"]),
        "reviews": int(row["reviews"]),
        "inStock": bool(row["in_stock"]),
        "stockCount": int(row["stock_count"]),
        "badge": row["badge"] or "",
        "features": json.loads(row["features_json"] or "[]"),
        "specifications": json.loads(row["specifications_json"] or "{}"),
        "isCustom": bool(row["is_custom"]),
    }


def seed_from_json(conn: sqlite3.Connection, json_path: str = DATA_PATH) -> int:
    with open(json_path, encoding="utf-8") as f:
        payload = json.load(f)
    products = payload.get("products", [])
    inserted = 0
    for item in products:
        if not item.get("name") or item.get("price") is None:
            logger.warning("Skipping invalid product during seed: %s", item)
            continue
        conn.execute(
            """
            INSERT OR REPLACE INTO products (
                id, name, brand, category, price, description, image,
                rating, reviews, in_stock, stock_count, badge,
                features_json, specifications_json, is_custom
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                int(item["id"]),
                str(item["name"]),
                str(item.get("brand") or _infer_brand(item["name"])),
                str(item.get("category", "General")),
                float(item["price"]),
                str(item.get("description", "")),
                str(item.get("image", "")),
                float(item.get("rating", 4.5)),
                int(item.get("reviews", 0)),
                1 if item.get("inStock", True) else 0,
                int(item.get("stockCount", 25 if item.get("inStock", True) else 0)),
                str(item.get("badge", "")),
                json.dumps(item.get("features", [])),
                json.dumps(item.get("specifications", {})),
                1 if item.get("isCustom", False) else 0,
            ),
        )
        inserted += 1
    logger.info("Seeded %d products into SQLite database.", inserted)
    return inserted


def get_all_products(
    db_path: str = DB_PATH,
    category: Optional[str] = None,
    search: Optional[str] = None,
    max_price: Optional[float] = None,
    in_stock_only: bool = False,
) -> List[Dict[str, Any]]:
    query = "SELECT * FROM products WHERE 1=1"
    params: List[Any] = []

    if category and category.lower() != "all":
        query += " AND LOWER(category) = LOWER(?)"
        params.append(category)
    if max_price is not None:
        query += " AND price <= ?"
        params.append(float(max_price))
    if in_stock_only:
        query += " AND in_stock = 1"
    if search:
        like = f"%{search.strip().lower()}%"
        query += (
            " AND (LOWER(name) LIKE ? OR LOWER(brand) LIKE ?"
            " OR LOWER(category) LIKE ? OR LOWER(description) LIKE ?"
            " OR LOWER(features_json) LIKE ?)"
        )
        params.extend([like, like, like, like, like])

    query += " ORDER BY is_custom DESC, id ASC"

    with get_connection(db_path) as conn:
        rows = conn.execute(query, params).fetchall()
    return [_row_to_product(r) for r in rows]


def get_product_by_id(product_id: int, db_path: str = DB_PATH) -> Optional[Dict[str, Any]]:
    with get_connection(db_path) as conn:
        row = conn.execute("SELECT * FROM products WHERE id = ?", (product_id,)).fetchone()
    return _row_to_product(row) if row else None


def create_product(data: Dict[str, Any], db_path: str = DB_PATH) -> Dict[str, Any]:
    with get_connection(db_path) as conn:
        max_id = conn.execute("SELECT COALESCE(MAX(id), 0) FROM products").fetchone()[0]
        next_id = int(max_id) + 1
        in_stock = bool(data.get("inStock", True))
        stock_count = int(data.get("stockCount", 25 if in_stock else 0))
        brand = data.get("brand") or _infer_brand(data["name"])

        conn.execute(
            """
            INSERT INTO products (
                id, name, brand, category, price, description, image,
                rating, reviews, in_stock, stock_count, badge,
                features_json, specifications_json, is_custom
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
            """,
            (
                next_id,
                data["name"].strip(),
                brand.strip(),
                data["category"].strip(),
                float(data["price"]),
                data["description"].strip(),
                data.get("image", "").strip(),
                float(data.get("rating", 4.8)),
                int(data.get("reviews", 1)),
                1 if in_stock else 0,
                stock_count,
                str(data.get("badge", "New Arrival")),
                json.dumps(data.get("features", [])),
                json.dumps(data.get("specifications", {})),
            ),
        )
        row = conn.execute("SELECT * FROM products WHERE id = ?", (next_id,)).fetchone()
    return _row_to_product(row)


def update_product(
    product_id: int, updates: Dict[str, Any], db_path: str = DB_PATH
) -> Optional[Dict[str, Any]]:
    existing = get_product_by_id(product_id, db_path)
    if not existing:
        return None

    merged = {**existing, **{k: v for k, v in updates.items() if v is not None}}
    with get_connection(db_path) as conn:
        conn.execute(
            """
            UPDATE products SET
                name = ?,
                brand = ?,
                category = ?,
                price = ?,
                description = ?,
                image = ?,
                rating = ?,
                reviews = ?,
                in_stock = ?,
                stock_count = ?,
                badge = ?,
                features_json = ?,
                specifications_json = ?
            WHERE id = ?
            """,
            (
                str(merged["name"]).strip(),
                str(merged.get("brand") or _infer_brand(merged["name"])).strip(),
                str(merged["category"]).strip(),
                float(merged["price"]),
                str(merged["description"]).strip(),
                str(merged.get("image", "")).strip(),
                float(merged.get("rating", 4.5)),
                int(merged.get("reviews", 0)),
                1 if merged.get("inStock", True) else 0,
                int(merged.get("stockCount", 25 if merged.get("inStock", True) else 0)),
                str(merged.get("badge", "")),
                json.dumps(merged.get("features", [])),
                json.dumps(merged.get("specifications", {})),
                product_id,
            ),
        )
        row = conn.execute("SELECT * FROM products WHERE id = ?", (product_id,)).fetchone()
    return _row_to_product(row)


def delete_product(product_id: int, db_path: str = DB_PATH) -> bool:
    with get_connection(db_path) as conn:
        cur = conn.execute("DELETE FROM products WHERE id = ?", (product_id,))
        return cur.rowcount > 0
