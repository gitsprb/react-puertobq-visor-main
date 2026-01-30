import rest from "./REST";

export const login = (email, password) =>
  rest.authenticate({ strategy: "local", email, password });

export const equipment = rest.service("equipment");
equipment.timeout = 80000;
export const equipmentTypes = rest.service("equipment-types");
export const maintenance = rest.service("visor-maintenance");
export const maintenance_issues = rest.service("maintenance_issues");
maintenance_issues.timeout = 80000;
export const maintenance2 = rest.service("visor-maintenance-2");
maintenance2.timeout = 80000;
