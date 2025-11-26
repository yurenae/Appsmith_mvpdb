export default {
  async saveDirectExpense() {
    try {
      // --- INPUTS ---
      const projectId = Number(ddl_project.selectedOptionValue) || null;
      const paymentMethod = (ddl_payment_methods.selectedOptionValue || "").toLowerCase();
      const accountId = Number(ddl_account.selectedOptionValue) || null;

      const qty = Number(inp_quantity.text || 0);
      const unitPrice = Number(inp_unit_price.text || 0);
      const total = qty * unitPrice;

      const payee = (input_payee.text || "").trim();
      const expenseName = inp_expenses_name.text || "(Unnamed Expense)";

      // --- VALIDATION ---
      if (!projectId) return showAlert("Please select a project", "error");
      if (!paymentMethod) return showAlert("Please choose a payment method", "error");
      if (!accountId) return showAlert("Please select an account", "error");
      if (!total || total <= 0) return showAlert("Please enter a valid amount", "error");
      if (!payee) return showAlert("Please enter a payee", "error");

      // --- 1️⃣ INSERT DIRECT EXPENSE (must RETURN id in DB query) ---
      const insertResult = await insert_direct_expense.run();
      console.log("insert_direct_expense raw result:", insertResult);

      // Robust ID extraction
      const expenseId =
        (insertResult && insertResult[0] && insertResult[0].id) ||
        (insertResult && insertResult.data && insertResult.data[0] && insertResult.data[0].id) ||
        (insertResult && insertResult.id) ||
        null;

      if (!expenseId) {
        console.error("Could not extract expenseId from insert_direct_expense result:", insertResult);
        showAlert("Error: Could not retrieve new direct expense ID. Check server logs.", "error");
        return;
      }

      // --- 2️⃣ UPDATE BANK BALANCE ---
      const trx_delta = -Math.abs(total);

      await update_bank_balance_E.run({
        account_id: accountId,
        amount_delta: trx_delta
      });

      // 🔥 NEW: UPDATE CASH TOTAL
      if (typeof cash_history_q !== "undefined") {
        await cash_history_q.run();
      }

      // --- 3️⃣ INSERT INTO FINANCIAL TRANSACTIONS ---
      await insert_direct_expense_to_FT.run({
        amount: trx_delta,
        reference_doc_id: expenseId,
        reference_doc_type: "DIRECT_EXPENSE",
        bank_account_id: accountId,
        payee: payee,
        note: `Direct Expense (${expenseName}) — Payee: ${payee}`
      });

      // --- 4️⃣ REFRESH UI ---
      await get_D_expenses.run();
      await bank_accounts_list.run();

      if (typeof total_cash_balance_q !== "undefined") await total_cash_balance_q.run();
      if (typeof finance_history_q !== "undefined") await finance_history_q.run();

      // --- 5️⃣ RESET WIDGETS ---
      const widgetsToReset = [
        "ddl_project",
        "ddl_expense_category",
        "inp_expenses_name",
        "inp_description",
        "inp_quantity",
        "ddl_uom",
        "inp_unit_price",
        "input_payee",
        "ddl_payment_methods",
        "ddl_account",
        "dp_expenses_dates",
        "inp_notes_e"
      ];
      widgetsToReset.forEach(w => resetWidget(w, true));

      closeModal("mdl_direct_expense");
      showAlert("✅ Direct expense added, recorded, and balances updated.", "success");

    } catch (err) {
      console.error("Error saving direct expense:", err);
      showAlert("❌ Error while saving direct expense — check console for details.", "error");
    }
  }
};
