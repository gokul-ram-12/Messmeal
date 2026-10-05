
import React from 'react';
export const AdminUsersTab = (props) => {
    return (
        
                    <div className="space-y-6 max-w-7xl">

                        {/* Pending Admin Requests */}
                        {(() => {
                            const pendingAdminRequests = usersList.filter(u => u.adminRequested === true && u.adminApproved !== true);
                            if (pendingAdminRequests.length === 0) return null;
                            return (
                                <Card className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-500/30 shadow-sm">
                                    <h3 className="font-heading font-bold text-amber-700 dark:text-amber-400 mb-4 flex items-center gap-3 tracking-tight text-lg">
                                        <ShieldAlert size={20} /> Pending Admin Requests
                                        <span className="text-xs bg-amber-500 text-white px-2 py-0.5 rounded-full font-black">{pendingAdminRequests.length}</span>
                                    </h3>
                                    <div className="space-y-3">
                                        {pendingAdminRequests.map(u => (
                                            <div key={u.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface dark:bg-black/20 p-4 rounded-2xl border border-amber-100 dark:border-amber-500/20">
                                                <div>
                                                    <p className="font-heading font-bold text-zinc-900 text-on-surface">{u.name || 'N/A'}</p>
                                                    <p className="text-sm text-zinc-500 dark:text-zinc-400">{u.email}</p>
                                                    {u.hostel && <p className="text-xs text-zinc-400 mt-0.5">{u.hostel} · {u.messType}</p>}
                                                </div>
                                                <Button
                                                    onClick={async () => {
                                                        try {
                                                            const userRef = doc(db, 'artifacts', appId, 'users', u.id);
                                                            await updateDoc(userRef, {
                                                                adminApproved: true,
                                                                role: 'admin',
                                                                approved: true,
                                                                adminApprovedAt: serverTimestamp()
                                                            });
                                                            await sendAdminNotificationEmail(u.email, 'Admin', 'ADD_ADMIN');
                                                            setSuccessModal({
                                                                isOpen: true,
                                                                title: 'Admin Access Granted!',
                                                                message: `${u.name || u.email} has been granted admin access.`
                                                            });
                                                        } catch (err) {
                                                            toast.error('Failed to approve admin request.');
                                                        }
                                                    }}
                                                    className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-black py-2 px-4 min-w-[180px] shrink-0"
                                                >
                                                    <ShieldCheck size={14} className="mr-2" /> Approve Admin Access
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                </Card>
                            );
                        })()}

                        <div className="relative w-full max-w-md mb-6">
                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                <Search size={18} className="text-zinc-400" />
                            </div>
                            <input
                                type="text"
                                placeholder="Search by name, email, reg ID or hostel..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-11 pr-11 py-3 bg-surface dark:bg-surface border border-outline/20 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-primary transition-all shadow-sm"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                                >
                                    <X size={18} />
                                </button>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                            <div className="flex flex-wrap gap-2 p-2 bg-surface dark:bg-surface border border-outline/20 rounded-2xl w-fit shadow-sm">
                                {[
                                    { id: 'all', label: 'All Users' },
                                    { id: 'revoked', label: 'Revoked' },
                                    { id: 'students', label: 'Students' },
                                    { id: 'faculty', label: 'Faculty' },
                                    { id: 'admins', label: 'Admins' },
                                    { id: 'mini_admin', label: 'Mini Admins' }
                                ].map(f => (
                                    <button
                                        key={f.id}
                                        onClick={() => setUserFilter(f.id)}
                                        className={`px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 outline-none ${userFilter === f.id ? 'bg-primary dark:bg-primary text-white shadow-md' : 'text-zinc-500 dark:text-zinc-400 hover:text-primary dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-surface/10'}`}
                                    >
                                        {f.label}
                                    </button>
                                ))}
                            </div>
                            <Button
                                onClick={exportUsers}
                                variant="secondary"
                                className="bg-zinc-100 dark:bg-surface/10 text-zinc-900 text-on-surface border-zinc-200 dark:border-white/20 hover:bg-zinc-200 dark:hover:bg-surface/20 font-bold shadow-none text-xs"
                            >
                                <FileSpreadsheet size={14} className="mr-2" />
                                Export Users
                            </Button>
                        </div>

                        {isSuperAdmin && (
                            <Card className="bg-surface dark:bg-surface border border-outline/20 shadow-sm">
                                <h3 className="font-heading font-bold text-primary dark:text-primary mb-4 flex items-center gap-3 tracking-tight text-lg">
                                    <Shield size={20} /> Add New Admin
                                </h3>
                                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                                    <input
                                        type="email"
                                        value={newAdminEmail}
                                        onChange={(e) => setNewAdminEmail(e.target.value)}
                                        placeholder="Enter user email..."
                                        className="flex-1 p-3 sm:p-4 bg-zinc-100 dark:bg-black/40 border border-zinc-200 dark:border-primary/30 rounded-xl outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-zinc-900 text-on-surface placeholder-zinc-500 transition-colors shadow-inner text-sm"
                                    />
                                    <Button onClick={addAdmin} disabled={!newAdminEmail.trim()} className="py-3 sm:py-4 px-4 sm:px-8 w-full sm:w-auto bg-primary dark:bg-primary text-white hover:opacity-90 shadow-md min-h-[44px] font-bold">
                                        Add Admin
                                    </Button>
                                </div>
                            </Card>
                        )}

                        <Card className="p-0 overflow-hidden bg-surface dark:bg-surface border border-outline/20 shadow-sm">
                            <div className="overflow-x-auto scrollbar-hide">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-outline/20 bg-zinc-50 dark:bg-black/20">
                                            <th className="p-5 text-xs font-bold text-zinc-400 uppercase tracking-widest whitespace-nowrap">Name / Email</th>
                                            <th className="p-5 text-xs font-bold text-zinc-400 uppercase tracking-widest">Role</th>
                                            <th className="p-5 text-xs font-bold text-zinc-400 uppercase tracking-widest hidden md:table-cell">Assigned Hostels</th>
                                            <th className="p-5 text-xs font-bold text-zinc-400 uppercase tracking-widest hidden md:table-cell">Location</th>
                                            <th className="p-5 text-xs font-bold text-zinc-400 uppercase tracking-widest hidden md:table-cell">Committee</th>
                                            <th className="p-5 text-xs font-bold text-zinc-400 uppercase tracking-widest hidden sm:table-cell">Status</th>
                                            <th className="p-5 text-xs font-bold text-zinc-400 uppercase tracking-widest text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {paginatedUsers.map(u => (
                                            <tr key={u.id} className="hover:bg-zinc-50 dark:hover:bg-surface/5 transition-colors bg-transparent group border-b border-outline/10">
                                                <td className="p-5">
                                                    <div className="font-heading font-bold text-on-surface text-base">{u.name || 'N/A'}</div>
                                                    <div className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mt-1">{u.email}</div>
                                                </td>
                                                <td className="p-5">
                                                    <Badge variant={u.role || 'student'}>
                                                        {(u.role || 'Unassigned').replace('_', ' ')}
                                                    </Badge>
                                                </td>
                                                <td className="p-5 hidden md:table-cell">
                                                    {u.role === 'mini_admin' && u.assignedHostels && u.assignedHostels.length > 0 ? (
                                                        <span className="text-sm font-semibold text-primary dark:text-primary bg-primary/10 dark:bg-primary/10 px-3 py-1 rounded-lg whitespace-nowrap">
                                                            {u.assignedHostels.join(', ')}
                                                        </span>
                                                    ) : (
                                                        <span className="text-sm font-semibold text-zinc-400">-</span>
                                                    )}
                                                </td>
                                                <td className="p-5 hidden md:table-cell">
                                                    <span className="text-sm font-semibold text-zinc-300">
                                                        {u.hostel ? `${u.hostel} (${u.messType})` : '-'}
                                                    </span>
                                                </td>
                                                <td className="p-5 hidden md:table-cell">
                                                    {!isMiniAdmin && (isSuperAdmin || userData?.role === 'admin') ? (
                                                        <select
                                                            value={u.committeeRole || ''}
                                                            onChange={(e) =>
                                                                assignCommitteeRole(u.id, e.target.value)
                                                            }
                                                            className="text-xs font-bold p-2 rounded-xl
                                                                bg-zinc-100 dark:bg-black/40 border
                                                                border-outline/20
                                                                text-zinc-700 text-on-surface outline-none
                                                                cursor-pointer"
                                                        >
                                                            <option value="">None</option>
                                                            {Object.entries(COMMITTEE_ROLES).map(
                                                                ([key, label]) => (
                                                                    <option key={key} value={key}>
                                                                        {label}
                                                                    </option>
                                                                )
                                                            )}
                                                        </select>
                                                    ) : (
                                                        <span className="text-xs font-bold text-zinc-400">
                                                            {u.committeeRole
                                                                ? COMMITTEE_ROLES[u.committeeRole]
                                                                : '—'}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="p-5">
                                                    <Badge variant={u.approved ? 'success' : 'warning'}>
                                                        {u.approved ? 'Active' : 'Pending'}
                                                    </Badge>
                                                </td>
                                                <td className="p-2 sm:p-5 text-right w-1 min-w-fit sm:min-w-[160px]">
                                                    <div className="flex flex-col gap-0.5 sm:gap-1.5 items-end">
                                                        <div className="hidden">
                                                        {/* Mini Admin: Can only download/view, no role assignments */}
                                                        {isMiniAdmin ? (
                                                            <span className="text-xs text-zinc-400 italic">View Only</span>
                                                        ) : u.role === 'revoked' ? (
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    approveUser(u.id, u);
                                                                }}
                                                                className="text-xs py-1.5 sm:py-2 px-2 sm:px-3
                                                                    rounded-lg sm:rounded-xl bg-emerald-500/10
                                                                    text-emerald-600 border
                                                                    border-emerald-500/30
                                                                    hover:bg-emerald-500
                                                                    hover:text-white
                                                                    transition-all font-bold min-h-[40px] sm:min-h-[44px] flex items-center justify-center whitespace-nowrap"
                                                            >
                                                                Restore Access
                                                            </button>
                                                        ) : u.role === 'admin' ? (
                                                            <>
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        demoteAdmin(u.id, u.email);
                                                                    }}
                                                                    className="text-xs py-1.5 sm:py-2 px-2 sm:px-3
                                                                        rounded-lg sm:rounded-xl bg-amber-500/10
                                                                        text-amber-600 border
                                                                        border-amber-500/30
                                                                        hover:bg-amber-500
                                                                        hover:text-white
                                                                        transition-all font-bold min-h-[40px] sm:min-h-[44px] flex items-center justify-center whitespace-nowrap"
                                                                >
                                                                    Remove Admin
                                                                </button>
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        revokeUser(u.id, u.role);
                                                                    }}
                                                                    className="text-xs py-1.5 sm:py-2 px-2 sm:px-3
                                                                        rounded-lg sm:rounded-xl bg-error/10
                                                                        text-error border
                                                                        border-error/30
                                                                        hover:bg-error
                                                                        hover:text-white
                                                                        transition-all font-bold min-h-[40px] sm:min-h-[44px] flex items-center justify-center whitespace-nowrap"
                                                                >
                                                                    Revoke All
                                                                </button>
                                                            </>
                                                        ) : u.role === 'faculty' &&
                                                            u.role !== 'super_admin' ? (
                                                            <>
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        restoreAdmin(u.id);
                                                                    }}
                                                                    className="text-xs py-1.5 sm:py-2 px-2 sm:px-3
                                                                        rounded-lg sm:rounded-xl bg-blue-500/10
                                                                        text-blue-600 border
                                                                        border-blue-500/30
                                                                        hover:bg-blue-500
                                                                        hover:text-white
                                                                        transition-all font-bold min-h-[40px] sm:min-h-[44px] flex items-center justify-center whitespace-nowrap"
                                                                >
                                                                    Make Admin
                                                                </button>
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setMiniAdminTargetUser(u);
                                                                        setShowMiniAdminModal(true);
                                                                    }}
                                                                    className="text-xs py-1.5 sm:py-2 px-2 sm:px-3
                                                                        rounded-lg sm:rounded-xl bg-purple-500/10
                                                                        text-purple-600 border
                                                                        border-purple-500/30
                                                                        hover:bg-purple-500
                                                                        hover:text-white
                                                                        transition-all font-bold min-h-[40px] sm:min-h-[44px] flex items-center justify-center whitespace-nowrap"
                                                                >
                                                                    Mini Admin
                                                                </button>
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        revokeUser(u.id, u.role);
                                                                    }}
                                                                    className="text-xs py-1.5 sm:py-2 px-2 sm:px-3
                                                                        rounded-lg sm:rounded-xl bg-error/10
                                                                        text-error border
                                                                        border-error/30
                                                                        hover:bg-error
                                                                        hover:text-white
                                                                        transition-all font-bold min-h-[40px] sm:min-h-[44px] flex items-center justify-center whitespace-nowrap"
                                                                >
                                                                    Revoke
                                                                </button>
                                                            </>
                                                        ) : u.role === 'mini_admin' ? (
                                                            <>
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setMiniAdminTargetUser(u);
                                                                        setShowMiniAdminModal(true);
                                                                    }}
                                                                    className="text-xs py-1.5 sm:py-2 px-2 sm:px-3
                                                                        rounded-lg sm:rounded-xl bg-purple-500/10
                                                                        text-purple-600 border
                                                                        border-purple-500/30
                                                                        hover:bg-purple-500
                                                                        hover:text-white
                                                                        transition-all font-bold min-h-[40px] sm:min-h-[44px] flex items-center justify-center whitespace-nowrap"
                                                                >
                                                                    Edit Hostels
                                                                </button>
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        removeMiniAdmin(u.id);
                                                                    }}
                                                                    className="text-xs py-1.5 sm:py-2 px-2 sm:px-3
                                                                        rounded-lg sm:rounded-xl bg-amber-500/10
                                                                        text-amber-600 border
                                                                        border-amber-500/30
                                                                        hover:bg-amber-500
                                                                        hover:text-white
                                                                        transition-all font-bold min-h-[40px] sm:min-h-[44px] flex items-center justify-center whitespace-nowrap"
                                                                >
                                                                    Remove Mini Admin
                                                                </button>
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        revokeUser(u.id, u.role);
                                                                    }}
                                                                    className="text-xs py-1.5 sm:py-2 px-2 sm:px-3
                                                                        rounded-lg sm:rounded-xl bg-error/10
                                                                        text-error border
                                                                        border-error/30
                                                                        hover:bg-error
                                                                        hover:text-white
                                                                        transition-all font-bold min-h-[40px] sm:min-h-[44px] flex items-center justify-center whitespace-nowrap"
                                                                >
                                                                    Revoke
                                                                </button>
                                                            </>
                                                        ) : u.role === 'student' ? (
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    revokeUser(u.id, u.role);
                                                                }}
                                                                className="text-xs py-1.5 sm:py-2 px-2 sm:px-3
                                                                    rounded-lg sm:rounded-xl bg-error/10 text-error
                                                                    border border-error/30
                                                                    hover:bg-error hover:text-white
                                                                    transition-all font-bold min-h-[40px] sm:min-h-[44px] flex items-center justify-center whitespace-nowrap"
                                                            >
                                                                Revoke
                                                            </button>
                                                        ) : null}
                                                        </div>
                                                        {isMiniAdmin && (
                                                            <span className="text-xs text-zinc-400 italic">View Only</span>
                                                        )}
                                                        {!isMiniAdmin && (isSuperAdmin || userData?.role === 'admin') && (
                                                            <button
                                                                onClick={(e) => {
                                                                    e.preventDefault();
                                                                    e.stopPropagation();
                                                                    setRoleActionUser(u);
                                                                    setShowRoleActionModal(true);
                                                                }}
                                                                className="text-xs py-1.5 sm:py-2 px-2 sm:px-3 rounded-lg sm:rounded-xl bg-indigo-500/10 text-indigo-600 border border-indigo-500/30 hover:bg-indigo-500 hover:text-white active:bg-indigo-600 transition-all font-bold min-h-[44px] sm:min-h-[44px] flex items-center justify-center whitespace-nowrap cursor-pointer"
                                                            >
                                                                Manage Roles
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {/* Pagination */}
                                <div className="flex items-center
                                    justify-between px-5 py-4 border-t
                                    border-outline/10
                                    flex-wrap gap-3">
                                    <p className="text-xs font-bold
                                        text-zinc-400">
                                        {filteredUsers.length} user
                                        {filteredUsers.length !== 1 ? 's' : ''}
                                        {userFilter !== 'all'
                                            ? ` (${userFilter})`
                                            : ''
                                        }
                                        {totalUserPages > 1
                                            ? ` — Page ${usersCurrentPage}
                                            of ${totalUserPages}`
                                            : ''
                                        }
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() =>
                                                setUsersCurrentPage(p =>
                                                    Math.max(1, p - 1)
                                                )
                                            }
                                            disabled={usersCurrentPage === 1}
                                            className="px-4 py-2 rounded-xl
                                                text-sm font-bold bg-zinc-100
                                                dark:bg-surface/10 text-zinc-700
                                                text-on-surface disabled:opacity-40
                                                hover:bg-zinc-200
                                                dark:hover:bg-surface/20
                                                transition-all font-bold"
                                        >
                                            ← Prev
                                        </button>
                                        <button
                                            onClick={() =>
                                                setUsersCurrentPage(p =>
                                                    Math.min(totalUserPages,
                                                        p + 1)
                                                )
                                            }
                                            disabled={
                                                usersCurrentPage ===
                                                totalUserPages ||
                                                totalUserPages === 0
                                            }
                                            className="px-4 py-2 rounded-xl
                                                text-sm font-bold bg-zinc-100
                                                dark:bg-surface/10 text-zinc-700
                                                text-on-surface disabled:opacity-40
                                                hover:bg-zinc-200
                                                dark:hover:bg-surface/20
                                                transition-all font-bold"
                                        >
                                            Next →
                                        </button>
                                        <button
                                            onClick={fetchAllUsers}
                                            disabled={isLoadingUsers}
                                            className="px-4 py-2 rounded-xl
                                                text-sm font-bold bg-primary/10
                                                text-primary hover:bg-primary/20
                                                transition-colors text-xs"
                                        >
                                            <RefreshCw size={12}
                                                className="inline mr-1" />
                                            Refresh
                                        </button>
                                    </div>
                                </div>
                                {filteredUsers.length === 0 && (
                                    <div className="text-center py-16">
                                        <Users size={48} className="mx-auto text-zinc-600 mb-4 opacity-50" />
                                        <p className="text-sm font-bold text-zinc-400 uppercase tracking-widest">No users found</p>
                                    </div>
                                )}
                            </div>
                        </Card>
                    </div>
                
    );
};
