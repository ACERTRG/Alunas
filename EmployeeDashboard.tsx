"use client";

import { useMemo, useState } from "react";
import { AppShell } from "./AppShell";
import { calculateShiftHours, calculateShiftWage, formatHours, formatMoney, isUpcoming } from "@/lib/calculations";
import { useStoreState } from "@/lib/storage";

export function EmployeeDashboard() {
  const store = useStoreState();
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const activeEmployeeId = selectedEmployeeId || store.employees[0]?.id || "";
  const employee = store.employees.find((item) => item.id === activeEmployeeId);

  const employeeShifts = useMemo(
    () =>
      store.shifts
        .filter((shift) => shift.employeeId === activeEmployeeId)
        .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`)),
    [activeEmployeeId, store.shifts]
  );

  const upcoming = employeeShifts.filter(isUpcoming);
  const completed = employeeShifts.filter((shift) => !isUpcoming(shift));
  const hours = employeeShifts.reduce((sum, shift) => sum + calculateShiftHours(shift), 0);
  const wages = employeeShifts.reduce((sum, shift) => sum + calculateShiftWage(shift, store.employees), 0);

  return (
    <AppShell eyebrow="Employee Dashboard">
      <main>
        <section className="hero employee-hero">
          <div>
            <p className="kicker">My schedule</p>
            <h1>{employee ? `Hello, ${employee.fullName.split(" ")[0]}.` : "Your shifts, beautifully organized."}</h1>
            <p>Review upcoming work, completed shifts, total hours, breaks, and estimated pay from any device.</p>
          </div>
          <label className="employee-picker">
            Viewing as
            <select value={activeEmployeeId} onChange={(event) => setSelectedEmployeeId(event.target.value)}>
              {store.employees.map((item) => (
                <option key={item.id} value={item.id}>{item.fullName}</option>
              ))}
            </select>
          </label>
        </section>

        <section className="metric-grid" aria-label="Employee summary">
          <Metric label="Upcoming" value={upcoming.length.toString()} detail="Assigned shifts" />
          <Metric label="Completed" value={completed.length.toString()} detail="Finished shifts" />
          <Metric label="Total hours" value={formatHours(hours)} detail="All saved shifts" />
          <Metric label="Estimated pay" value={formatMoney(wages)} detail="Before adjustments" />
        </section>

        <section className="schedule-grid">
          <div className="panel">
            <div className="section-title">
              <div>
                <p className="kicker">Next up</p>
                <h2>Upcoming shifts</h2>
              </div>
            </div>
            <div className="shift-card-list">
              {upcoming.length ? upcoming.map((shift) => <ShiftCard key={shift.id} shift={shift} wage={calculateShiftWage(shift, store.employees)} />) : <EmptyState text="No upcoming shifts assigned." />}
            </div>
          </div>

          <div className="panel">
            <div className="section-title">
              <div>
                <p className="kicker">History</p>
                <h2>Completed shifts</h2>
              </div>
            </div>
            <div className="shift-card-list">
              {completed.length ? completed.map((shift) => <ShiftCard key={shift.id} shift={shift} wage={calculateShiftWage(shift, store.employees)} />) : <EmptyState text="Completed shifts will appear here." />}
            </div>
          </div>
        </section>
      </main>
    </AppShell>
  );
}

function ShiftCard({ shift, wage }: { shift: { date: string; startTime: string; endTime: string; breakMinutes: number; location: string; notes: string }; wage: number }) {
  return (
    <article className="shift-card">
      <div>
        <span>{shift.location}</span>
        <strong>{new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" }).format(new Date(`${shift.date}T00:00:00`))}</strong>
      </div>
      <dl>
        <div>
          <dt>Time</dt>
          <dd>{shift.startTime} - {shift.endTime}</dd>
        </div>
        <div>
          <dt>Break</dt>
          <dd>{shift.breakMinutes}m</dd>
        </div>
        <div>
          <dt>Hours</dt>
          <dd>{formatHours(calculateShiftHours(shift))}</dd>
        </div>
        <div>
          <dt>Pay</dt>
          <dd>{formatMoney(wage)}</dd>
        </div>
      </dl>
      {shift.notes && <p>{shift.notes}</p>}
    </article>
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

function EmptyState({ text }: { text: string }) {
  return <p className="empty-state">{text}</p>;
}
