# MedCare Pharmacy Management System

React + Vite frontend, Express API, and Oracle Database backend.

## Included modules

- Dashboard: live counts, revenue, recent sales, and stock/expiry alerts from Oracle.
- Medicines / Inventory: list, search, filter, add, edit, delete, supplier selection, stock and expiry status.
- Suppliers: add, edit, list, and delete supplier records.
- Customers: add, edit, list, and delete customer records.
- Sales: record invoices with multiple medicine lines; stock is deducted in the same Oracle transaction.
- Purchases: record supplier purchases with multiple medicine lines; stock is increased in the same Oracle transaction.
- Reports: stock value, low-stock count, category summary, and monthly sales revenue.

## 1. Install dependencies

Open a terminal in the project root (`PMSFE`) and run:

```bash
npm install
```

## 2. Configure Oracle

1. Connect to Oracle as the `PHARMACY` schema user in SQL Developer.
2. Open and run `server/schema_setup.sql` once. It creates the `PMS_*_SEQ` sequences for ID columns that are not identity columns. It does not insert demo data or delete existing data.
3. The project ZIP already includes `server/.env` configured with the connection details supplied for this project. If you change credentials or Oracle networking later, edit that file. The frontend `.env` is also preconfigured to use the local API.

Example:

```env
DB_USER=PHARMACY
DB_PASSWORD=your_database_password
DB_CONNECT_STRING=localhost:1539/ORCLPDB
PORT=3000
CLIENT_ORIGIN=http://localhost:5173
```

`localhost:1539/ORCLPDB` is the configured address. Since Oracle runs in a VM, this works from Windows only if the VM forwards host port 1539 to the Oracle listener. If the backend reports ECONNREFUSED, check that the VM is running and that port forwarding/listener/firewall settings allow the connection.

## 3. Start the backend

In a terminal at the project root:

```bash
npm run server
```

The API runs at `http://localhost:3000`.

Useful checks:

- `http://localhost:3000/` — API status
- `http://localhost:3000/api/health` — API health
- `http://localhost:3000/api/db-health` — Oracle connection check

## 4. Start the frontend

Open a second terminal in the project root:

```bash
npm run dev
```

Open the Vite URL shown in the terminal, usually `http://localhost:5173`.

## 5. Database tables expected

The backend expects these existing tables and columns:

- `SUPPLIERS(SUPPLIER_ID, SUPPLIER_NAME, ADDRESS, EMAIL)`
- `MEDICINES(MEDICINE_ID, SUPPLIER_ID, MEDICINE_NAME, CATEGORY, UNIT_PRICE, STOCK_QTY, REORDER_LEVEL, EXPIRY_DATE)`
- `CUSTOMERS(CUSTOMER_ID, CUSTOMER_NAME, PHONE)`
- `SALES(SALE_ID, CUSTOMER_ID, SALE_DATE, TOTAL_AMOUNT)`
- `SALE_ITEMS(SALE_ITEM_ID, SALE_ID, MEDICINE_ID, QUANTITY, UNIT_PRICE)`
- `PURCHASES(PURCHASE_ID, SUPPLIER_ID, PURCHASE_DATE, TOTAL_AMOUNT)`
- `PURCHASE_ITEMS(PURCHASE_ITEM_ID, PURCHASE_ID, MEDICINE_ID, QUANTITY, UNIT_COST)`

The backend uses bind variables for values, validates requests, closes database connections, and rolls back failed sales/purchases. Existing foreign keys may prevent deleting suppliers, customers, or medicines that are referenced by transaction records; this is intentional to preserve transaction history.

## Important notes

- The tables can start empty. Add suppliers and customers before recording medicines or transactions.
- The project does not seed fake medicine, supplier, customer, sales, or purchase records.
- If the database connection fails, check the VM network mode, IP address, port forwarding, Oracle listener, service name, and firewall.
- Do not commit `server/.env` to GitHub. Keep credentials private and use `.env.example` as a template.
- This project has not been tested against your live Oracle instance in this environment. Verify the schema and constraints in your own Oracle database before using it for real records.
