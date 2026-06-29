"use client";

import { FormEvent, useMemo, useState } from "react";
import { AppShell } from "./AppShell";
import {
  calculateShiftHours,
  calculateShiftWage,
  formatHours,
  formatMoney,
  getEmployeeTotals
} from "@/lib/calculations";
import { useStoreState } from "@/lib/storage";
import { Employee, EmploymentStatus, Shift } from "@/lib/types";

const emptyEmployee = {
  fullName: "",
  role: "Sandwich Artist",
  hourlyWage: 12.25,
  status: "Active" as EmploymentStatus,
  contact: ""
};

const emptyShift = {
  employeeId: "",
  date: "2026-06-29",
  startTime: "09:00",
  endTime: "17:00",
  breakMinutes: 30,
  location: "High Street",
  notes: ""
};

export function ManagerDashboard() {
  const store = useStoreState();
  const [employeeForm, setEmployeeForm] = useState<Omit<Employee, "id">>(emptyEmployee);
  const [editingEmployeeId, setEditingEmployeeId] = useState<string | null>(null);
  const [shiftForm, setShiftForm] = useState<Omit<Shift, "id">>(emptyShift);
  const [editingShiftId, setEditingShiftId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [storeFilter, setStoreFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [range, setRange] = useState<"all" | "week" | "month">("week");

  const employeesById = useMemo(
    () => new Map(store.employees.map((employee) => [employee.id, employee])),
    [store.employees]
  );

  const filteredShifts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return store.shifts.filter((shift) => {
      const employee = employeesById.get(shift.employeeId);
      const matchesQuery =
        !normalized ||
        employee?.fullName.toLowerCase().includes(normalized) ||
        employee?.role.toLowerCase().includes(normalized) ||
        shift.location.toLowerCase().includes(normalized);
      const matchesRole = roleFilter === "All" || employee?.role === roleFilter;
      const matchesStore = storeFilter === "All" || shift.location === storeFilter;
      const matchesDate = !dateFilter || shift.date === dateFilter;
      return matchesQuery && matchesRole && matchesStore && matchesDate;
    });
  }, [dateFilter, employeesById, query, roleFilter, store.shifts, storeFilter]);

  const totals = getEmployeeTotals(store.employees, store.shifts, range);
  const totalHours = totals.reduce((sum, item) => sum + item.hours, 0);
  const totalWages = totals.reduce((sum, item) => sum + item.wages, 0);
  const roles = ["All", ...Array.from(new Set(store.employees.map((employee) => employee.role)))];
  const stores = ["All", ...Array.from(new Set(store.shifts.map((shift) => shift.location)))];

  function saveEmployee(event: FormEvent) {
    event.preventDefault();
    if (!employeeForm.fullName.trim()) return;

    if (editingEmployeeId) {
      store.updateEmployee({ ...employeeForm, id: editingEmployeeId });
    } else {
      store.addEmployee(employeeForm);
    }

    setEmployeeForm(emptyEmployee);
    setEditingEmployeeId(null);
  }

  function editEmployee(employee: Employee) {
    setEmployeeForm({
      fullName: employee.fullName,
      role: employee.role,
      hourlyWage: employee.hourlyWage,
      status: employee.status,
      contact: employee.contact
    });
    setEditingEmployeeId(employee.id);
  }

  function saveShift(event: FormEvent) {
    event.preventDefault();
    const employeeId = shiftForm.employeeId || store.employees[0]?.id;
    if (!employeeId) return;

    const payload = { ...shiftForm, employeeId };
    if (editingShiftId) {
      store.updateShift({ ...payload, id: editingShiftId });
    } else {
      store.addShift(payload);
    }

    setShiftForm({ ...emptyShift, employeeId });
    setEditingShiftId(null);
  }

  function editShift(shift: Shift) {
    setShiftForm({
      employeeId: shift.employeeId,
      date: shift.date,
      startTime: shift.startTime,
      endTime: shift.endTime,
      breakMinutes: shift.breakMinutes,
      location: shift.location,
      notes: shift.notes
    });
    setEditingShiftId(shift.id);
  }

  return (
    <AppShell eyebrow="Manager Dashboard">
      <main>
        <section className="hero">
          <div>
            <p className="kicker">Franchise workforce control</p>
            <h1>Run shifts, wages, and store coverage from one calm place.</h1>
            <p>
              Add team members, assign shifts, edit pay rates, and review weekly or monthly labour cost
              without a heavy backend.
            </p>
          </div>
          <div className="hero-panel" aria-label="Current payroll snapshot">
            <span>Total store wage cost</span>
            <strong>{formatMoney(totalWages)}</strong>
            <small>{formatHours(totalHours)} scheduled in selected range</small>
          </div>
        </section>

        <section className="metric-grid" aria-label="Summary">
          <Metric label="Employees" value={store.employees.length.toString()} detail="Team records" />
          <Metric label="Active" value={store.employees.filter((item) => item.status === "Active").length.toString()} detail="Ready to schedule" />
          <Metric label="Shifts" value={store.shifts.length.toString()} detail="Saved assignments" />
          <Metric label="Average wage" value={formatMoney(average(store.employees.map((item) => item.hourlyWage)))} detail="Per hour" />
        </section>

        <section className="two-column">
          <form className="panel form-panel" onSubmit={saveEmployee}>
            <div className="section-title">
              <div>
                <p className="kicker">People</p>
                <h2>{editingEmployeeId ? "Edit employee" : "Add employee"}</h2>
              </div>
              {editingEmployeeId && (
                <button className="ghost" type="button" onClick={() => { setEditingEmployeeId(null); setEmployeeForm(emptyEmployee); }}>
                  Cancel
                </button>
              )}
            </div>
            <label>
              Full name
              <input required value={employeeForm.fullName} onChange={(event) => setEmployeeForm({ ...employeeForm, fullName: event.target.value })} />
            </label>
            <label>
              Role
              <input value={employeeForm.role} onChange={(event) => setEmployeeForm({ ...employeeForm, role: event.target.value })} />
            </label>
            <div className="form-row">
              <label>
                Hourly wage
                <input min="0" step="0.01" type="number" value={employeeForm.hourlyWage} onChange={(event) => setEmployeeForm({ ...employeeForm, hourlyWage: Number(event.target.value) })} />
              </label>
              <label>
                Status
                <select value={employeeForm.status} onChange={(event) => setEmployeeForm({ ...employeeForm, status: event.target.value as EmploymentStatus })}>
                  <option>Active</option>
                  <option>Inactive</option>
                  <option>On Leave</option>
                </select>
              </label>
            </div>
            <label>
              Contact details
              <input value={employeeForm.contact} onChange={(event) => setEmployeeForm({ ...employeeForm, contact: event.target.value })} />
            </label>
            <button className="primary" type="submit">{editingEmployeeId ? "Save employee" : "Add employee"}</button>
          </form>

          <form className="panel form-panel" onSubmit={saveShift}>
            <div className="section-title">
              <div>
                <p className="kicker">Schedule</p>
                <h2>{editingShiftId ? "Edit shift" : "Assign shift"}</h2>
              </div>
              {editingShiftId && (
                <button className="ghost" type="button" onClick={() => { setEditingShiftId(null); setShiftForm(emptyShift); }}>
                  Cancel
                </button>
              )}
            </div>
            <label>
              Employee
              <select value={shiftForm.employeeId || store.employees[0]?.id || ""} onChange={(event) => setShiftForm({ ...shiftForm, employeeId: event.target.value })}>
                {store.employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>{employee.fullName}</option>
                ))}
              </select>
            </label>
            <div className="form-row">
              <label>
                Date
                <input type="date" value={shiftForm.date} onChange={(event) => setShiftForm({ ...shiftForm, date: event.target.value })} />
              </label>
              <label>
                Store
                <input value={shiftForm.location} onChange={(event) => setShiftForm({ ...shiftForm, location: event.target.value })} />
              </label>
            </div>
            <div className="form-row three">
              <label>
                Start
                <input type="time" value={shiftForm.startTime} onChange={(event) => setShiftForm({ ...shiftForm, startTime: event.target.value })} />
              </label>
              <label>
                End
                <input type="time" value={shiftForm.endTime} onChange={(event) => setShiftForm({ ...shiftForm, endTime: event.target.value })} />
              </label>
              <label>
                Break
                <input min="0" type="number" value={shiftForm.breakMinutes} onChange={(event) => setShiftForm({ ...shiftForm, breakMinutes: Number(event.target.value) })} />
              </label>
            </div>
            <label>
              Notes
              <textarea value={shiftForm.notes} onChange={(event) => setShiftForm({ ...shiftForm, notes: event.target.value })} />
            </label>
            <p className="inline-total">
              Preview: {formatHours(calculateShiftHours(shiftForm))} · {formatMoney(calculateShiftHours(shiftForm) * (employeesById.get(shiftForm.employeeId || store.employees[0]?.id || "")?.hourlyWage ?? 0))}
            </p>
            <button className="primary" type="submit">{editingShiftId ? "Save shift" : "Assign shift"}</button>
          </form>
        </section>

        <section className="panel">
          <div className="section-title">
            <div>
              <p className="kicker">Control room</p>
              <h2>Employees</h2>
            </div>
            <button className="ghost" type="button" onClick={store.resetSampleData}>Reset sample data</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Wage</th>
                  <th>Status</th>
                  <th>Contact</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {store.employees.map((employee) => (
                  <tr key={employee.id}>
                    <td>{employee.fullName}</td>
                    <td>{employee.role}</td>
                    <td>{formatMoney(employee.hourlyWage)}</td>
                    <td><span className={`status ${employee.status.toLowerCase().replace(" ", "-")}`}>{employee.status}</span></td>
                    <td>{employee.contact}</td>
                    <td className="actions">
                      <button type="button" onClick={() => editEmployee(employee)}>Edit</button>
                      <button type="button" onClick={() => store.deactivateEmployee(employee.id)}>Deactivate</button>
                      <button type="button" onClick={() => store.deleteEmployee(employee.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel">
          <div className="section-title">
            <div>
              <p className="kicker">Labour totals</p>
              <h2>Weekly and monthly rollups</h2>
            </div>
            <div className="segmented" role="group" aria-label="Totals range">
              {(["week", "month", "all"] as const).map((item) => (
                <button key={item} className={range === item ? "active" : ""} type="button" onClick={() => setRange(item)}>
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div className="totals-list">
            {totals.map((item) => (
              <article key={item.employeeId} className="total-card">
                <span>{item.role}</span>
                <strong>{item.employeeName}</strong>
                <div>
                  <b>{formatHours(item.hours)}</b>
                  <b>{formatMoney(item.wages)}</b>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="section-title">
            <div>
              <p className="kicker">Shifts</p>
              <h2>Assignments and filters</h2>
            </div>
          </div>
          <div className="filters">
            <input aria-label="Search employees, roles, or stores" placeholder="Search employee, role, or store" value={query} onChange={(event) => setQuery(event.target.value)} />
            <select aria-label="Filter by role" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
              {roles.map((role) => <option key={role}>{role}</option>)}
            </select>
            <select aria-label="Filter by store" value={storeFilter} onChange={(event) => setStoreFilter(event.target.value)}>
              {stores.map((storeName) => <option key={storeName}>{storeName}</option>)}
            </select>
            <input aria-label="Filter by date" type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} />
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Break</th>
                  <th>Store</th>
                  <th>Hours</th>
                  <th>Wages</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredShifts.map((shift) => (
                  <tr key={shift.id}>
                    <td>{employeesById.get(shift.employeeId)?.fullName ?? "Unknown"}</td>
                    <td>{shift.date}</td>
                    <td>{shift.startTime} - {shift.endTime}</td>
                    <td>{shift.breakMinutes}m</td>
                    <td>{shift.location}</td>
                    <td>{formatHours(calculateShiftHours(shift))}</td>
                    <td>{formatMoney(calculateShiftWage(shift, store.employees))}</td>
                    <td className="actions">
                      <button type="button" onClick={() => editShift(shift)}>Edit</button>
                      <button type="button" onClick={() => store.deleteShift(shift.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </AppShell>
  );
}

function Metric({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <article className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

function average(values: number[]) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}
