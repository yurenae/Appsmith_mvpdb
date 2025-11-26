export default {
  async handleTransactionSubmission () {
    
    // ------ INPUTS ------
    const totalAmount = parseFloat(InputTrxAmount.text) || 0;
    const cashAmount = parseFloat(InputCashAmount.text) || 0;
    const bankAmount = parseFloat(InputBankAmount.text) || 0;
    
    const selectedMethods = CheckboxGroupTrxType.selectedValues || [];
    const isCashSelected = selectedMethods.includes("CASH");
    const isBankSelected = selectedMethods.includes("BANK");
    const isMixedPayment = selectedMethods.includes("MIXED_PAYMENT");

    const selectedCaisseId = Caisse_Select.selectedOptionValue;
    const selectedBankId = SelectBankAcctTrx.selectedOptionValue;

    const trxType = SelectTrxType.selectedOptionValue || "";
    const trxDate = DatePickerTrx.selectedDate || new Date().toISOString();

    // ------ VALIDATION ------
    if (!isCashSelected && !isBankSelected && !isMixedPayment) {
      return showAlert("Error: Please select a payment method (Cash / Bank / Mixed).", "error");
    }

    if (isCashSelected && (!selectedCaisseId || selectedCaisseId === "")) {
      return showAlert("Select a caisse account.", "error");
    }

    if (isBankSelected && (!selectedBankId || selectedBankId === "")) {
      return showAlert("Select a bank account.", "error");
    }

    if (isMixedPayment) {
      const totalPaid = cashAmount + bankAmount;
      if (totalPaid !== totalAmount) {
        return showAlert(
          `Error: Cash + Bank (${totalPaid}) must equal total (${totalAmount}).`,
          "error"
        );
      }
      if (selectedCaisseId === selectedBankId) {
        return showAlert("Error: Cash and Bank accounts must be different.", "error");
      }
    }

    // Determine debit/credit
    let trxDelta = 0;
    if (trxType === "SUPPLIER_PAYMENT" || trxType === "GENERAL_EXPENSE") {
      trxDelta = totalAmount * -1;
    } else if (trxType === "CUSTOMER_RECEIPT") {
      trxDelta = totalAmount;
    } else {
      return showAlert("Error: Select a valid transaction type.", "error");
    }

    try {

      // ------ MIXED PAYMENT ------
      if (isMixedPayment) {
        const cashSplit = trxType === "CUSTOMER_RECEIPT" ? cashAmount : cashAmount * -1;
        const bankSplit = trxType === "CUSTOMER_RECEIPT" ? bankAmount : bankAmount * -1;

        // Insert & Update Cash
        await insert_financial_transaction_q.run({
          account_id: selectedCaisseId,
          amount: cashSplit,
          trx_type: trxType
        });

        await update_bank_balance_q.run({
          account_id: selectedCaisseId,
          amount: cashSplit
        });

        // Insert & Update Bank
        await insert_financial_transaction_q.run({
          account_id: selectedBankId,
          amount: bankSplit,
          trx_type: trxType
        });

        await update_bank_balance_q.run({
          account_id: selectedBankId,
          amount: bankSplit
        });
      }

      // ------ PURE CASH ------
      else if (isCashSelected && !isBankSelected) {
        await insert_financial_transaction_q.run({
          account_id: selectedCaisseId,
          amount: trxDelta,
          trx_type: trxType
        });

        await update_bank_balance_q.run({
          account_id: selectedCaisseId,
          amount: trxDelta
        });
      }

      // ------ PURE BANK ------
      else if (isBankSelected && !isCashSelected) {
        await insert_financial_transaction_q.run({
          account_id: selectedBankId,
          amount: trxDelta,
          trx_type: trxType
        });

        await update_bank_balance_q.run({
          account_id: selectedBankId,
          amount: trxDelta
        });
      }

      // Refresh UI
      await total_cash_balance_q.run();
      await finance_history_q.run();
      await bank_accounts_list.run();
      await cash_history_q.run();

      showAlert("Transaction logged & balance updated ✅", "success");

      resetWidget("InputTrxAmount", true);
      resetWidget("InputCashAmount", true);
      resetWidget("InputBankAmount", true);
      resetWidget("SelectBankAcctTrx", true);
      resetWidget("Caisse_Select", true);
      closeModal(TransactionModal.name);

    } catch (err) {
      showAlert("Database error — check console ❌", "error");
      console.log(err);
    }
  }
}
