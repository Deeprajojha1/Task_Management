export const FETCH_CONSTRAINTS = [
  { id: "pending", text: "Pending" },
  { id: "initial", text: "Initial" },
  { id: "failure", text: "Failure" },
  { id: "success", text: "Success" },
];

export const FETCH_STATUS = FETCH_CONSTRAINTS.reduce((statusMap, constraint) => {
  statusMap[constraint.id.toUpperCase()] = constraint.id;
  return statusMap;
}, {});
