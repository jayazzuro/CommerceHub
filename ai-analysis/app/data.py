from fastapi import FastAPI
import pandas as pd
import psycopg2
import os, joblib
from dotenv import load_dotenv
from prophet import Prophet
from sklearn.ensemble import RandomForestClassifier

app = FastAPI()
load_dotenv()

MODEL_PATH = "import_model.pkl"

# -------------------------------
# Hàm kết nối DB
# -------------------------------
def get_conn(db_type: str):
    if db_type == "sales":
        return psycopg2.connect(
            host=os.getenv("DB_HOST_SALE"),
            port=os.getenv("DB_PORT_SALE"),
            database=os.getenv("DB_NAME_SALE"),
            user=os.getenv("DB_USER_SALE"),
            password=os.getenv("DB_PASSWORD_SALE")
        )
    elif db_type == "inventory":
        return psycopg2.connect(
            host=os.getenv("DB_HOST_inventory"),
            port=os.getenv("DB_PORT_inventory"),
            database=os.getenv("DB_NAME_inventory"),
            user=os.getenv("DB_USER_inventory"),
            password=os.getenv("DB_PASSWORD_inventory")
        )

# -------------------------------
# 1. Dự báo doanh thu bằng Prophet
# -------------------------------
@app.get("/forecast/{store_id}")
def forecast_revenue(store_id: int):
    conn_sales = get_conn("sales")
    query = f"""
        SELECT o.created_at::date AS ds, SUM(oi.quantity * oi.sale_price) AS y
        FROM orders o
        JOIN order_items oi ON o.id_order = oi.order_id
        WHERE o.store_id = {store_id}
        GROUP BY ds
        ORDER BY ds;
    """
    df = pd.read_sql(query, conn_sales)
    conn_sales.close()

    if df.empty:
        return {"message": "Không có dữ liệu để dự báo"}

    model = Prophet()
    model.fit(df)

    future = model.make_future_dataframe(periods=30)  # dự báo 30 ngày tới
    forecast = model.predict(future)

    return {
        "store_id": store_id,
        "forecast": forecast[["ds","yhat","yhat_lower","yhat_upper"]].tail(30).to_dict(orient="records")
    }

# --------------------------------------
# 2. Train mô hình nhập hàng (RandomForest)
# --------------------------------------
@app.post("/train_import_model")
def train_import_model():
    conn_sales = get_conn("sales")
    query_sales = """
        SELECT o.store_id, oi.product_id, SUM(oi.quantity) AS total_sold,
               SUM(oi.quantity * oi.sale_price) AS revenue
        FROM orders o
        JOIN order_items oi ON o.id_order = oi.order_id
        GROUP BY o.store_id, oi.product_id;
    """
    sales_df = pd.read_sql(query_sales, conn_sales)
    conn_sales.close()

    conn_inv = get_conn("inventory")
    query_inv = """
        SELECT it.store_id, it.product_id, SUM(it.quantity) AS total_import,
               SUM(it.quantity * it.purchase_price) AS cost,
               p.name AS product_name
        FROM inventory_transactions it
        JOIN products p ON it.product_id = p.id_prod
        WHERE it.type = 'import'
        GROUP BY it.store_id, it.product_id, p.name;
    """
    inv_df = pd.read_sql(query_inv, conn_inv)
    conn_inv.close()

    df = pd.merge(sales_df, inv_df, on=["store_id","product_id"], how="left")
    df["profit"] = df["revenue"] - df["cost"]
    df["profit_margin"] = df["profit"] / df["revenue"]

    # Sinh nhãn demo (nếu chưa có dữ liệu thật)
    def auto_label(row):
        if row["profit"] > 0 and row["total_sold"] > 200:
            return "tăng nhập 20%"
        elif row["profit"] < 0 and row["total_sold"] < 100:
            return "giảm nhập 30%"
        else:
            return "giữ nguyên"

    df["label"] = df.apply(auto_label, axis=1)

    X = df[["total_sold","profit","profit_margin"]]
    y = df["label"]

    model = RandomForestClassifier(random_state=42)
    model.fit(X, y)
    joblib.dump(model, MODEL_PATH)

    return {"message": "Model nhập hàng đã train và lưu"}

# --------------------------------------
# 3. Dự đoán gợi ý nhập hàng
# --------------------------------------
@app.get("/import_suggest/{store_id}")
def import_suggest(store_id: int):
    conn_sales = get_conn("sales")
    query_sales = f"""
        SELECT o.store_id, oi.product_id, SUM(oi.quantity) AS total_sold,
               SUM(oi.quantity * oi.sale_price) AS revenue
        FROM orders o
        JOIN order_items oi ON o.id_order = oi.order_id
        WHERE o.store_id = {store_id}
        GROUP BY o.store_id, oi.product_id;
    """
    sales_df = pd.read_sql(query_sales, conn_sales)
    conn_sales.close()

    conn_inv = get_conn("inventory")
    query_inv = f"""
        SELECT it.store_id, it.product_id, SUM(it.quantity) AS total_import,
               SUM(it.quantity * it.purchase_price) AS cost,
               p.name AS product_name
        FROM inventory_transactions it
        JOIN products p ON it.product_id = p.id_prod
        WHERE it.store_id = {store_id} AND it.type = 'import'
        GROUP BY it.store_id, it.product_id, p.name;
    """
    inv_df = pd.read_sql(query_inv, conn_inv)
    conn_inv.close()

    df = pd.merge(sales_df, inv_df, on=["store_id","product_id"], how="left")
    df["profit"] = df["revenue"] - df["cost"]
    df["profit_margin"] = df["profit"] / df["revenue"]

    if not os.path.exists(MODEL_PATH):
        return {"message": "Chưa có model, hãy gọi /train_import_model trước"}

    model = joblib.load(MODEL_PATH)
    df["ai_suggestion"] = model.predict(df[["total_sold","profit","profit_margin"]])

    # Tính số lượng nhập mới dựa trên gợi ý
    def calc_new_import(row):
        if row["ai_suggestion"] == "tăng nhập 20%":
            return int(row["total_import"] * 1.2)
        elif row["ai_suggestion"] == "giảm nhập 30%":
            return int(row["total_import"] * 0.7)
        else:
            return int(row["total_import"])

    df["new_import_plan"] = df.apply(calc_new_import, axis=1)

    return {
        "store_id": store_id,
        "suggestions": df[["product_name","total_sold","profit","ai_suggestion","total_import","new_import_plan"]].to_dict(orient="records")
    }
