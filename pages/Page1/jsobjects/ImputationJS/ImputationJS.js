export default {

  // Initialize storage if empty
  init() {
    if (!appsmith.store.ALLOC_DATA) {
      storeValue("ALLOC_DATA", []);
    }
  },

  // Add new row
  addRow() {
    const arr = [...(appsmith.store.ALLOC_DATA || [])];

    arr.push({
      uid: Date.now(),      // unique row key
      project_id: "",
      percentage: 0
    });

    storeValue("ALLOC_DATA", arr);
  },

  // Update selected project
  updateProject(uid, projectId) {
    const arr = [...(appsmith.store.ALLOC_DATA || [])];
    const idx = arr.findIndex(r => r.uid === uid);

    if (idx !== -1) {
      arr[idx].project_id = projectId;
      storeValue("ALLOC_DATA", arr);
    }
  },

  // Update percentage value
  updatePercentage(uid, value) {
    const arr = [...(appsmith.store.ALLOC_DATA || [])];
    const idx = arr.findIndex(r => r.uid === uid);

    if (idx !== -1) {
      arr[idx].percentage = Number(value) || 0;
      storeValue("ALLOC_DATA", arr);
    }
  },

  // Delete allocation row
  removeRow(uid) {
    const arr = [...(appsmith.store.ALLOC_DATA || [])];
    const updated = arr.filter(r => r.uid !== uid);
    storeValue("ALLOC_DATA", updated);
  },

  // Validate before saving
  validate() {
    const arr = appsmith.store.ALLOC_DATA || [];

    if (arr.length === 0) return { ok: false, msg: "Add at least one allocation row" };
    if (arr.some(r => !r.project_id)) return { ok: false, msg: "Each row must have a project" };

    const sum = arr.reduce((s, r) => s + Number(r.percentage || 0), 0);
    if (Math.abs(sum - 100) > 0.001) return { ok: false, msg: `Percentages must total 100% (got ${sum})` };

    const projectIds = arr.map(r => r.project_id);
    if (new Set(projectIds).size !== projectIds.length)
      return { ok: false, msg: "Duplicate projects not allowed" };

    return { ok: true };
  },

  // Return final formatted allocation payload
  getFinal() {
    const arr = appsmith.store.ALLOC_DATA || [];
    return arr.map(r => ({
      project_id: Number(r.project_id),
      percentage: Number(r.percentage)
    }));
  }
};
