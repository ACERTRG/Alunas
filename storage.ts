"use client";

import { useEffect, useMemo, useState } from "react";
import { sampleState } from "./sample-data";
import { Employee, Shift, StoreState } from "./types";

const STORAGE_KEY = "alunas-store-v1";

export function useStoreState() {
  const [state, setState] = useState<StoreState>(sampleState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setState(JSON.parse(saved) as StoreState);
      } catch {
        setState(sampleState);
      }
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }, [ready, state]);

  return useMemo(
    () => ({
      ready,
      employees: state.employees,
      shifts: state.shifts,
      addEmployee: (employee: Omit<Employee, "id">) =>
        setState((current) => ({
          ...current,
          employees: [{ ...employee, id: createId("emp") }, ...current.employees]
        })),
      updateEmployee: (employee: Employee) =>
        setState((current) => ({
          ...current,
          employees: current.employees.map((item) => (item.id === employee.id ? employee : item))
        })),
      deleteEmployee: (employeeId: string) =>
        setState((current) => ({
          employees: current.employees.filter((employee) => employee.id !== employeeId),
          shifts: current.shifts.filter((shift) => shift.employeeId !== employeeId)
        })),
      deactivateEmployee: (employeeId: string) =>
        setState((current) => ({
          ...current,
          employees: current.employees.map((employee) =>
            employee.id === employeeId ? { ...employee, status: "Inactive" } : employee
          )
        })),
      addShift: (shift: Omit<Shift, "id">) =>
        setState((current) => ({
          ...current,
          shifts: [{ ...shift, id: createId("shift") }, ...current.shifts]
        })),
      updateShift: (shift: Shift) =>
        setState((current) => ({
          ...current,
          shifts: current.shifts.map((item) => (item.id === shift.id ? shift : item))
        })),
      deleteShift: (shiftId: string) =>
        setState((current) => ({
          ...current,
          shifts: current.shifts.filter((shift) => shift.id !== shiftId)
        })),
      resetSampleData: () => setState(sampleState)
    }),
    [ready, state]
  );
}

function createId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}
