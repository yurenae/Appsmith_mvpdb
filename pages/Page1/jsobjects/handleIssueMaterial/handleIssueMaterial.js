export default {
    handleIssueMaterial: async () => {
        try {
            await get_supplier_id_for_sku_issue.run();

            // Perform the material issue
            await wo_issue_material.run(); 

            // Refresh stock and WO table
            await current_stock_q.run(); 
            await wo_list.run();    // <-- critical to show issued units

            showAlert("✅ Material issued successfully", "success");
        } catch (error) {
            console.error(error);
            showAlert("❌ Material issue failed", "error");
        }
    }
}
