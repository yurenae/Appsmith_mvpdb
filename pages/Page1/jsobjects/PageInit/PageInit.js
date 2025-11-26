export default {
  async initializePage() {
    // 1. Run the query and capture the result
    const result = await customers_list.run();

    // 2. Return the data property, which is what the table expects
    return result.data; 
  }
}