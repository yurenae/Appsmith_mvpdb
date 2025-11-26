export default {
  editProjectData: {},

  openEditProject(row) {
    if (!row || !row.id) {
      showAlert("No project selected", "error");
      return;
    }

    // Store the selected row in a reactive variable
    this.editProjectData = { ...row };

    storeValue("PROJECT_EDITING_ID", row.id);

    showModal(Edit_PorjectModal.name);
  },

  async saveProject() {
    const editingId = appsmith.store.PROJECT_EDITING_ID;
    if (!editingId) return showAlert("No project selected to edit", "error");

    const payload = {
      code: Input_Project_CodeCopy.text || null,
      name: Input_Project_NameCopy.text && Input_Project_NameCopy.text.trim(),
      client_name: Input_Project_ClientCopy.text || null,
      start_date: Date_Project_StartCopy.selectedDate || null,
      end_date: Date_Project_EndCopy.selectedDate || null,
      status: Select_Project_StatusCopy.selectedOptionValue || "active",
      quoted_amount: Number(Input_Project_QuotedCopy.text || 0),
      project_id: editingId
    };

    if (!payload.name) return showAlert("Project name is required", "error");

    try {
      await project_update_q.run(payload);
      showAlert("Project updated ✅", "success");
      await projects_list.run();
      closeModal(Edit_PorjectModal.name);

      // Reset reactive variable
      this.editProjectData = {};
      storeValue("PROJECT_EDITING_ID", null);

      // Reset widgets after save
      resetWidget("Input_Project_CodeCopy", true);
      resetWidget("Input_Project_NameCopy", true);
      resetWidget("Input_Project_ClientCopy", true);
      resetWidget("Date_Project_StartCopy", true);
      resetWidget("Date_Project_EndCopy", true);
      resetWidget("Select_Project_StatusCopy", true);
      resetWidget("Input_Project_QuotedCopy", true);

    } catch (err) {
      console.log(err);
      showAlert("Error updating project ❌", "error");
    }
  }
};
