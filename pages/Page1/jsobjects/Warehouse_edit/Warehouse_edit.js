export default {
  async updateWarehouse() {
    try {
      // Run the update query (call .run() directly on the query object)
      await wh_update0.run();

      // Close the modal
      closeModal('ModalEditWh');

      // Refresh the list
      await wh_list.run();

      // Show success alert
      showAlert('Warehouse updated successfully!', 'success');
    } catch (error) {
      showAlert('Error: ' + error.message, 'error');
      console.error('Update error:', error);
    }
  }
}
