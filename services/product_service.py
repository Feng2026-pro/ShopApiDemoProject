import uuid

from db import get_session
from models import Inventory, Product

class ProductService:
    def __init__(self):
        pass

    def list_products(self):
        with get_session() as session:
            products = session.query(Product).all()
            items = [{"id": p.id, "name": p.name, "price": p.price, "status": p.status} for p in products]
            return 200, "success", {"list": items, "total": len(items)}, 200

    def create_product(self, body: dict):
        name = (body.get("name") or "").strip()
        price_raw = body.get("price")
        status = (body.get("status") or "ACTIVE").strip().upper()
        if not name or price_raw is None:
            return 400, "name 和 price 必填", None, 400
        try:
            price = float(price_raw)
        except (TypeError, ValueError):
            return 400, "price 必须是数字", None, 400
        if price < 0:
            return 400, "price 不能小于 0", None, 400
        if status not in {"ACTIVE", "INACTIVE"}:
            return 400, "status 仅支持 ACTIVE/INACTIVE", None, 400
        pid = str(uuid.uuid4())
        with get_session() as session:
            product = Product(id=pid, name=name, price=price, status=status)
            session.add(product)
            session.add(Inventory(product_id=pid, stock=0, reserved=0))
            return 200, "success", {"id": pid, "name": name, "price": price, "status": status}, 200

    def get_product(self, product_id: str):
        with get_session() as session:
            p = session.query(Product).filter(Product.id == product_id).first()
            if not p:
                return 404, "商品不存在", None, 404
            return 200, "success", {"id": p.id, "name": p.name, "price": p.price, "status": p.status}, 200

    def update_product(self, product_id: str, body: dict):
        with get_session() as session:
            p = session.query(Product).filter(Product.id == product_id).first()
            if not p:
                return 404, "商品不存在", None, 404
            if "name" in body:
                name = (body.get("name") or "").strip()
                if not name:
                    return 400, "name 不能为空", None, 400
                p.name = name
            if "price" in body:
                try:
                    price = float(body.get("price"))
                except (TypeError, ValueError):
                    return 400, "price 必须是数字", None, 400
                if price < 0:
                    return 400, "price 不能小于 0", None, 400
                p.price = price
            if "status" in body:
                status = (body.get("status") or "").strip().upper()
                if status not in {"ACTIVE", "INACTIVE"}:
                    return 400, "status 仅支持 ACTIVE/INACTIVE", None, 400
                p.status = status
            return 200, "success", {"id": p.id, "name": p.name, "price": p.price, "status": p.status}, 200

    def delete_product(self, product_id: str):
        with get_session() as session:
            p = session.query(Product).filter(Product.id == product_id).first()
            if not p:
                return 404, "商品不存在", None, 404
            inv = session.query(Inventory).filter(Inventory.product_id == product_id).first()
            stock = inv.stock if inv else 0
            reserved = inv.reserved if inv else 0
            if stock > 0 or reserved > 0:
                return 400, "存在库存，不能删除商品", None, 400
            session.delete(p)
            return 200, "success", None, 200

