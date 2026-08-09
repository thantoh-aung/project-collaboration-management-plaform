import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import MarketplaceLayout from '@/Layouts/MarketplaceLayout';
import {
  Building,
  Users,
  ChevronRight,
  Crown,
  User,
  Briefcase,
  Eye,
  Store
} from 'lucide-react';

export default function WorkspaceSelect({ workspaces, current_workspace_id, auth }) {
  const [switching, setSwitching] = useState(false);

  const handleWorkspaceSelect = (workspace) => {
    if (switching) return;

    if (workspace.id === current_workspace_id) {
      router.visit(route('dashboard'));
      return;
    }

    setSwitching(true);

    router.post(route('workspaces.switch', workspace.id), {}, {
      onSuccess: (page) => {
        router.visit(route('dashboard'));
      },
      onError: (errors) => {
        console.error('Switch failed', errors);
        setSwitching(false);
      }
    });
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin': return <Crown className="h-3.5 w-3.5 text-amber-400" />;
      case 'member': return <Users className="h-3.5 w-3.5 text-indigo-400" />;
      case 'client': return <Eye className="h-3.5 w-3.5 text-emerald-400" />;
      default: return <User className="h-3.5 w-3.5 text-white/30" />;
    }
  };

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'admin': return 'bg-amber-500/15 text-amber-400 border-amber-500/20';
      case 'member': return 'bg-indigo-500/15 text-indigo-400 border-indigo-500/20';
      case 'client': return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20';
      default: return 'bg-white/[0.06] text-white/30 border-white/[0.08]';
    }
  };

  return (
    <MarketplaceLayout>
      <Head title="Select Workspace" />

      <div className="py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white">
              Select Your Workspace
            </h2>
            <p className="mt-2 text-sm text-white/30 max-w-xl mx-auto">
              Choose your workspace to access your projects and collaborate with your team
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {workspaces.map((workspace) => {
              const userRole = workspace.user_role || workspace.pivot?.role || 'member';
              const isOwner = workspace.owner?.id === auth?.user?.id;
              const isCurrent = workspace.id === current_workspace_id;

              return (
                <div
                  key={workspace.id}
                  className={`group relative overflow-hidden rounded-2xl backdrop-blur-xl transition-all duration-300 cursor-pointer ${isCurrent
                      ? 'bg-white/[0.06] border-2 border-indigo-500/40 shadow-[0_0_30px_rgba(99,102,241,0.15)]'
                      : 'bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] hover:border-indigo-500/30 hover:shadow-[0_0_25px_rgba(99,102,241,0.1)] hover:-translate-y-1'
                    } ${switching ? 'cursor-not-allowed opacity-60' : ''}`}
                  onClick={() => !switching && handleWorkspaceSelect(workspace)}
                >
                  {/* Current workspace indicator */}
                  {isCurrent && (
                    <div className="absolute top-0 right-0 bg-indigo-600/80 backdrop-blur-sm text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                      Current
                    </div>
                  )}

                  <div className="p-5">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-200 ${isCurrent
                            ? 'bg-indigo-500/20 border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.2)]'
                            : 'bg-white/[0.04] border border-white/[0.08] group-hover:bg-indigo-500/15 group-hover:border-indigo-500/25'
                          }`}>
                          <Building className={`h-5 w-5 transition-colors duration-200 ${isCurrent ? 'text-indigo-400' : 'text-white/20 group-hover:text-indigo-400'
                            }`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className={`text-sm font-bold transition-colors duration-200 truncate ${isCurrent ? 'text-white' : 'text-white/70 group-hover:text-white'
                            }`}>{workspace.name}</h3>
                          {workspace.description && (
                            <p className="text-[11px] text-white/20 mt-0.5 line-clamp-1">{workspace.description}</p>
                          )}
                        </div>
                      </div>
                      <ChevronRight className={`h-4 w-4 mt-1 transition-all duration-200 flex-shrink-0 ${isCurrent ? 'text-indigo-400' : 'text-white/10 group-hover:text-indigo-400 group-hover:translate-x-0.5'
                        }`} />
                    </div>

                    {/* Info rows */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                        <span className="text-[10px] text-white/20 uppercase tracking-wider font-bold">Role</span>
                        <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full border ${getRoleBadgeClass(userRole)}`}>
                          {getRoleIcon(userRole)}
                          <span className="capitalize">{userRole}</span>
                        </span>
                      </div>

                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                        <span className="text-[10px] text-white/20 uppercase tracking-wider font-bold">Owner</span>
                        <span className="text-xs text-white/50 font-bold">
                          {isOwner ? 'You' : workspace.owner?.name}
                        </span>
                      </div>

                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                        <span className="text-[10px] text-white/20 uppercase tracking-wider font-bold">Members</span>
                        <div className="flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-indigo-400" />
                          <span className="text-xs text-white/50 font-bold">{workspace.member_count || 1}</span>
                        </div>
                      </div>
                    </div>

                    {/* Button */}
                    <Button
                      className={`w-full mt-4 rounded-xl font-bold text-xs transition-all ${isCurrent
                          ? 'bg-indigo-600/80 text-white border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.2)]'
                          : 'bg-white/[0.03] text-white/30 border border-white/[0.06] hover:bg-indigo-600/80 hover:text-white hover:border-indigo-500/30 hover:shadow-[0_0_15px_rgba(99,102,241,0.2)]'
                        }`}
                      disabled={switching || isCurrent}
                    >
                      {switching ? (
                        <>
                          <div className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent mr-2"></div>
                          Switching...
                        </>
                      ) : (
                        <>
                          <Briefcase className="h-3.5 w-3.5 mr-2" />
                          {isCurrent ? 'Current Workspace' : 'Open Workspace'}
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {workspaces.length === 0 && (
            <div className="text-center py-16 bg-white/[0.03] backdrop-blur-xl rounded-2xl border border-white/[0.06]">
              <div className="mx-auto w-16 h-16 bg-indigo-500/15 rounded-2xl flex items-center justify-center mb-6 border border-indigo-500/20">
                <Building className="h-8 w-8 text-indigo-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">
                No Workspaces Available
              </h3>
              <p className="text-sm text-white/30 mb-8 max-w-md mx-auto">
                You haven't joined any workspaces yet. Start by browsing the marketplace to find freelancers or clients, then create a workspace together.
              </p>
              <div className="flex justify-center">
                <Button asChild className="bg-indigo-600/80 backdrop-blur-xl border border-indigo-500/30 hover:bg-indigo-500/80 text-white rounded-xl font-bold hover:shadow-[0_0_20px_rgba(99,102,241,0.3)] transition-all">
                  <a href="/marketplace">
                    <Store className="h-4 w-4 mr-2" />
                    Browse Marketplace
                  </a>
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </MarketplaceLayout>
  );
}
