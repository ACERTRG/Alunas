import { StoreState } from "./types";

export const sampleState: StoreState = {
  employees: [
    {
      id: "emp-1",
      fullName: "Maya Patel",
      role: "Shift Leader",
      hourlyWage: 15.75,
      status: "Active",
      contact: "maya.patel@example.com"
    },
    {
      id: "emp-2",
      fullName: "Noah Brooks",
      role: "Sandwich Artist",
      hourlyWage: 12.6,
      status: "Active",
      contact: "noah.brooks@example.com"
    },
    {
      id: "emp-3",
      fullName: "Aisha Khan",
      role: "Area Manager",
      hourlyWage: 22,
      status: "Active",
      contact: "aisha.khan@example.com"
    },
    {
      id: "emp-4",
      fullName: "Leo Morgan",
      role: "Sandwich Artist",
      hourlyWage: 12.25,
      status: "On Leave",
      contact: "leo.morgan@example.com"
    }
  ],
  shifts: [
    {
      id: "shift-1",
      employeeId: "emp-1",
      date: "2026-06-29",
      startTime: "07:00",
      endTime: "15:00",
      breakMinutes: 30,
      location: "High Street",
      notes: "Open, prep, and lunch rush lead."
    },
    {
      id: "shift-2",
      employeeId: "emp-2",
      date: "2026-06-30",
      startTime: "11:00",
      endTime: "19:00",
      breakMinutes: 30,
      location: "High Street",
      notes: "Counter service and closing stock count."
    },
    {
      id: "shift-3",
      employeeId: "emp-3",
      date: "2026-07-01",
      startTime: "09:00",
      endTime: "17:30",
      breakMinutes: 45,
      location: "Station Mall",
      notes: "Store visit and training checks."
    },
    {
      id: "shift-4",
      employeeId: "emp-1",
      date: "2026-07-03",
      startTime: "14:00",
      endTime: "22:00",
      breakMinutes: 30,
      location: "Station Mall",
      notes: "Evening close."
    },
    {
      id: "shift-5",
      employeeId: "emp-2",
      date: "2026-06-24",
      startTime: "10:00",
      endTime: "16:00",
      breakMinutes: 20,
      location: "High Street",
      notes: "Completed lunch service."
    }
  ]
};
