import { Employee, EmployeeTotals, Shift } from "./types";

export function calculateShiftHours(shift: Pick<Shift, "date" | "startTime" | "endTime" | "breakMinutes">) {
  const start = new Date(`${shift.date}T${shift.startTime}:00`);
  let end = new Date(`${shift.date}T${shift.endTime}:00`);

  if (end <= start) {
    end = new Date(end.getTime() + 24 * 60 * 60 * 1000);
  }

  const minutes = Math.max(0, (end.getTime() - start.getTime()) / 60000 - Number(shift.breakMinutes || 0));
  return roundToTwo(minutes / 60);
}

export function calculateShiftWage(shift: Shift, employees: Employee[]) {
  const employee = employees.find((item) => item.id === shift.employeeId);
  return roundToTwo(calculateShiftHours(shift) * (employee?.hourlyWage ?? 0));
}

export function formatMoney(value: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 2
  }).format(value);
}

export function formatHours(value: number) {
  return `${roundToTwo(value).toFixed(value % 1 === 0 ? 0 : 2)}h`;
}

export function getEmployeeTotals(employees: Employee[], shifts: Shift[], range: "all" | "week" | "month") {
  const filtered = filterByRange(shifts, range);

  return employees.map<EmployeeTotals>((employee) => {
    const employeeShifts = filtered.filter((shift) => shift.employeeId === employee.id);
    const hours = roundToTwo(employeeShifts.reduce((total, shift) => total + calculateShiftHours(shift), 0));
    return {
      employeeId: employee.id,
      employeeName: employee.fullName,
      role: employee.role,
      hours,
      wages: roundToTwo(hours * employee.hourlyWage)
    };
  });
}

export function filterByRange(shifts: Shift[], range: "all" | "week" | "month") {
  if (range === "all") return shifts;

  const today = new Date();
  const start = new Date(today);
  start.setHours(0, 0, 0, 0);

  if (range === "week") {
    const day = start.getDay() || 7;
    start.setDate(start.getDate() - day + 1);
  } else {
    start.setDate(1);
  }

  const end = new Date(start);
  if (range === "week") {
    end.setDate(start.getDate() + 7);
  } else {
    end.setMonth(start.getMonth() + 1);
  }

  return shifts.filter((shift) => {
    const date = new Date(`${shift.date}T00:00:00`);
    return date >= start && date < end;
  });
}

export function isUpcoming(shift: Shift) {
  return new Date(`${shift.date}T${shift.endTime}:00`) >= new Date();
}

export function roundToTwo(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
