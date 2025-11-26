export default {
  createAccount: async () => {
    // 1. DETERMINE TYPE AND WIDGET NAMES
    const accountType = rdo_account.selectedOptionValue;
    // IMPORTANT: Check your modal's name and replace 'AddAccountModal' if necessary
    const modalName = 'AddAccountModal'; 
    
    // --- 2. VALIDATION ---
    if (!accountType) {
        return showAlert("Please select Bank Account or Caisse.", "warning");
    }
    
    // Validate required fields based on selection
    if (accountType === 'caisse' && (!Caisse_Name.text || Caisse_Name.text.trim().length === 0)) {
        return showAlert("Please enter a Caisse name.", "warning");
    }
    if (accountType === 'bank' && (!InputAcctName.text || InputAcctName.text.trim().length === 0)) {
        return showAlert("Please enter a Bank Account name.", "warning");
    }
    if (!InputInitialBalance.text || isNaN(Number(InputInitialBalance.text))) {
        return showAlert("Please enter a valid numeric initial balance.", "warning");
        return;
    }

    // --- 3. RUN INSERT QUERY ---
    try {
        // Run your existing query (which handles both bank and caisse logic)
        await bank_accounts_insert.run(); 

        showAlert(`${accountType === 'bank' ? 'Bank Account' : 'Caisse'} created successfully ✅`, "success");

        // --- 4. CONDITIONAL & UNIVERSAL REFRESH ---
        // Short delay to ensure the database commit finishes before running refresh queries.
        setTimeout(() => {
            // Universal Refresh: Update the main table list of all accounts
            bank_accounts_list.run(); 
            
            // Refresh the Caisse Selection dropdown in the transactions modal
            Caisse_accounts_dropdown.run(); 

            // Conditional Refresh: ONLY update the Total Cash widget if a Caisse was created
            if (accountType === 'caisse') {
                cash_history_q.run(); 
            }
        }, 100);

        // --- 5. CLEANUP (Reset all related widgets and close modal) ---
        resetWidget('rdo_account', true);
        resetWidget('InputAcctName', true);
        resetWidget('InputAcctNum', true);
        resetWidget('SelectAcctCurrency', true);
        resetWidget('Caisse_Name', true);
        resetWidget('InputInitialBalance', true);
        
        closeModal(ModalAddBankAcct); 
        
    } catch (error) {
        showAlert(`Failed to create account. Check console for details. ❌`, "error");
        console.error("Account Creation Error:", error);
    }
  }
}