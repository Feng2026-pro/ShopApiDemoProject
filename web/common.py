from flask import jsonify


def resp(code=200, msg="success", data=None):
    return jsonify({"code": code, "msg": msg, "data": data})


def to_response(result):
    code, msg, data, http_status = result
    return resp(code, msg, data), http_status
