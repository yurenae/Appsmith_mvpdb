export default {
  openCreateProject() {
    // Reset all widgets for a new project
    resetWidget("Input_Project_Code", true);
    resetWidget("Input_Project_Name", true);
    resetWidget("Input_Project_Client", true);
    resetWidget("Date_Project_Start", true);
    resetWidget("Date_Project_End", true);
    resetWidget("Select_Project_Status", true);
    resetWidget("Input_Project_Quoted", true);

    showModal(AddProject_Modal.name);
  },

  async saveProject() {
    const name = Input_Project_Name.text && Input_Project_Name.text.trim();
    if (!name) return showAlert("Project name is required", "error");

    const payload = {
      code: Input_Project_Code.text || null,
      name,
      client_name: Input_Project_Client.text || null,
      start_date: Date_Project_Start.selectedDate || null,
      end_date: Date_Project_End.selectedDate || null,
      status: Select_Project_Status.selectedOptionValue || "active",
      quoted_amount: Number(Input_Project_Quoted.text || 0)
    };

    try {
      await project_insert_q.run(payload);
      showAlert("Project created ✅", "success");
      await projects_list.run();
      closeModal(AddProject_Modal.name);

      // Reset widgets after saving
      resetWidget("Input_Project_Code", true);
      resetWidget("Input_Project_Name", true);
      resetWidget("Input_Project_Client", true);
      resetWidget("Date_Project_Start", true);
      resetWidget("Date_Project_End", true);
      resetWidget("Select_Project_Status", true);
      resetWidget("Input_Project_Quoted", true);

    } catch (err) {
      console.log(err);
      showAlert("Error saving project ❌", "error");
    }
  }
};
