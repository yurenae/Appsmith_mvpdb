export default {
    handleAdjustment: async () => {
        // Simple Input Validation
        if (!SelectSkuAdj.selectedOptionValue || !SelectWhAdj.selectedOptionValue || !NumQtyAdj.text) {
            return showAlert('Please select SKU, Warehouse, and enter Quantity for adjustment.', 'warning');
        }
        
        try {
            // 1. Get the latest ledger entry details (Supplier ID)
            await get_latest_ledger_details_adj.run();
            
            // Check if we found a supplier ID to use (prevents null insertion)
            if (!get_latest_ledger_details_adj.data || get_latest_ledger_details_adj.data.length === 0) {
                 showAlert('Adjustment FAILED: No previous stock record found for this SKU in this Warehouse to adjust.', 'error');
                 return;
            }

            // 2. Perform the Adjustment (INSERT the new corrected ledger entry)
            await inv_adj_insert.run();

            // 3. Refresh the views
            await current_stock_q.run();
            await total_stock_value_q.run();
            
            showAlert('Stock Adjustment successfully logged and views updated!', 'success');

        } catch (error) {
            console.error("Adjustment Failed:", error);
            const dbErrorMessage = error.message || 'Unknown database error occurred. Check the console.';
            showAlert(`Adjustment FAILED. Error: ${dbErrorMessage}`, 'error');
        }
    }
}