expect.addSnapshotSerializer({
  test(value) {
    return typeof value === "string";
  },
  print(value) {
    return JSON.stringify(value);
  },
});
