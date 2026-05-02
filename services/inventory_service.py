from db import get_session
from models import Inventory, Product


class InventoryService:
    def __init__(self):
        pass

    def get_inventory(self, product_id: str):
        with get_session() as session:
            product = session.query(Product).filter(Product.id == product_id).first()
            if not product:
                return 404, "商品不存在", None, 404
            inv = session.query(Inventory).filter(Inventory.product_id == product_id).first()
            if not inv:
                return 200, "success", {"productId": product_id, "stock": 0, "reserved": 0}, 200
            return 200, "success", {"productId": product_id, "stock": inv.stock, "reserved": inv.reserved}, 200

    def inbound(self, body: dict):
        product_id = (body.get("productId") or "").strip()
        qty_raw = body.get("quantity")
        if not product_id or qty_raw is None:
            return 400, "productId 和 quantity 必填", None, 400
        try:
            qty = int(qty_raw)
        except (TypeError, ValueError):
            return 400, "quantity 必须是整数", None, 400
        if qty <= 0:
            return 400, "quantity 必须大于 0", None, 400
        with get_session() as session:
            product = session.query(Product).filter(Product.id == product_id).first()
            if not product:
                return 404, "商品不存在", None, 404
            inv = session.query(Inventory).filter(Inventory.product_id == product_id).first()
            if not inv:
                inv = Inventory(product_id=product_id, stock=0, reserved=0)
                session.add(inv)
                session.flush()
            inv.stock += qty
            return 200, "success", {"productId": product_id, "stock": inv.stock, "reserved": inv.reserved}, 200

    def adjust(self, body: dict):
        product_id = (body.get("productId") or "").strip()
        delta_raw = body.get("delta")
        if not product_id or delta_raw is None:
            return 400, "productId 和 delta 必填", None, 400
        try:
            delta = int(delta_raw)
        except (TypeError, ValueError):
            return 400, "delta 必须是整数", None, 400
        if delta == 0:
            return 400, "delta 不能为 0", None, 400
        with get_session() as session:
            product = session.query(Product).filter(Product.id == product_id).first()
            if not product:
                return 404, "商品不存在", None, 404
            inv = session.query(Inventory).filter(Inventory.product_id == product_id).first()
            if not inv:
                inv = Inventory(product_id=product_id, stock=0, reserved=0)
                session.add(inv)
                session.flush()
            if inv.stock + delta < 0:
                return 400, "库存不足，无法扣减", None, 400
            inv.stock += delta
            return 200, "success", {"productId": product_id, "stock": inv.stock, "reserved": inv.reserved}, 200

