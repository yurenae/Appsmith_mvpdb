export default {

    /**
     * Soft-deletes a Product (sets is_active=FALSE) and refreshes ALL views.
     * This uses soft_delete_product_q (or similar, like update_product_is_active_q).
     */
    softDeleteProductAndRefresh: async (productSku) => {
        try {
            // 1. EXECUTE THE SOFT DELETE (MUST use await)
            // Assuming your query takes the SKU to set is_active = FALSE
            await prod_delete.run({
                variables: {
                    productSku: productSku 
                }
            });

            // 2. REFRESH THE UI VIEWS (MUST use await)
            await current_stock_q.run(); // *** REFRESH THE MAIN TABLE HERE ***
            await total_stock_value_q.run();
            await total_stock.run();
            await total_products.run(); // <--- CRITICAL: Product count changes
            await total_warehouses.run();
            
            showAlert('Product successfully archived and views updated!', 'success');

        } catch (error) {
            console.error("Product Deletion Failed:", error);
            showAlert('Deletion FAILED. Check console for error details.', 'error');
        }
    },

    /**
     * Archives a Warehouse (sets archived_at) and refreshes ALL views.
     * This uses archive_warehouse_q (or similar).
     */
    archiveWarehouseAndRefresh: async (warehouseId) => {
        try {
            // 1. EXECUTE THE WAREHOUSE ARCHIVE
            // Assuming your query takes the ID to set archived_at = NOW()
            await wh_archive.run({
                variables: {
                    warehouseId: warehouseId
                }
            });

            // 2. REFRESH THE UI VIEWS (MUST use await)
            await current_stock_q.run(); // *** REFRESH THE MAIN TABLE HERE ***
            await total_stock_value_q.run();
            await total_stock.run();
            await total_products.run();
            await total_warehouses.run(); // <--- CRITICAL: Warehouse count changes
            
            showAlert('Warehouse successfully archived and views updated!', 'success');

        } catch (error) {
            console.error("Warehouse Archive Failed:", error);
            showAlert('Archive FAILED. Check console for error details.', 'error');
        }
    }
}