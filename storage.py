"""Demo seed data helpers."""

from db import get_session
from models import Inventory, Product, User

TOKENS: dict[str, str] = {}


def init_demo_users():
    with get_session() as session:
        if session.query(User.id).count() > 0:
            return
        for uid, u in [
            ("1", {"username": "admin", "password": "admin123", "email": "admin@demo.com"}),
            ("2", {"username": "test", "password": "test123", "email": "test@demo.com"}),
        ]:
            session.add(User(id=uid, username=u["username"], password=u["password"], email=u["email"]))


def init_demo_catalog():
    with get_session() as session:
        if session.query(Product.id).count() > 0:
            return
        seed_products = [
            ("p1001", {"name": "机械键盘", "price": 399.0, "status": "ACTIVE"}),
            ("p1002", {"name": "无线鼠标", "price": 129.0, "status": "ACTIVE"}),
        ]
        for pid, p in seed_products:
            session.add(Product(id=pid, name=p["name"], price=float(p["price"]), status=p["status"]))
            session.add(Inventory(product_id=pid, stock=10, reserved=0))
