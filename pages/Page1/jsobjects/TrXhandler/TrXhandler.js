export default {
  async handleAccountTransfer() {
    // 1️⃣ Get and validate inputs
    const senderId = parseInt(SelectSenderAcct.selectedOptionValue, 10);
    const receiverId = parseInt(SelectReceiverAcct.selectedOptionValue, 10);
    const amount = parseFloat(InputTransferAmount.text);

    if (!amount || amount <= 0) {
      return showAlert('❌ Transfer amount must be greater than zero.', 'error');
    }

    if (!senderId || !receiverId || senderId === receiverId) {
      return showAlert('❌ Please select two different accounts.', 'error');
    }

    const debitAmount = -amount;
    const creditAmount = amount;

    try {
      // 2️⃣ Update both account balances
      await update_bank_balance_q.run({ account_id: senderId, amount: debitAmount });
      await update_bank_balance_q.run({ account_id: receiverId, amount: creditAmount });

      // 3️⃣ Record the transfer in financial transactions
      await insert_account_transfer_q.run({
        bank_account_id: senderId,
        amount: debitAmount,
        transaction_type: 'ACCOUNT_TRANSFER',
        reference_doc_type: 'ACC_TRANSFER',
        reference_doc_id: 0, // placeholder
        note: `Transfer to account ID ${receiverId}`
      });

      await insert_account_transfer_q.run({
        bank_account_id: receiverId,
        amount: creditAmount,
        transaction_type: 'ACCOUNT_TRANSFER',
        reference_doc_type: 'ACC_TRANSFER',
        reference_doc_id: 0, // placeholder
        note: `Transfer from account ID ${senderId}`
      });

      // 4️⃣ Refresh all relevant queries in parallel
      await Promise.all([
        bank_accounts_list.run(),
        total_cash_balance_q.run(),
        finance_history_q.run(),
        cash_history_q.run()   // ← now automatically updates total cash balance
      ]);

      showAlert('✅ Transfer completed and recorded in Financial History.', 'success');

      // 5️⃣ Reset widgets
      resetWidget('SelectSenderAcct', true);
      resetWidget('SelectReceiverAcct', true);
      resetWidget('InputTransferAmount', true);

    } catch (error) {
      console.error('Transfer + record failed:', error);
      showAlert('⚠️ Transfer failed. Check console or DB.', 'error');
    }
  }
};
