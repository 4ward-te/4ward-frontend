import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config';

export default function Dashboard({ user, token }) {
  const [members, setMembers] = useState([]);
  const [teamActivities, setTeamActivities] = useState([]);
  const [teamPoints, setTeamPoints] = useState({ points: 0, logs: [] });
  
  // State for points updating
  const [pointChange, setPointChange] = useState(1);
  const [pointReason, setPointReason] = useState('');
  const [pointsSubmitting, setPointsSubmitting] = useState(false);
  
  // State for adding new activities
  const [newTaskTitles, setNewTaskTitles] = useState({}); // { memberId: 'title' }
  const [newTeamTaskTitle, setNewTeamTaskTitle] = useState('');
  const [bulkTaskTitle, setBulkTaskTitle] = useState('');

  // State for inline editing
  const [editingId, setEditingId] = useState(null); // id of activity (individual or team)
  const [editingText, setEditingText] = useState('');
  
  // General feedback states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch Members and Individual Activities
      const membersRes = await fetch(`${API_BASE_URL}/api/members`);
      if (!membersRes.ok) throw new Error('Failed to load team members');
      const membersData = await membersRes.json();

      // Fetch Team Activities
      const teamActRes = await fetch(`${API_BASE_URL}/api/team-activities`);
      if (!teamActRes.ok) throw new Error('Failed to load team activities');
      const teamActData = await teamActRes.json();

      // Fetch Points and Logs
      const pointsRes = await fetch(`${API_BASE_URL}/api/points`);
      if (!pointsRes.ok) throw new Error('Failed to load team points');
      const pointsData = await pointsRes.json();

      setMembers(membersData);
      setTeamActivities(teamActData);
      setTeamPoints(pointsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // ==========================================
  // INDIVIDUAL MEMBER ACTIVITIES HANDLERS
  // ==========================================

  // Toggle Complete / Incomplete
  const toggleMemberActivity = async (activityId, currentStatus) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/activities/${activityId}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ completed: !currentStatus })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update activity');
      }

      setMembers(prevMembers => 
        prevMembers.map(member => ({
          ...member,
          activities: member.activities.map(act => 
            act.id === activityId ? { ...act, completed: !currentStatus, completedAt: !currentStatus ? new Date() : null } : act
          )
        }))
      );
      
      showSuccess(`Activity marked as ${!currentStatus ? 'completed' : 'incomplete'}`);
    } catch (err) {
      setError(err.message);
    }
  };

  // Add a new activity to a specific member
  const handleAddMemberActivity = async (memberId) => {
    const title = newTaskTitles[memberId]?.trim();
    if (!title) {
      setError('Please enter a task title');
      return;
    }

    try {
      setError('');
      const response = await fetch(`${API_BASE_URL}/api/activities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, assignedMember: memberId })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to add activity');

      // Update state locally
      setMembers(prevMembers =>
        prevMembers.map(member => {
          if (member.id === memberId) {
            return {
              ...member,
              activities: [...member.activities, {
                id: data.activity._id || data.activity.id,
                title: data.activity.title,
                completed: data.activity.completed,
                completedAt: data.activity.completedAt
              }]
            };
          }
          return member;
        })
      );

      setNewTaskTitles(prev => ({ ...prev, [memberId]: '' }));
      showSuccess('Activity added successfully!');
    } catch (err) {
      setError(err.message);
    }
  };

  // Bulk assign activity to all members
  const handleBulkAssignActivity = async () => {
    const title = bulkTaskTitle.trim();
    if (!title) {
      setError('Please enter a task title for bulk assignment');
      return;
    }

    try {
      setError('');
      const response = await fetch(`${API_BASE_URL}/api/activities/bulk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to assign task to all members');

      // Refresh dashboard data to show the bulk assigned activities on all members
      await fetchDashboardData();

      setBulkTaskTitle('');
      showSuccess('Successfully assigned task to all team members!');
    } catch (err) {
      setError(err.message);
    }
  };

  // Save edited activity title
  const handleSaveMemberActivityEdit = async (activityId) => {
    if (!editingText.trim()) {
      setError('Task title cannot be empty');
      return;
    }

    try {
      setError('');
      const response = await fetch(`${API_BASE_URL}/api/activities/${activityId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title: editingText.trim() })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to update activity');

      setMembers(prevMembers =>
        prevMembers.map(member => ({
          ...member,
          activities: member.activities.map(act =>
            act.id === activityId ? { ...act, title: editingText.trim() } : act
          )
        }))
      );

      setEditingId(null);
      showSuccess('Activity updated successfully!');
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete activity
  const handleDeleteMemberActivity = async (activityId) => {
    if (!window.confirm('Are you sure you want to delete this activity?')) return;

    try {
      setError('');
      const response = await fetch(`${API_BASE_URL}/api/activities/${activityId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to delete activity');

      setMembers(prevMembers =>
        prevMembers.map(member => ({
          ...member,
          activities: member.activities.filter(act => act.id !== activityId)
        }))
      );

      showSuccess('Activity deleted successfully');
    } catch (err) {
      setError(err.message);
    }
  };

  // ==========================================
  // TEAM ACTIVITIES HANDLERS
  // ==========================================

  // Toggle Complete / Incomplete
  const toggleTeamActivity = async (activityId, currentStatus) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/team-activities/${activityId}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ completed: !currentStatus })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update team activity');
      }

      setTeamActivities(prev => 
        prev.map(act => 
          act.id === activityId ? { 
            ...act, 
            completed: data.activity.completed, 
            completedBy: data.activity.completedBy, 
            completedAt: data.activity.completedAt 
          } : act
        )
      );

      showSuccess(`Team activity marked as ${!currentStatus ? 'completed' : 'incomplete'}`);
    } catch (err) {
      setError(err.message);
    }
  };

  // Add a new Team Activity
  const handleAddTeamActivity = async () => {
    const title = newTeamTaskTitle.trim();
    if (!title) {
      setError('Please enter a team task title');
      return;
    }

    try {
      setError('');
      const response = await fetch(`${API_BASE_URL}/api/team-activities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to add team activity');

      setTeamActivities(prev => [...prev, {
        id: data.activity._id || data.activity.id,
        title: data.activity.title,
        completed: data.activity.completed,
        completedBy: null,
        completedAt: null
      }]);

      setNewTeamTaskTitle('');
      showSuccess('Team activity added successfully!');
    } catch (err) {
      setError(err.message);
    }
  };

  // Save edited team activity title
  const handleSaveTeamActivityEdit = async (activityId) => {
    if (!editingText.trim()) {
      setError('Team activity title cannot be empty');
      return;
    }

    try {
      setError('');
      const response = await fetch(`${API_BASE_URL}/api/team-activities/${activityId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title: editingText.trim() })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to update team activity');

      setTeamActivities(prev =>
        prev.map(act =>
          act.id === activityId ? { ...act, title: editingText.trim() } : act
        )
      );

      setEditingId(null);
      showSuccess('Team activity updated successfully!');
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete team activity
  const handleDeleteTeamActivity = async (activityId) => {
    if (!window.confirm('Are you sure you want to delete this team activity?')) return;

    try {
      setError('');
      const response = await fetch(`${API_BASE_URL}/api/team-activities/${activityId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to delete team activity');

      setTeamActivities(prev => prev.filter(act => act.id !== activityId));
      showSuccess('Team activity deleted successfully');
    } catch (err) {
      setError(err.message);
    }
  };

  // ==========================================
  // POINTS HANDLERS
  // ==========================================

  const handlePointsUpdate = async (changeType) => {
    if (!pointReason.trim()) {
      setError('Please provide a reason for the points update');
      return;
    }
    
    const changeVal = changeType === 'add' ? Math.abs(pointChange) : -Math.abs(pointChange);
    
    setPointsSubmitting(true);
    setError('');
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/points`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          change: changeVal,
          reason: pointReason
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update points');
      }

      setTeamPoints({
        points: data.points,
        logs: data.logs
      });

      setPointReason('');
      showSuccess(`Points updated: ${changeVal > 0 ? '+' : ''}${changeVal} pts!`);
    } catch (err) {
      setError(err.message);
    } finally {
      setPointsSubmitting(false);
    }
  };

  // Start inline editing mode
  const startEditing = (id, currentText) => {
    setEditingId(id);
    setEditingText(currentText);
  };

  if (loading) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center bg-surface">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <span className="text-body-md text-primary font-medium">Fetching dashboard statistics...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-12 min-h-screen bg-surface-container-low">
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-6">
        
        {/* Alerts */}
        {error && (
          <div className="mb-6 p-4 bg-error-container text-on-error-container border border-error/20 rounded-md flex items-center justify-between z-50">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-error">error</span>
              <span className="font-semibold">{error}</span>
            </div>
            <button onClick={() => setError('')} className="text-on-error-container/60 hover:text-on-error-container">
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>
        )}

        {successMsg && (
          <div className="mb-6 p-4 bg-secondary-container text-on-secondary-container border border-secondary/20 rounded-md flex items-center gap-2 animate-bounce z-50">
            <span className="material-symbols-outlined text-secondary">check_circle</span>
            <span className="font-semibold">{successMsg}</span>
          </div>
        )}

        {/* Dashboard Header */}
        <div className="bg-primary text-white p-8 rounded-xl mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-md">
          <div>
            <h1 className="text-headline-lg font-headline-lg font-bold">Team Operations Command</h1>
            <p className="text-on-primary-container text-sm opacity-90 mt-1">
              Active Member Profile: <strong className="text-white">{user.name}</strong> ({user.role})
            </p>
          </div>
          <div className="flex items-center gap-4 bg-white/10 p-3 rounded-lg border border-white/10">
            <img src={`/${user.image}`} alt={user.name} className="w-10 h-10 rounded-full object-cover border border-white/20" />
            <div>
              <div className="text-xs text-white/70 uppercase font-semibold">Active Session</div>
              <div className="text-sm font-bold">{user.name}</div>
            </div>
          </div>
        </div>

        {/* Grid System */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Column 1 & 2: Members Activities Roster */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
              <h2 className="text-headline-md font-bold text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">groups</span>
                Member Checklists
              </h2>
              <span className="self-start sm:self-auto px-3 py-1 bg-surface-container-highest border border-outline-variant text-primary font-bold text-xs rounded-full">
                8 Members
              </span>
            </div>

            {/* Bulk Assign Panel */}
            <div className="bg-white border border-outline-variant rounded-xl p-4 shadow-sm flex flex-col sm:flex-row items-center gap-3 justify-between">
              <div className="flex items-center gap-2 text-primary font-bold text-xs sm:text-sm flex-shrink-0">
                <span className="material-symbols-outlined text-secondary">assignment_turned_in</span>
                <span>Assign Task to ALL 8 Members</span>
              </div>
              <div className="flex gap-2 w-full sm:w-auto flex-grow max-w-md">
                <input
                  type="text"
                  placeholder="Enter task details for all members..."
                  value={bulkTaskTitle}
                  onChange={(e) => setBulkTaskTitle(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleBulkAssignActivity()}
                  className="flex-grow px-3 py-2 bg-surface border border-outline rounded-md text-xs focus:outline-none focus:border-secondary"
                />
                <button
                  onClick={handleBulkAssignActivity}
                  className="px-4 py-2 bg-secondary hover:bg-secondary/90 text-white font-bold rounded-md transition-all text-xs flex items-center gap-1 cursor-pointer flex-shrink-0"
                >
                  <span className="material-symbols-outlined text-xs">group_add</span>
                  Assign to All
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {members.map((member) => {
                const isCurrentUser = member.name === user.name;
                const incompleteTasks = member.activities.filter(a => !a.completed);
                const completedTasks = member.activities.filter(a => a.completed);

                return (
                  <div 
                    key={member.id} 
                    className={`bg-white border rounded-xl shadow-sm overflow-hidden flex flex-col justify-between transition-all ${
                      isCurrentUser ? 'border-secondary ring-2 ring-secondary/20' : 'border-outline-variant'
                    }`}
                  >
                    <div>
                      {/* Member Info Card Header */}
                      <div className={`p-4 flex items-center gap-4 ${isCurrentUser ? 'bg-secondary/5' : 'bg-surface-container-low'}`}>
                        <img 
                          src={`/${member.image}`} 
                          alt={member.name} 
                          className="w-12 h-12 rounded-full object-cover border border-outline-variant"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80';
                          }}
                        />
                        <div>
                          <h3 className="font-bold text-primary text-md flex items-center gap-1.5">
                            {member.name}
                            {isCurrentUser && (
                              <span className="px-2 py-0.5 bg-secondary text-white text-[10px] uppercase font-bold rounded-full">
                                You
                              </span>
                            )}
                          </h3>
                          <p className="text-xs text-on-surface-variant uppercase tracking-wider">{member.role}</p>
                        </div>
                      </div>

                      {/* Activities List */}
                      <div className="p-4 space-y-4">
                        
                        {/* Inline Task Adder (Visible to any logged-in user) */}
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Add task for this member..."
                            value={newTaskTitles[member.id] || ''}
                            onChange={(e) => setNewTaskTitles(prev => ({ ...prev, [member.id]: e.target.value }))}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddMemberActivity(member.id)}
                            className="flex-grow px-3 py-1.5 bg-surface border border-outline-variant text-xs rounded focus:outline-none focus:border-secondary"
                          />
                          <button
                            onClick={() => handleAddMemberActivity(member.id)}
                            className="bg-primary hover:bg-secondary text-white px-2.5 rounded text-xs font-bold cursor-pointer"
                          >
                            Add
                          </button>
                        </div>

                        <div className="text-xs font-bold text-primary uppercase tracking-wider mt-2 mb-1">
                          Tasks yet to be completed ({incompleteTasks.length})
                        </div>
                        
                        {incompleteTasks.length === 0 ? (
                          <div className="text-sm text-secondary flex items-center gap-1.5 py-1">
                            <span className="material-symbols-outlined text-secondary text-lg">check_circle</span>
                            <span className="italic font-medium">All tasks completed!</span>
                          </div>
                        ) : (
                          <div className="space-y-2.5">
                            {incompleteTasks.map((act) => {
                              const isEditing = editingId === act.id;

                              return (
                                <div key={act.id} className="flex flex-col gap-2 text-sm justify-between bg-surface border border-outline-variant p-2.5 rounded-lg">
                                  {isEditing ? (
                                    <div className="flex gap-2 w-full">
                                      <input
                                        type="text"
                                        value={editingText}
                                        onChange={(e) => setEditingText(e.target.value)}
                                        className="flex-grow px-2 py-1 border border-outline rounded text-xs"
                                        autoFocus
                                      />
                                      <button 
                                        onClick={() => handleSaveMemberActivityEdit(act.id)} 
                                        className="text-[10px] bg-secondary text-white px-2 py-1 rounded cursor-pointer font-bold"
                                      >
                                        Save
                                      </button>
                                      <button 
                                        onClick={() => setEditingId(null)} 
                                        className="text-[10px] bg-outline-variant text-on-surface px-2 py-1 rounded cursor-pointer font-semibold"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex justify-between items-start gap-2">
                                      <span className="font-medium text-on-surface leading-tight mt-0.5">{act.title}</span>
                                      
                                      {/* Done toggle / complete controls */}
                                      <div className="flex-shrink-0 flex items-center gap-2">
                                        {isCurrentUser ? (
                                          <button
                                            onClick={() => toggleMemberActivity(act.id, act.completed)}
                                            className="flex-shrink-0 flex items-center gap-1 text-[11px] font-bold text-secondary border border-secondary px-2.5 py-0.5 rounded bg-secondary/5 hover:bg-secondary hover:text-white transition-colors cursor-pointer"
                                          >
                                            Done
                                          </button>
                                        ) : (
                                          <span 
                                            title="Locked: Only this member can mark completed" 
                                            className="flex-shrink-0 flex items-center gap-1 text-[10px] font-semibold text-on-surface-variant/40 border border-outline/40 px-2 py-0.5 rounded select-none cursor-not-allowed"
                                          >
                                            <span className="material-symbols-outlined text-[10px]">lock</span>
                                            Locked
                                          </span>
                                        )}

                                        {/* CRUD controls: Edit and Delete buttons */}
                                        <button 
                                          onClick={() => startEditing(act.id, act.title)}
                                          className="text-on-surface-variant/70 hover:text-primary transition-colors cursor-pointer"
                                          title="Edit Task Title"
                                        >
                                          <span className="material-symbols-outlined text-md">edit</span>
                                        </button>
                                        <button 
                                          onClick={() => handleDeleteMemberActivity(act.id)}
                                          className="text-on-surface-variant/70 hover:text-error transition-colors cursor-pointer"
                                          title="Delete Task"
                                        >
                                          <span className="material-symbols-outlined text-md">delete</span>
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Completed Tasks section */}
                        {completedTasks.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-dashed border-outline-variant">
                            <div className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
                              Completed ({completedTasks.length})
                            </div>
                            <div className="space-y-1.5 opacity-75">
                              {completedTasks.map((act) => {
                                const isEditing = editingId === act.id;

                                return (
                                  <div key={act.id} className="flex items-center gap-2 text-sm justify-between">
                                    {isEditing ? (
                                      <div className="flex gap-2 w-full">
                                        <input
                                          type="text"
                                          value={editingText}
                                          onChange={(e) => setEditingText(e.target.value)}
                                          className="flex-grow px-2 py-1 border border-outline rounded text-xs"
                                          autoFocus
                                        />
                                        <button 
                                          onClick={() => handleSaveMemberActivityEdit(act.id)} 
                                          className="text-[10px] bg-secondary text-white px-2 py-1 rounded cursor-pointer font-bold"
                                        >
                                          Save
                                        </button>
                                        <button 
                                          onClick={() => setEditingId(null)} 
                                          className="text-[10px] bg-outline-variant text-on-surface px-2 py-1 rounded cursor-pointer"
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    ) : (
                                      <>
                                        <span className="line-through text-on-surface-variant font-light truncate">{act.title}</span>
                                        <div className="flex items-center gap-1.5">
                                          {isCurrentUser ? (
                                            <button
                                              onClick={() => toggleMemberActivity(act.id, act.completed)}
                                              className="text-xs text-on-surface-variant/70 hover:text-error hover:underline cursor-pointer mr-1"
                                            >
                                              Undo
                                            </button>
                                          ) : (
                                            <span className="material-symbols-outlined text-secondary text-md mr-1">done_all</span>
                                          )}

                                          <button 
                                            onClick={() => startEditing(act.id, act.title)}
                                            className="text-on-surface-variant/50 hover:text-primary transition-colors cursor-pointer"
                                            title="Edit Task Title"
                                          >
                                            <span className="material-symbols-outlined text-sm">edit</span>
                                          </button>
                                          <button 
                                            onClick={() => handleDeleteMemberActivity(act.id)}
                                            className="text-on-surface-variant/50 hover:text-error transition-colors cursor-pointer"
                                            title="Delete Task"
                                          >
                                            <span className="material-symbols-outlined text-sm">delete</span>
                                          </button>
                                        </div>
                                      </>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Column 3: Team Activities & Team Points (Right Sidebar) */}
          <div className="space-y-8">
            
            {/* Team Points Card */}
            <div className="bg-white border border-outline-variant rounded-xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-primary flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary-fixed-dim">star</span>
                  Team Points
                </h2>
                <span className="text-xs text-on-surface-variant/80 italic">Updated by Anyone</span>
              </div>

              {/* Total points banner */}
              <div className="bg-primary text-white p-6 rounded-lg text-center relative overflow-hidden mb-6">
                <div className="text-xs uppercase text-on-primary-container tracking-wider font-semibold">Current Score</div>
                <div className="text-5xl font-black mt-2 tracking-tight">{teamPoints.points}</div>
                <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 opacity-5 pointer-events-none">
                  <span className="material-symbols-outlined text-9xl">emoji_events</span>
                </div>
              </div>

              {/* Points controls */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="points-quantity" className="block text-xs font-bold text-primary uppercase mb-1">
                      Quantity
                    </label>
                    <input
                      type="number"
                      id="points-quantity"
                      min="1"
                      max="1000"
                      value={pointChange}
                      onChange={(e) => setPointChange(parseInt(e.target.value) || 1)}
                      className="w-full px-3 py-2 bg-surface border border-outline rounded-md text-sm text-on-surface focus:outline-none focus:border-secondary"
                    />
                  </div>
                  <div className="flex items-end gap-2">
                    <button
                      onClick={() => handlePointsUpdate('deduct')}
                      disabled={pointsSubmitting}
                      className="flex-1 py-2 border border-error bg-error/5 hover:bg-error hover:text-white text-error font-bold rounded-md transition-colors text-sm cursor-pointer disabled:opacity-50"
                    >
                      Deduct
                    </button>
                    <button
                      onClick={() => handlePointsUpdate('add')}
                      disabled={pointsSubmitting}
                      className="flex-1 py-2 border border-secondary bg-secondary/5 hover:bg-secondary hover:text-white text-secondary font-bold rounded-md transition-colors text-sm cursor-pointer disabled:opacity-50"
                    >
                      Award
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="points-reason" className="block text-xs font-bold text-primary uppercase mb-1">
                    Reason / Description
                  </label>
                  <input
                    type="text"
                    id="points-reason"
                    value={pointReason}
                    onChange={(e) => setPointReason(e.target.value)}
                    placeholder="e.g. Completed team-wide security training"
                    className="w-full px-3 py-2 bg-surface border border-outline rounded-md text-sm text-on-surface focus:outline-none focus:border-secondary"
                  />
                </div>
              </div>
            </div>

            {/* Team Activities Section */}
            <div className="bg-white border border-outline-variant rounded-xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-primary flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">campaign</span>
                  Team Activities
                </h2>
                <span className="px-2 py-0.5 bg-secondary-fixed text-on-secondary-container font-bold text-[10px] rounded-full uppercase">
                  Shared
                </span>
              </div>
              <p className="text-xs text-on-surface-variant mb-4">
                These tasks can be done by anyone. Any logged-in member can check them off.
              </p>

              {/* Add Team Task Input */}
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  placeholder="Add new team task..."
                  value={newTeamTaskTitle}
                  onChange={(e) => setNewTeamTaskTitle(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddTeamActivity()}
                  className="flex-grow px-3 py-1.5 bg-surface border border-outline-variant text-xs rounded focus:outline-none focus:border-secondary"
                />
                <button
                  onClick={handleAddTeamActivity}
                  className="bg-primary hover:bg-secondary text-white px-3 py-1.5 rounded text-xs font-bold cursor-pointer"
                >
                  Add
                </button>
              </div>

              <div className="space-y-3">
                {teamActivities.map((act) => {
                  const isEditing = editingId === act.id;

                  return (
                    <div 
                      key={act.id} 
                      className={`p-3 rounded-lg border transition-all flex flex-col justify-between ${
                        act.completed 
                          ? 'bg-secondary-container/10 border-secondary/20 opacity-75' 
                          : 'bg-surface border-outline-variant hover:border-secondary/40'
                      }`}
                    >
                      {isEditing ? (
                        <div className="flex gap-2 w-full">
                          <input
                            type="text"
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            className="flex-grow px-2 py-1 border border-outline rounded text-xs"
                            autoFocus
                          />
                          <button 
                            onClick={() => handleSaveTeamActivityEdit(act.id)} 
                            className="text-[10px] bg-secondary text-white px-2 py-0.5 rounded cursor-pointer font-bold"
                          >
                            Save
                          </button>
                          <button 
                            onClick={() => setEditingId(null)} 
                            className="text-[10px] bg-outline-variant text-on-surface px-2 py-0.5 rounded cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-3">
                          <span className={`text-sm font-semibold leading-tight ${act.completed ? 'line-through text-on-surface-variant' : 'text-primary'}`}>
                            {act.title}
                          </span>
                          
                          <div className="flex-shrink-0 flex items-center gap-1.5">
                            <button
                              onClick={() => toggleTeamActivity(act.id, act.completed)}
                              className={`text-[10px] px-2 py-0.5 rounded font-bold transition-all cursor-pointer ${
                                act.completed
                                  ? 'bg-outline-variant text-on-surface-variant hover:bg-error hover:text-white'
                                  : 'bg-primary text-white hover:bg-secondary'
                              }`}
                            >
                              {act.completed ? 'Undo' : 'Complete'}
                            </button>

                            <button 
                              onClick={() => startEditing(act.id, act.title)}
                              className="text-on-surface-variant/70 hover:text-primary transition-colors cursor-pointer"
                              title="Edit Team Task"
                            >
                              <span className="material-symbols-outlined text-md">edit</span>
                            </button>
                            <button 
                              onClick={() => handleDeleteTeamActivity(act.id)}
                              className="text-on-surface-variant/70 hover:text-error transition-colors cursor-pointer"
                              title="Delete Team Task"
                            >
                              <span className="material-symbols-outlined text-md">delete</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {act.completed && act.completedBy && !isEditing && (
                        <div className="text-[10px] text-on-secondary-container mt-2 flex items-center gap-1">
                          <span className="material-symbols-outlined text-[12px]">account_circle</span>
                          <span>Completed by <strong>{act.completedBy.name}</strong></span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Point Logs (Audit Trail) */}
            <div className="bg-white border border-outline-variant rounded-xl p-6 shadow-sm">
              <h2 className="text-lg font-bold text-primary mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">history</span>
                Audit Trail Logs
              </h2>
              
              {teamPoints.logs.length === 0 ? (
                <div className="text-sm text-on-surface-variant italic text-center py-4">
                  No points logs available.
                </div>
              ) : (
                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                  {teamPoints.logs.map((log) => {
                    const diff = log.newPoints - log.prevPoints;
                    const isPositive = diff >= 0;

                    return (
                      <div key={log.id} className="p-3 bg-surface border border-outline-variant rounded-lg flex items-start gap-3">
                        <img 
                          src={log.member?.image ? `/${log.member.image}` : '/logo.png'} 
                          alt="Member" 
                          className="w-8 h-8 rounded-full object-cover border border-outline-variant flex-shrink-0"
                          onError={(e) => { e.target.src = '/logo.png'; }}
                        />
                        <div className="flex-grow min-w-0">
                          <div className="flex justify-between items-baseline gap-2">
                            <span className="text-xs font-bold text-primary truncate">
                              {log.member?.name || 'Unknown'}
                            </span>
                            <span className={`text-xs font-black flex-shrink-0 ${isPositive ? 'text-secondary' : 'text-error'}`}>
                              {isPositive ? '+' : ''}{diff} pts
                            </span>
                          </div>
                          <p className="text-xs text-on-surface-variant leading-relaxed mt-1 font-light break-words">
                            "{log.reason}"
                          </p>
                          <div className="text-[10px] text-on-surface-variant opacity-60 mt-1">
                            {new Date(log.timestamp).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
