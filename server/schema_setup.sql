-- Run this script while connected as the PHARMACY schema user.
-- It creates ID sequences only for tables that do not already use identity columns.
-- Existing table data is preserved; each sequence starts above the current maximum ID.

DECLARE
  PROCEDURE ensure_sequence(p_table VARCHAR2, p_id_column VARCHAR2, p_sequence VARCHAR2) IS
    v_identity NUMBER;
    v_exists NUMBER;
    v_trigger NUMBER;
    v_next NUMBER;
  BEGIN
    SELECT COUNT(*) INTO v_identity
    FROM USER_TAB_IDENTITY_COLS
    WHERE TABLE_NAME = UPPER(p_table) AND COLUMN_NAME = UPPER(p_id_column);

    SELECT COUNT(*) INTO v_trigger
    FROM USER_TRIGGERS
    WHERE TABLE_NAME = UPPER(p_table)
      AND STATUS = 'ENABLED'
      AND TRIGGERING_EVENT LIKE '%INSERT%'
      AND TRIGGER_TYPE = 'BEFORE EACH ROW';

    IF v_identity = 0 AND v_trigger = 0 THEN
      SELECT COUNT(*) INTO v_exists FROM USER_SEQUENCES WHERE SEQUENCE_NAME = UPPER(p_sequence);
      IF v_exists = 0 THEN
        EXECUTE IMMEDIATE 'SELECT NVL(MAX(' || p_id_column || '), 0) + 1 FROM ' || p_table INTO v_next;
        EXECUTE IMMEDIATE 'CREATE SEQUENCE ' || p_sequence || ' START WITH ' || v_next || ' INCREMENT BY 1 NOCACHE';
      END IF;
    END IF;
  END;
BEGIN
  ensure_sequence('MEDICINES', 'MEDICINE_ID', 'PMS_MEDICINES_SEQ');
  ensure_sequence('SUPPLIERS', 'SUPPLIER_ID', 'PMS_SUPPLIERS_SEQ');
  ensure_sequence('CUSTOMERS', 'CUSTOMER_ID', 'PMS_CUSTOMERS_SEQ');
  ensure_sequence('SALES', 'SALE_ID', 'PMS_SALES_SEQ');
  ensure_sequence('SALE_ITEMS', 'SALE_ITEM_ID', 'PMS_SALE_ITEMS_SEQ');
  ensure_sequence('PURCHASES', 'PURCHASE_ID', 'PMS_PURCHASES_SEQ');
  ensure_sequence('PURCHASE_ITEMS', 'PURCHASE_ITEM_ID', 'PMS_PURCHASE_ITEMS_SEQ');
END;
/
