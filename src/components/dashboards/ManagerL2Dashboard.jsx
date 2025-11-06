import React, { useState, useMemo } from 'react';
import { useAppState } from '../../contexts/AppStateContext';
import { useLocation } from 'react-router-dom';
import Header from '../shared/Header';
import Sidebar from '../shared/Sidebar';
import TicketTable from '../shared/TicketTable';
import EnhancedTicketModal from '../shared/EnhancedTicketModal';
import { Users, Clock, CheckCircle, AlertTriangle, BarChart3, User } from 'lucide-react';

const ManagerL2Dashboard = () => {
  const { state, actions } = useAppState();
  const { currentUser: user, tickets, filters, users } = state;
  const location = useLocation();
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);

  // Determine current view based on route
  const currentView = location.pathname.split('/').pop();

  // Filter tickets created by employees (not just assigned ones)
  const employeeCreatedTickets = useMemo(() => {
    const employeeEmails = users
      .filter(u => u.role === 'employee')
      .map(u => u.email);
    
    return tickets.filter(ticket => 
      employeeEmails.includes(ticket.createdByEmail)
    );
  }, [tickets, users]);

  // Apply filters
  const filteredTickets = useMemo(() => {
    return employeeCreatedTickets.filter(ticket => {
      const departmentMatch = !filters.department || 
        ticket.department.toLowerCase().includes(filters.department.toLowerCase());
      
      const statusMatch = !filters.status || 
        ticket.status.toLowerCase().includes(filters.status.toLowerCase());
      
      const dateMatch = !filters.date || 
        new Date(ticket.dateCreated).toLocaleDateString().includes(filters.date);
      
      return departmentMatch && statusMatch && dateMatch;
    });
  }, [employeeCreatedTickets, filters]);

  // Calculate KPIs
  const kpis = useMemo(() => {
    const totalTickets = employeeCreatedTickets.length;
    const openTickets = employeeCreatedTickets.filter(t => t.status === 'open' || t.status === 'assigned').length;
    const pendingTickets = employeeCreatedTickets.filter(t => t.status === 'pending' || t.status === 'in_progress').length;
    const closedTickets = employeeCreatedTickets.filter(t => t.status === 'closed' || t.status === 'resolved').length;
    const unassignedTickets = employeeCreatedTickets.filter(t => !t.assignedTo && (t.status === 'open' || t.status === 'assigned')).length;
    const avgClosureTime = "2.1 days"; // This would be calculated from actual data

    return [
      {
        title: 'Total Tickets',
        value: totalTickets,
        icon: Users,
        trend: 'up',
        trendValue: 'All employee tickets'
      },
      {
        title: 'Open Tickets',
        value: openTickets,
        icon: Clock,
        trend: openTickets > 3 ? 'up' : 'down',
        trendValue: openTickets > 3 ? 'High workload' : 'Manageable'
      },
      {
        title: 'Pending Tickets',
        value: pendingTickets,
        icon: AlertTriangle,
        trend: 'neutral',
        trendValue: 'In progress'
      },
      {
        title: 'Unassigned',
        value: unassignedTickets,
        icon: CheckCircle,
        trend: 'up',
        trendValue: 'Need assignment'
      }
    ];
  }, [employeeCreatedTickets]);

  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'title', label: 'Title', sortable: true },
    { key: 'createdBy', label: 'Employee', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'subcategory', label: 'Issue Type', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'priority', label: 'Priority', sortable: true },
    { key: 'assignedTo', label: 'Assigned To', sortable: true }
  ];

  const handleFilterChange = (key, value) => {
    actions.updateFilters({ [key]: value });
  };

  const handleSort = (field, direction) => {
    console.log('Sort by:', field, direction);
  };

  const handleViewDetails = (ticket) => {
    setSelectedTicket(ticket);
    setShowTicketModal(true);
  };

  const handleApprove = (ticket) => {
    setSelectedTicket(ticket);
    setShowTicketModal(true);
  };

  const handleReject = (ticket) => {
    setSelectedTicket(ticket);
    setShowTicketModal(true);
  };


  // Render different views based on route
  const renderDashboard = () => (
    <>
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {kpis.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.title} className="card p-6 hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">{kpi.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{kpi.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{kpi.trendValue}</p>
                </div>
                <div className="p-3 rounded-full bg-manager-primary bg-opacity-10 hover:bg-opacity-20 transition-all duration-300">
                  <Icon className="h-6 w-6 text-manager-primary" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Tickets Preview */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Employee Tickets</h3>
        </div>
        <div className="p-6">
          <TicketTable
            tickets={filteredTickets.slice(0, 10)}
            columns={columns}
            filters={filters}
            onFilterChange={handleFilterChange}
            onSort={handleSort}
            onViewDetails={handleViewDetails}
            onApprove={handleApprove}
            onReject={handleReject}
            showActions={true}
          />
        </div>
      </div>
    </>
  );

  const renderTickets = () => (
    <>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">All Employee Tickets</h2>
        <p className="text-gray-600 mt-1">Manage and assign tickets created by employees</p>
      </div>
      <TicketTable
        tickets={filteredTickets}
        columns={columns}
        filters={filters}
        onFilterChange={handleFilterChange}
        onSort={handleSort}
        onViewDetails={handleViewDetails}
        onApprove={handleApprove}
        onReject={handleReject}
        showActions={true}
      />
    </>
  );

  const renderApprovals = () => (
    <>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Approvals</h2>
        <p className="text-gray-600 mt-1">Review and approve tickets</p>
      </div>
      <TicketTable
        tickets={filteredTickets.filter(t => t.status === 'open' || t.status === 'pending')}
        columns={columns}
        filters={filters}
        onFilterChange={handleFilterChange}
        onSort={handleSort}
        onViewDetails={handleViewDetails}
        onApprove={handleApprove}
        onReject={handleReject}
        showActions={true}
      />
    </>
  );

  const renderReports = () => (
    <>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Reports</h2>
        <p className="text-gray-600 mt-1">Ticket analytics and metrics</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Ticket Statistics</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Total Tickets</span>
              <span className="font-semibold">{employeeCreatedTickets.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Open Tickets</span>
              <span className="font-semibold">{employeeCreatedTickets.filter(t => t.status === 'open' || t.status === 'assigned').length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Resolved Tickets</span>
              <span className="font-semibold">{employeeCreatedTickets.filter(t => t.status === 'resolved' || t.status === 'closed').length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Unassigned Tickets</span>
              <span className="font-semibold">{employeeCreatedTickets.filter(t => !t.assignedTo).length}</span>
            </div>
          </div>
        </div>
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Priority Distribution</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">High Priority</span>
              <span className="font-semibold">{employeeCreatedTickets.filter(t => t.priority === 'high').length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Medium Priority</span>
              <span className="font-semibold">{employeeCreatedTickets.filter(t => t.priority === 'medium').length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Low Priority</span>
              <span className="font-semibold">{employeeCreatedTickets.filter(t => t.priority === 'low').length}</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  const renderProfile = () => (
    <>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Profile</h2>
      </div>
      <div className="card p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
            <input
              type="text"
              value={user.name}
              disabled
              className="input-field bg-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              value={user.email}
              disabled
              className="input-field bg-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
            <input
              type="text"
              value="Manager L2"
              disabled
              className="input-field bg-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
            <input
              type="text"
              value={user.department || 'Management'}
              disabled
              className="input-field bg-gray-100"
            />
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div className="ml-64">
        <Header title={`Welcome, ${user.name}`} />
        
        <main className="p-6">
          {currentView === 'dashboard' && renderDashboard()}
          {currentView === 'tickets' && renderTickets()}
          {currentView === 'approvals' && renderApprovals()}
          {currentView === 'reports' && renderReports()}
          {currentView === 'profile' && renderProfile()}
        </main>
      </div>

      {/* Ticket Modal */}
      <EnhancedTicketModal
        ticket={selectedTicket}
        isOpen={showTicketModal}
        onClose={() => setShowTicketModal(false)}
      />
    </div>
  );
};

export default ManagerL2Dashboard;

