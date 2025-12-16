import React, { useState } from 'react';
import { Employee } from '../types';

interface EmployeeManagerProps {
  employees: Employee[];
  onAddEmployee: (emp: Employee) => void;
  onRemoveEmployee: (id: string) => void;
}

export const EmployeeManager: React.FC<EmployeeManagerProps> = ({ employees, onAddEmployee, onRemoveEmployee }) => {
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newDept, setNewDept] = useState('');
  const [defaultLoc, setDefaultLoc] = useState('');
  const [salary, setSalary] = useState('');
  const [isProprietor, setIsProprietor] = useState(false);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newRole) return;

    const newEmployee: Employee = {
      id: crypto.randomUUID(),
      name: newName,
      role: newRole,
      department: newDept || 'General',
      defaultLocation: defaultLoc || '',
      isProprietor: isProprietor,
      salary: salary ? parseFloat(salary) : 0
    };

    onAddEmployee(newEmployee);
    
    // Reset form
    setNewName('');
    setNewRole('');
    setNewDept('');
    setDefaultLoc('');
    setSalary('');
    setIsProprietor(false);
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm border border-white/60 ring-1 ring-gray-100 overflow-hidden">
      <div className="p-6 border-b border-indigo-50 bg-gradient-to-r from-indigo-50/40 via-purple-50/20 to-white">
        <h2 className="text-lg font-semibold text-gray-800">Team Management</h2>
        <p className="text-sm text-gray-500">Add or remove team members and configure their defaults.</p>
      </div>

      <div className="p-6">
        <form onSubmit={handleAdd} className="mb-10 bg-gray-50/50 p-4 rounded-xl border border-gray-100">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. John Doe"
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-400 outline-none transition bg-white"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Role</label>
              <input
                type="text"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                placeholder="e.g. Developer"
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-400 outline-none transition bg-white"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Department</label>
              <input
                type="text"
                value={newDept}
                onChange={(e) => setNewDept(e.target.value)}
                placeholder="e.g. Engineering"
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-400 outline-none transition bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Default Location</label>
              <input
                type="text"
                value={defaultLoc}
                onChange={(e) => setDefaultLoc(e.target.value)}
                placeholder="e.g. Head Office"
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-400 outline-none transition bg-white"
              />
            </div>
             <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Monthly Salary</label>
              <input
                type="number"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                placeholder="e.g. 50000"
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-400 outline-none transition bg-white"
              />
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center">
                <input
                    id="proprietor-checkbox"
                    type="checkbox"
                    checked={isProprietor}
                    onChange={(e) => setIsProprietor(e.target.checked)}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="proprietor-checkbox" className="ml-2 block text-sm text-gray-700 font-medium">
                    Mark as Proprietor (Owner)
                </label>
            </div>
            <button
                type="submit"
                className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition shadow-lg shadow-indigo-200"
            >
                Add Member
            </button>
          </div>
        </form>

        <div className="overflow-x-auto border border-gray-100 rounded-lg shadow-sm bg-white">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50/80 text-gray-700 font-semibold uppercase text-xs">
              <tr>
                <th className="px-4 py-3 border-b border-gray-100">Name</th>
                <th className="px-4 py-3 border-b border-gray-100">Role</th>
                <th className="px-4 py-3 border-b border-gray-100">Department</th>
                <th className="px-4 py-3 border-b border-gray-100">Salary</th>
                <th className="px-4 py-3 border-b border-gray-100">Default Location</th>
                <th className="px-4 py-3 border-b border-gray-100 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {employees.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                    No team members added yet.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id} className={`hover:bg-gray-50 transition ${emp.isProprietor ? 'bg-amber-50/40' : ''}`}>
                    <td className="px-4 py-3 font-medium text-gray-900 flex items-center gap-2">
                        {emp.name}
                        {emp.isProprietor && (
                            <span className="inline-flex items-center rounded-md bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-800 border border-amber-200">
                                OWNER
                            </span>
                        )}
                    </td>
                    <td className="px-4 py-3">{emp.role}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                        {emp.department}
                      </span>
                    </td>
                     <td className="px-4 py-3 text-gray-600 font-mono text-xs">
                        {emp.salary ? emp.salary.toLocaleString() : '-'}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                        {emp.defaultLocation || <span className="text-gray-300 italic">None</span>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => onRemoveEmployee(emp.id)}
                        className="text-rose-500 hover:text-rose-700 font-medium text-xs hover:bg-rose-50 px-2 py-1 rounded transition"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};