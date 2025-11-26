export default {
  async saveExpense() {
    try {
      const isImputation = chk_is_imputation.isChecked;

      // Common fields
      const category = ddl_category.selectedOptionValue;
      const expense_name = inp_name.text;
      const expense_reason = inp_reason.text;
      const bank_account_id = Number(ddl_bank.selectedOptionValue);
      const payee = inp_payee.text;
      const payee_type = ddl_payee_type.selectedOptionValue;
      const expense_date = dp_date.selectedDate;
      const payment_method = ddl_bank.selectedOptionLabel;
      const total_amount = Number(inp_amount.text);

      // Validation
      if (!expense_name) return showAlert("Expense name is required", "error");
      if (!bank_account_id) return showAlert("Select an account", "error");
      if (total_amount <= 0) return showAlert("Enter a valid amount", "error");

      // =====================================================
      //  CASE 1 — NORMAL INDIRECT EXPENSE
      // =====================================================
      if (!isImputation) {
        await insert_expense.run({
          category,
          expense_name,
          expense_reason,
          amount: total_amount,
          total_amount,
          allocations: null,
          is_imputation: false,
          bank_account_id,
          payee,
          payee_type,
          expense_date,
          payment_method
        });

        // Deduct from bank
        await update_bank_balance.run({
          account_id: bank_account_id,
          trx_delta: -Math.abs(total_amount)
        });

        // Refresh totals
        await cash_history_q.run();
        await finance_history_q.run();

        // Refresh UI
        await get_expenses.run();
        await bank_accounts_list.run();

        // 🔥 RESET ALL WIDGETS
        this.resetWidgets();

        closeModal("ExpenseModal");
        showAlert("Expense Saved Successfully", "success");
        return;
      }

      // =====================================================
      //  CASE 2 — IMPUTATION EXPENSE
      // =====================================================

      const allocData = appsmith.store.ALLOC_DATA || [];

      if (allocData.length === 0)
        return showAlert("Add at least ONE allocation row", "error");

      if (allocData.some(a => !a.project_id))
        return showAlert("Each allocation must have a project", "error");

      const sumPct = allocData.reduce((s, r) => s + Number(r.percentage), 0);
      if (Math.abs(sumPct - 100) > 0.001)
        return showAlert(`Percentages must total 100% (Current: ${sumPct}%)`, "error");

      const allocations = allocData.map(a => ({
        project_id: Number(a.project_id),
        percentage: Number(a.percentage),
        amount: Number((total_amount * a.percentage / 100).toFixed(2))
      }));

      // 1️⃣ Insert expense
      const inserted = await insert_expense.run({
        category,
        expense_name,
        expense_reason,
        amount: total_amount,
        total_amount,
        allocations: JSON.stringify(allocations),
        is_imputation: true,
        bank_account_id,
        payee,
        payee_type,
        expense_date,
        payment_method
      });

      const expenseId = inserted?.[0]?.id;

      if (!expenseId) {
        showAlert("Could not retrieve expense ID", "error");
        return;
      }

      // 2️⃣ Insert allocation rows
      for (let a of allocations) {
        await insert_allocation_q.run({
          expense_id: expenseId,
          project_id: a.project_id,
          percentage: a.percentage,
          amount: a.amount
        });
      }

      // 3️⃣ Deduct full amount
      await update_bank_balance.run({
        account_id: bank_account_id,
        trx_delta: -Math.abs(total_amount)
      });

      // Refresh totals
      await cash_history_q.run();
      await finance_history_q.run();

      // Refresh UI
      await get_expenses.run();
      await bank_accounts_list.run();

      // 🔥 RESET EVERYTHING
      this.resetWidgets();
      storeValue("ALLOC_DATA", []);

      closeModal("ExpenseModal");
      showAlert("Imputation Saved Successfully", "success");

    } catch (err) {
      console.error("SAVE EXPENSE ERROR:", err);
      showAlert("Error saving expense — check console", "error");
    }
  },

  // -----------------------------------------------------------------------
  // ⭐ UNIVERSAL RESET FUNCTION FOR ALL WIDGETS
  // -----------------------------------------------------------------------
  resetWidgets() {
    const resetList = [
      "ddl_category",
      "inp_name",
      "inp_reason",
      "ddl_bank",
      "inp_payee",
      "ddl_payee_type",
      "dp_date",
      "inp_amount",
      "chk_is_imputation"
    ];

    resetList.forEach(w => {
      try { resetWidget(w, true); } catch(e) {}
    });

    // Reset allocation rows
    storeValue("ALLOC_DATA", []);
  }
};
