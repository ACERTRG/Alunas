export type EmploymentStatus = "Active" | "Inactive" | "On Leave";

export type Employee = {
  id: string;
  fullName: string;
  role: string;
  hourlyWage: number;
  status: EmploymentStatus;
  contact: string;
};

export type Shift = {
  id: string;
  employeeId: string;
  date: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
  location: string;
  notes: string;
};

export type StoreState = {
  employees: Employee[];
  shifts: Shift[];
};

export type EmployeeTotals = {
  employeeId: string;
  employeeName: string;
  role: string;
  hours: number;
  wages: number;
};
