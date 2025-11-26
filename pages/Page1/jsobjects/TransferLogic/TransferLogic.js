export default {
    handleTransfer: async () => {
        // --- Input Validation (Recommended) ---
        if (!SelectSkuTRF.selectedOptionValue || !SelectWhFromTRF.selectedOptionValue || !SelectWhToTRF.selectedOptionValue || Number(NumQtyTRF.text) <= 0) {
            return showAlert('Please fill all required fields for the transfer.', 'warning');
        }
        if (SelectWhFromTRF.selectedOptionValue === SelectWhToTRF.selectedOptionValue) {
            return showAlert('Source and Destination Warehouses must be different.', 'warning');
        }
        
        try {
            // 1. Get the original supplier ID
            await get_supplier_id_for_sku_trf.run();

            // 2. Perform the atomic transfer
            await inv_trf_insert.run();

            // 3. Refresh the view and show success
            await current_stock_q.run();
            showAlert('Stock transfer completed successfully! View updated.', 'success');

        } catch (error) {
            console.error("Transfer Failed:", error);
            const dbErrorMessage = error.message || 'Unknown database error occurred. Check the console.';
            showAlert(`Transfer FAILED. Error: ${dbErrorMessage}`, 'error');
        }
    }
}